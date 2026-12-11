// DMP-54 (merge cut 0b, DHUB-210): DovahHub 0.99.36 and 0.99.37 build DovahDamage and DovahMenu into DovahHub.dll.
// MiniPets' copies of their headers come from DovahHub's src/api (17ceb83, v0.99.39-beta): RequestApi asks the old
// DLL first, then DovahHub.dll, and gets nullptr while the feature is off. DovahHub's Damage answers only from its
// own kDataLoaded, so the poll asks again once a game runs. With either API missing, MiniPets runs without it.
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { pluginPart, pluginFile } = require('./plugin-source.js');

const ROOT = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(ROOT, file), 'utf8').replace(/\r\n/g, '\n');
const sha256 = text => crypto.createHash('sha256').update(text).digest('hex');

const HEADERS = {
  'src/DovahDamage_API.h': { hash: '3372f581f633c24bc18e6c4f9d8d4b009a8d2fe284bfcf2977b9c1f274697dce', dll: 'DovahDamage.dll', exported: 'DovahDamage_RequestApi' },
  'src/DovahMenu_API.h': { hash: 'b2639ba16f953e90458fc503cd5e583bc97022aee6b9b90d1d8f51fd67b28566', dll: 'DovahMenu.dll', exported: 'DovahMenu_RequestApi' },
};

// the body of the header's RequestApiRaw, up to the next function
function requestApiRaw(text) {
  const at = text.indexOf('inline const void* RequestApiRaw(');
  assert.ok(at > 0, 'RequestApiRaw is in the header');
  const end = text.indexOf('\n    }\n', at);
  return text.slice(at, end);
}

// the DLL names RequestApiRaw tries, in order
function dllsTried(text) {
  const loop = /for \(const wchar_t\* name : \{([^}]*)\}\)/.exec(requestApiRaw(text));
  assert.ok(loop, 'RequestApiRaw goes through a list of DLL names');
  return [...loop[1].matchAll(/L"([^"]+)"/g)].map(m => m[1]);
}

// what RequestApiRaw answers, given which DLLs are loaded and what each one's export answers (the header's loop)
function simulate(names, loaded) {
  for (const name of names) {
    if (!(name in loaded)) continue;
    const api = loaded[name];
    if (api) return api;
  }
  return null;
}

for (const [file, pin] of Object.entries(HEADERS)) {
  test(`DMP-54: ${path.basename(file)} is DovahHub 17ceb83's (src/api), unchanged, and named in SOURCE`, () => {
    assert.equal(sha256(read(file)), pin.hash);
    const source = read('third_party/dovah-api/SOURCE');
    const line = new RegExp(`^${file.replace(/[.]/g, '\\.')}\\s+DovahHub 17ceb83 \\(v0\\.99\\.39-beta, src/api/${path.basename(file).replace(/[.]/g, '\\.')}\\), LF SHA-256 ${pin.hash}$`, 'm');
    assert.match(source, line);
  });

  test(`DMP-54: ${path.basename(file)} asks ${pin.dll} first, then DovahHub.dll`, () => {
    const text = read(file);
    assert.deepEqual(dllsTried(text), [pin.dll, 'DovahHub.dll']);
    const body = requestApiRaw(text);
    assert.match(body, new RegExp(`GetProcAddress\\(mod, "${pin.exported}"\\)`), 'the same export name in both DLLs');
    assert.match(body, /if \(!mod\) \{\s*continue;\s*\}/, 'a DLL that is not loaded is skipped');
    assert.match(body, /if \(const void\* api = request \? request\(version\) : nullptr\) \{\s*return api;\s*\}\s*\}\s*return nullptr;/,
      'a nullptr answer goes on to the next DLL, and nothing found is nullptr');
    // what that loop means for each install
    const names = dllsTried(text);
    assert.equal(simulate(names, { [pin.dll]: 'old' }), 'old', 'the old mod on its own');
    assert.equal(simulate(names, { 'DovahHub.dll': 'hub' }), 'hub', 'merged DovahHub, the feature on');
    assert.equal(simulate(names, { 'DovahHub.dll': null }), null, 'merged DovahHub, the feature off: not installed');
    assert.equal(simulate(names, { [pin.dll]: 'old', 'DovahHub.dll': null }), 'old', 'the old DLL still ticked: DovahHub turns its copy off');
    assert.equal(simulate(names, {}), null, 'neither installed');
  });
}

test('DMP-54: MiniPets still asks for version 1 of each, whose table the new headers only added to', () => {
  const damage = read('src/DovahDamage_API.h').replace(/[ \t]*\/\/[^\n]*/g, '');
  assert.match(damage, /inline constexpr std::uint32_t kApiVersion1 = 1;/);
  assert.match(damage, /struct DovahDamageApi1\s*\{\s*std::uint32_t apiVersion;[^}]*const char\* hostVersion;\s*std::uint32_t hostVersionNumber;\s*Result \(\*GetTotals\)\(Totals\* out\);\s*Result \(\*GetActor\)\(std::uint32_t refFormId, ActorStats\* out\);\s*const char\* \(\*GetActorsJson\)\(std::uint32_t limit\);\s*Result \(\*Reset\)\(\);\s*\};/);
  assert.match(damage, /inline const DovahDamageApi1\* RequestApi\(\)\s*\{\s*return static_cast<const DovahDamageApi1\*>\(RequestApiRaw\(kApiVersion1\)\);/);
  assert.match(pluginPart('ReactionWiring'), /const DOVAHDAMAGE_API::DovahDamageApi1\* g_damage = nullptr;/);
  assert.match(pluginPart('Hub'), /const DOVAHMENU_API::DovahMenuApi1\* g_menu = nullptr;/);
});

test('DMP-54: DovahDamage is asked for again on the game thread, every 5 s once a game runs, until it answers', () => {
  const wiring = pluginPart('ReactionWiring');
  assert.match(wiring, /double g_damageAskedAtMs = -1e18;/);
  assert.match(wiring, /constexpr double kDamageAskEveryMs = 5\.0 \* 1000\.0;/);
  const poll = wiring.slice(wiring.indexOf('void PollDovahDamage()'), wiring.indexOf('class DeathSink'));
  const ask = poll.slice(poll.indexOf('if (!g_damage) {'), poll.indexOf('DOVAHDAMAGE_API::Totals totals{};'));
  assert.match(ask, /if \(now - g_damageAskedAtMs < kDamageAskEveryMs\) \{\s*return;\s*\}\s*g_damageAskedAtMs = now;\s*g_damage = DOVAHDAMAGE_API::RequestApi\(\);\s*if \(!g_damage\) \{\s*return;\s*\}/,
    'no answer: nothing read, asked again later');
  assert.match(ask, /logger::info\("MiniPets reactions: DovahDamage \{\} found with the game running"/);
  // the poll runs from the reaction drain, which waits for a loaded game: by then every plugin's kDataLoaded has run
  const update = wiring.slice(wiring.indexOf('void UpdateReactions()'), wiring.indexOf('void OnDovahHubMessage'));
  assert.ok(update.indexOf('if (!g_gameLoaded.load() || PetSave::Loading()) {') < update.indexOf('PollDovahDamage();'));
  // the first ask stays where it was, so DovahDamage.dll on its own is found at once
  assert.match(wiring, /void ConnectOtherMods\(\)\s*\{\s*g_damage = DOVAHDAMAGE_API::RequestApi\(\);/);
  assert.match(wiring, /g_damage \? g_damage->hostVersion : "not found yet"/);
});

test('DMP-54: with no DovahDamage API (feature off, or not installed) nothing reads through it', () => {
  const wiring = pluginPart('ReactionWiring');
  const uses = [...wiring.matchAll(/g_damage->/g)].map(m => m.index);
  const poll = wiring.indexOf('void PollDovahDamage()');
  const guard = wiring.indexOf('if (!g_damage) {', poll);
  const pollEnd = wiring.indexOf('class DeathSink', poll);
  const log = wiring.indexOf('void LogOtherMods()');
  for (const at of uses) {
    if (at > poll && at < pollEnd) {
      // inside the poll: either the found line (g_damage just set) or after the guard's block
      assert.ok(at > guard, 'every read in the poll comes after the null check');
    }
    else {
      assert.ok(at > log && at < wiring.indexOf('void RegisterEvents()'), 'outside the poll, only the log line reads it, behind its ternary');
    }
  }
  assert.match(wiring, /bool HasDovahDamage\(\)\s*\{\s*return g_damage != nullptr;\s*\}/);
});

test('DMP-54: with no DovahMenu API (the list off, or not installed) MiniPets has no entry and calls nothing', () => {
  const hub = pluginPart('Hub');
  assert.match(hub, /g_menu = DOVAHMENU_API::RequestApi\(\);\s*if \(!g_menu\) \{\s*logger::info\("MiniPets: DovahMenu not found, no DovahMenu entry"\);\s*return;\s*\}/);
  // every other call through g_menu sits behind a check of it
  const functions = hub.split(/\n    (?=[A-Za-z][^\n]*\)\n    \{)/);
  for (const fn of functions) {
    if (!/g_menu->/.test(fn) || /g_menu = DOVAHMENU_API::RequestApi\(\);/.test(fn)) continue;
    assert.match(fn, /if \(!g_menu \|\||if \(g_menu &&/, `guarded: ${fn.split('\n')[0]}`);
  }
});

test('DMP-54: Chronicle_API.h and DovahHub_API.h need nothing for the merge', () => {
  // Chronicle stays its own mod; DovahHub's own API gains nothing (MERGE-DESIGN section 10)
  assert.match(pluginFile('Chronicle_API.h'), /GetModuleHandleW\(L"Chronicle\.dll"\)/);
  assert.match(pluginFile('DovahHub_API.h'), /GetModuleHandleW\(L"DovahHub\.dll"\)/);
});
