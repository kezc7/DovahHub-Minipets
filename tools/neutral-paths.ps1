# DMP-22: the release's configure and build run through neutral paths, so neither the DLL nor its debug file (.pdb, which
# ships for crash loggers) names a folder on the build PC. Dot-sourced by tools/build-release.ps1.
#
# What Visual Studio 2022 (MSVC 14.44) maps, checked on a test build on 20 Nov rather than taken from its docs:
# - cl /experimental:deterministic /pathmap:<folder>=<name> maps the sources' and headers' paths in the debug info and in
#   __FILE__, and each object's own name, and leaves the compiler's command line out of the debug info. It maps the /Fd
#   file too, so build\ stays outside every mapped folder. Even then /Zi's shared compile .pdb stopped the build (C1090,
#   error 23), so the DLL keeps its debug information in its objects (/Z7, xmake.lua) and the linker writes the .pdb.
# - The linker maps nothing. Its record of the folder it ran in, the PDB's own path, its whole command line, and the path
#   of every object and library it read stay as it saw them, whatever /pathmap or /trimfile says.
# So the build sees one temporary drive (subst) holding the same names as DovahHeraldry's build (DHR-77): src\MiniPets
# is the repository, src\CommonLibSSE the CommonLibSSE-NG checkout and pkgs this mod's xmake folder (packages, their
# cache, every temporary file), each a junction in xmake-global\neutral-roots\MiniPets. The linker then records
# <drive>:\src\MiniPets\build\... and <drive>:\pkgs\packages\..., and cl maps the sources to \src\MiniPets,
# \src\CommonLibSSE and \pkgs. /PDBALTPATH:%_PDB% leaves the DLL naming only its PDB's file. The options reach cl and link
# through the CL and _LINK_ variables, so a package a configure builds gets them too.

# MiniPets keeps its CommonLibSSE-NG copy inside the repository (lib\commonlibsse-ng), so it is mapped with the
# repository's own folders; MINIPETS_COMMONLIB_PATH names an outside checkout only if one is ever used.
function Get-FreeDriveLetter {
    $used = @([IO.DriveInfo]::GetDrives() | ForEach-Object { $_.Name.Substring(0, 1).ToUpperInvariant() })
    $used += @(& subst | ForEach-Object { "$_".Substring(0, 1).ToUpperInvariant() })
    foreach ($letter in 'W', 'V', 'U', 'T', 'S', 'R', 'O', 'N', 'M', 'I') {
        if ($used -notcontains $letter) { return $letter }
    }
    throw 'No free drive letter for the neutral build paths (W to I are all in use)'
}

# Maps $Folder to a free drive letter and returns "<letter>:". Another build may take the same letter at the same moment,
# so a refused letter is retried with the next free one.
function New-NeutralDrive([string]$Folder) {
    for ($try = 0; $try -lt 5; $try++) {
        $letter = Get-FreeDriveLetter
        & subst "${letter}:" $Folder | Out-Host
        if ($LASTEXITCODE -eq 0 -and (Test-Path -LiteralPath "${letter}:\")) { return "${letter}:" }
    }
    throw "Could not map a temporary drive letter to $Folder"
}

# A junction $Link to $Target, made again if it points elsewhere. Only the junction itself is ever removed, never what it
# points to: Directory.Delete without recursion takes the link away and leaves the folder behind it alone.
function Set-Junction([string]$Link, [string]$Target) {
    $item = Get-Item -LiteralPath $Link -Force -ErrorAction SilentlyContinue
    if ($item) {
        if ($item.LinkType -eq 'Junction' -and [IO.Path]::GetFullPath("$($item.Target)").TrimEnd('\') -ieq $Target) { return }
        if ($item.LinkType -ne 'Junction') { throw "$Link is a real folder or file, not a junction; move it away" }
        [IO.Directory]::Delete($Link, $false)
    }
    New-Item -ItemType Junction -Path $Link -Target $Target | Out-Null
}

# The same file through the drive: a path under the repository, the CommonLib checkout or the xmake folder moves there
function ConvertTo-NeutralPath($State, [string]$Path) {
    if (-not $Path) { return $Path }
    $full = [IO.Path]::GetFullPath($Path).TrimEnd('\')
    foreach ($pair in $State.Links) {
        $folder = $pair[0]
        if ($full -ieq $folder) { return $pair[1] }
        if ($full.StartsWith($folder + '\', [StringComparison]::OrdinalIgnoreCase)) { return $pair[1] + $full.Substring($folder.Length) }
    }
    return $full
}

function Enter-NeutralPaths([string]$Root, [string]$GlobalDir) {
    $names = 'CL', '_LINK_', 'XMAKE_GLOBALDIR', 'XMAKE_PKG_INSTALLDIR', 'XMAKE_PKG_CACHEDIR', 'XMAKE_TMPDIR', 'TMP', 'TEMP',
        'MINIPETS_COMMONLIB_PATH'
    $root = [IO.Path]::GetFullPath($Root).TrimEnd('\')
    $global = [IO.Path]::GetFullPath($GlobalDir).TrimEnd('\')
    $state = [pscustomobject]@{ Drive = $null; Links = @(); Saved = @{} }
    foreach ($n in $names) { $state.Saved[$n] = [Environment]::GetEnvironmentVariable($n) }
    try {
        $neutral = Join-Path (Join-Path (Split-Path $global) 'neutral-roots') 'MiniPets'
        New-Item -ItemType Directory -Force -Path (Join-Path $neutral 'src') | Out-Null
        $commonlib = if ($env:MINIPETS_COMMONLIB_PATH) { [IO.Path]::GetFullPath($env:MINIPETS_COMMONLIB_PATH).TrimEnd('\') }
        Set-Junction (Join-Path $neutral 'src\MiniPets') $root
        Set-Junction (Join-Path $neutral 'pkgs') $global
        if ($commonlib) { Set-Junction (Join-Path $neutral 'src\CommonLibSSE') $commonlib }
        $state.Drive = New-NeutralDrive $neutral
        $d = $state.Drive
        # most specific first: a CommonLib checkout inside the repository (lib\commonlibsse-ng) goes by its own name
        $links = @()
        if ($commonlib) { $links += , @($commonlib, "$d\src\CommonLibSSE") }
        $links += , @($root, "$d\src\MiniPets")
        $links += , @($global, "$d\pkgs")
        $state.Links = $links
        foreach ($n in 'XMAKE_GLOBALDIR', 'XMAKE_PKG_INSTALLDIR', 'XMAKE_PKG_CACHEDIR', 'XMAKE_TMPDIR', 'TMP', 'TEMP', 'MINIPETS_COMMONLIB_PATH') {
            $value = $state.Saved[$n]
            if ($value) { [Environment]::SetEnvironmentVariable($n, (ConvertTo-NeutralPath $state $value)) }
        }
        # the repository's folders that hold sources and the generated ones; build\ itself stays unmapped (see above)
        $maps = @()
        foreach ($dir in Get-ChildItem -LiteralPath $root -Directory -Force) {
            if ($dir.Name -in 'build', '.xmake', '.git') { continue }
            $maps += "$d\src\MiniPets\$($dir.Name)=\src\MiniPets\$($dir.Name)"
        }
        $maps += "$d\src\MiniPets\build\.gens=\src\MiniPets\build\.gens"
        if ($commonlib) { $maps += "$d\src\CommonLibSSE=\src\CommonLibSSE" }
        $maps += "$d\pkgs\packages=\pkgs\packages"
        $env:CL = (@('/experimental:deterministic') + @($maps | ForEach-Object { if ($_ -match ' ') { "`"/pathmap:$_`"" } else { "/pathmap:$_" } })) -join ' '
        $env:_LINK_ = '/PDBALTPATH:%_PDB%'
        Write-Host "Neutral build paths: $d\src\MiniPets, $d\src\CommonLibSSE and $d\pkgs"
    } catch {
        Exit-NeutralPaths $state
        throw
    }
    return $state
}

function Exit-NeutralPaths($State) {
    if (-not $State) { return }
    if ($State.Drive) { & subst $State.Drive /D | Out-Host }
    foreach ($n in $State.Saved.Keys) { [Environment]::SetEnvironmentVariable($n, $State.Saved[$n]) }
}
