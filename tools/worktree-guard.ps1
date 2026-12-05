param(
    # The repository whose worktrees are checked (default: the one this script is in)
    [string]$Root = (Join-Path $PSScriptRoot '..'),
    # Folders, relative to the repository, that a clean build may empty
    [string[]]$Folders = @('build', '.xmake')
)

# A clean build never deletes a git worktree. Before anything under build\ or .xmake\ is deleted, this reads every
# worktree git knows of and stops, naming each one, if any lies inside a folder the build would empty. The release
# build runs it first; run it by hand too before emptying build\ and .xmake\ for a cut:
#   powershell -File tools\worktree-guard.ps1
# It only reads. It never prunes, moves or removes a worktree: that is for whoever made it, and never a prune
# without the PO. If git can't list the worktrees, that is not a pass.

$ErrorActionPreference = 'Stop'
$repo = [IO.Path]::GetFullPath((Resolve-Path -LiteralPath $Root).Path).TrimEnd('\')
$listing = & git -C $repo worktree list --porcelain
if ($LASTEXITCODE -ne 0) { throw "git could not list the worktrees of $repo, so a clean build can't be shown to be safe" }
$worktrees = @($listing | Where-Object { $_ -like 'worktree *' } | ForEach-Object {
    [IO.Path]::GetFullPath($_.Substring('worktree '.Length).Replace('/', '\')).TrimEnd('\')
})
if ($worktrees.Count -eq 0) { throw "git listed no worktree at all for $repo, so a clean build can't be shown to be safe" }

$inside = @()
foreach ($folder in $Folders) {
    $emptied = [IO.Path]::GetFullPath((Join-Path $repo $folder)).TrimEnd('\') + '\'
    foreach ($worktree in $worktrees) {
        # compared with a trailing backslash, so build\wt is inside build\ and build-old\ is not
        if (($worktree + '\').StartsWith($emptied, [StringComparison]::OrdinalIgnoreCase)) { $inside += "  $worktree (inside $folder\)" }
    }
}
if ($inside.Count) {
    $inside | ForEach-Object { Write-Host $_ }
    throw "$($inside.Count) git worktree(s) lie inside a folder the build would empty, so nothing was deleted. Move each one out with 'git worktree move' once whoever made it agrees; never prune it."
}
Write-Host "worktrees: $($worktrees.Count) checked, none inside $(($Folders | ForEach-Object { "$_\" }) -join ' or ')"
