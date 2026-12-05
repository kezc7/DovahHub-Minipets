// DMP-22: neither the DLL nor its PDB names a folder of the build PC. The release configures and builds through
// neutral paths (tools/neutral-paths.ps1: one temporary drive with junctions, cl's path maps, /PDBALTPATH), keeps the
// debug information in the objects (/Z7), is built from xmake's cache only, and tools/pdb-paths.py checks the finished
// zip: any K:, user-folder, development or xmake path fails it and the zip is deleted. Toolchain and Microsoft
// prebuilt-library paths are allowed.
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(ROOT, file), 'utf8').replace(/\r\n/g, '\n');
const tool = path.join(ROOT, 'tools', 'pdb-paths.py');

test('the scan is DovahHubKeepsakes b4e4832\'s, unchanged', () => {
  assert.equal(crypto.createHash('sha256').update(fs.readFileSync(tool)).digest('hex'), '9f1241a21fa39cf7f9b56cf5a787fe21d22968f5399df96e71223568990d3ec7');
  assert.match(read('third_party/dovah-api/SOURCE'), /^tools\/pdb-paths\.py\s+DovahHubKeepsakes b4e4832/m);
  assert.match(read('.gitattributes'), /^tools\/pdb-paths\.py -text$/m);
});

test('the scan fails a zip whose DLL or PDB names a folder of the build PC, and passes neutral and toolchain paths', () => {
  // a zip is written with Python's own zipfile, so the test needs nothing else
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'minipets-pdbpaths-'));
  const make = (name, dll, pdb) => {
    const zip = path.join(dir, name);
    const script = 'import sys, zipfile\nwith zipfile.ZipFile(sys.argv[1], "w") as z:\n  z.writestr("SKSE/plugins/MiniPets.dll", bytes.fromhex(sys.argv[2]))\n  z.writestr("SKSE/plugins/MiniPets.pdb", bytes.fromhex(sys.argv[3]))\n';
    const made = spawnSync('python', ['-I', '-c', script, zip, Buffer.from(dll, 'latin1').toString('hex'), Buffer.from(pdb, 'utf16le').toString('hex')], { encoding: 'utf8' });
    assert.equal(made.status, 0, made.stderr);
    return zip;
  };
  const scan = zip => spawnSync('python', ['-I', tool, zip], { encoding: 'utf8' });
  try {
    const neutral = make('neutral.zip', '\0W:\\src\\MiniPets\\src\\main.cpp\0MiniPets.pdb\0', 'C:\\Program Files (x86)\\Windows Kits\\10\\Include\\um\\winnt.h\0\\pkgs\\packages\\s\\spdlog\0D:\\a\\_work\\1\\s\\x.cpp');
    let result = scan(neutral);
    assert.equal(result.status, 0, result.stdout);
    assert.match(result.stdout, /PASS/);
    const local = make('local.zip', '\0K:\\Development\\wayframe-pets\\src\\main.cpp\0', 'K:\\xmake-global\\MiniPets\\packages\\s\\spdlog\\include\\spdlog.h');
    result = scan(local);
    assert.equal(result.status, 1, result.stdout);
    assert.match(result.stdout, /LOCAL/);
    assert.match(result.stdout, /FAIL/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('the neutral paths: MiniPets\' names, cl\'s maps, the linker\'s PDB path, and junctions only ever removed themselves', () => {
  const neutral = read('tools/neutral-paths.ps1');
  assert.doesNotMatch(neutral, /Keepsakes|KEEPSAKES|DovahCamp/, 'no other mod\'s names');
  for (const needle of ["'neutral-roots') 'MiniPets'", 'src\\MiniPets', 'MINIPETS_COMMONLIB_PATH', "$env:CL = (@('/experimental:deterministic')",
    '/pathmap:', "$env:_LINK_ = '/PDBALTPATH:%_PDB%'", '[IO.Directory]::Delete($Link, $false)', 'function Exit-NeutralPaths($State)', '& subst $State.Drive /D']) {
    assert.ok(neutral.includes(needle), `neutral-paths.ps1: ${needle}`);
  }
  assert.doesNotMatch(neutral, /Remove-Item[^\n]*-Recurse/, 'never removes a folder behind a junction');
  assert.match(read('third_party/dovah-api/SOURCE'), /^tools\/neutral-paths\.ps1\s+DovahHubKeepsakes b4e4832/m);
});

test('the release build: cache only, through the neutral drive, given back however it ends, and the scan is a gate', () => {
  const build = read('tools/build-release.ps1');
  const installed = build.indexOf("isn't installed in $($env:XMAKE_PKG_INSTALLDIR), so the configure would download it");
  const entered = build.indexOf('$neutral = Enter-NeutralPaths $root $globalDir');
  const configure = build.search(/^& xmake f -P \$neutralRoot /m);
  const compiled = build.search(/^& xmake build -P \$neutralRoot -y MiniPets$/m);
  const finallyAt = build.indexOf('} finally {\n    Pop-Location\n    Exit-NeutralPaths $neutral\n}');
  assert.ok(installed > 0 && installed < configure, 'every pinned package is checked to be installed before the configure');
  assert.doesNotMatch(build, /--network=private/, 'xmake\'s private network does not stop a download, so it is not relied on');
  assert.ok(build.indexOf("isn't in this month's xmake cache, so rebuilding it would download it") < build.indexOf("Remove-Item -LiteralPath $spdlog"), 'a rebuild needs the cached archive first');
  assert.ok(entered > 0 && entered < configure && configure < compiled && compiled < finallyAt, 'configure and build inside the neutral paths');
  assert.ok(build.indexOf('$env:XMAKE_PKG_INSTALLDIR = ') < entered, 'the xmake folders are set before they are mapped');
  const gate = build.indexOf("& python -I (Join-Path $root 'tools\\pdb-paths.py') $zip");
  assert.ok(gate > finallyAt, 'the scan runs on the finished zip');
  assert.match(build.slice(gate), /^if \(\$LASTEXITCODE -ne 0\) \{ Remove-Item -Force -LiteralPath \$zip; throw /m, 'a failed scan deletes the zip and stops');
  assert.ok(gate < build.indexOf('Package complete:'), 'before the zip is reported');
  // the one compiled package is built again from the cache, through the neutral paths, when asked
  assert.match(build, /\[switch\]\$RebuildPackages/);
  assert.ok(build.indexOf("$spdlog = Join-Path $env:XMAKE_PKG_INSTALLDIR 's\\spdlog'") < entered);
  const xmake = read('xmake.lua');
  assert.match(xmake, /set_symbols\("debug", "embed"\)/);
});
