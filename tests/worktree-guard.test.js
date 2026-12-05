// DMP-17: a clean build never deletes a git worktree. tools/worktree-guard.ps1 (DovahCamp a3b76fc, unchanged) reads
// `git worktree list --porcelain` and stops if any worktree lies inside build\ or .xmake\, the folders -Clean empties;
// the release build runs it before it deletes anything. Here a throwaway repository gets worktrees in each place, and
// one beside them that only starts with "build", which must pass. Adapted from DovahCamp's tests/worktree-guard.cjs.
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync, execFileSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..');
const guard = path.join(ROOT, 'tools', 'worktree-guard.ps1');
const read = file => fs.readFileSync(path.join(ROOT, file), 'utf8').replace(/\r\n/g, '\n');

test('the guard is DovahCamp a3b76fc\'s, unchanged', () => {
  assert.equal(crypto.createHash('sha256').update(fs.readFileSync(guard)).digest('hex'), 'd15c99518dc678dbec1fed6293cfc01d79c7354e86a67bbf476e468a66e85174');
  assert.match(read('third_party/dovah-api/SOURCE'), /^tools\/worktree-guard\.ps1\s+DovahCamp a3b76fc/m);
  assert.match(read('.gitattributes'), /^tools\/worktree-guard\.ps1 -text$/m);
});

test('a worktree inside build\\ or .xmake\\ stops the guard, naming it; one beside them does not', () => {
  const shell = ['pwsh', 'powershell'].find(name => spawnSync(name, ['-NoProfile', '-Command', 'exit 0']).status === 0);
  assert.ok(shell, 'PowerShell is needed to run the guard');
  const run = (repo, ...args) =>
    spawnSync(shell, ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', guard, '-Root', repo, ...args], { encoding: 'utf8' });
  // the real path: the release build's temp folder is reached through its neutral drive, and git names the worktrees
  // by the real one
  const dir = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'minipets-worktree-')));
  const repo = path.join(dir, 'repo');
  const git = (...args) => execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  try {
    fs.mkdirSync(repo);
    git('init', '-q');
    fs.writeFileSync(path.join(repo, 'a.txt'), 'a\n');
    git('add', 'a.txt');
    git('-c', 'user.name=test', '-c', 'user.email=test@example.invalid', 'commit', '-q', '-m', 'one');

    let result = run(repo);
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.match(result.stdout, /worktrees: 1 checked, none inside build\\ or \.xmake\\/);

    // beside build\, not in it: a name that only starts with "build", and a worktree outside the repository
    git('worktree', 'add', '-q', '--detach', path.join(repo, 'build-old', 'wt'));
    git('worktree', 'add', '-q', '--detach', path.join(dir, 'outside'));
    result = run(repo);
    assert.equal(result.status, 0, 'worktrees beside build\\ are fine: ' + result.stdout + result.stderr);
    assert.match(result.stdout, /worktrees: 3 checked/);

    for (const folder of ['build', '.xmake']) {
      const inside = path.join(repo, folder, 'worktrees', 'fix');
      git('worktree', 'add', '-q', '--detach', inside);
      result = run(repo);
      assert.notEqual(result.status, 0, `a worktree inside ${folder}\\ stops the build`);
      assert.ok(result.stdout.includes(`(inside ${folder}\\)`) && result.stdout.toLowerCase().includes(inside.toLowerCase()), 'and names it: ' + result.stdout);
      assert.match(result.stderr + result.stdout, /nothing was deleted/);
      assert.ok(fs.existsSync(path.join(inside, 'a.txt')), 'the guard deletes nothing');
      git('worktree', 'remove', '--force', inside);
    }

    // a worktree exactly at build\ is inside it too
    fs.rmSync(path.join(repo, 'build'), { recursive: true, force: true });
    git('worktree', 'add', '-q', '--detach', path.join(repo, 'build'));
    assert.notEqual(run(repo).status, 0, 'a worktree that is build\\ itself stops the build');
    git('worktree', 'remove', '--force', path.join(repo, 'build'));

    // no answer from git is not a pass
    const notRepo = path.join(dir, 'not-a-repo');
    fs.mkdirSync(notRepo);
    assert.notEqual(run(notRepo).status, 0, 'a folder git can\'t read stops the build');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('the guard only reads, and the release build runs it before it deletes anything or configures', () => {
  const text = fs.readFileSync(guard, 'utf8');
  assert.doesNotMatch(text.replace(/'git worktree move'/, ''), /worktree\s+(prune|remove|move)\b/);
  const build = read('tools/build-release.ps1');
  const guarded = build.indexOf("& (Join-Path $PSScriptRoot 'worktree-guard.ps1') -Root $root");
  const firstDelete = build.search(/^[^#\n]*Remove-Item -(LiteralPath|Force|Recurse)/m);
  const configure = build.search(/^& xmake f /m);
  assert.ok(guarded > 0, 'the release build runs tools/worktree-guard.ps1');
  assert.ok(guarded < firstDelete && guarded < configure, 'before the first delete and the configure');
});
