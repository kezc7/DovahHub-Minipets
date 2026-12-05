// 1.9.17 (DMP-50 to DMP-52, from a pre-release code check of 1.9.15): the page's side in the sandbox page, the
// plugin's side pinned in its source. Each test names its card.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const life = require('../view/pet-life.js');
const { loadPage } = require('./page-harness.js');

const ROOT = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(ROOT, file), 'utf8').replace(/\r\n/g, '\n');

function page() {
  const p = loadPage();
  const asked = [];
  const results = [];
  p.sandbox.feedPet = text => asked.push(text);
  p.sandbox.petActionResult = text => results.push(JSON.parse(text));
  p.sandbox.petStateChanged = () => {};
  p.sandbox.dragonbornXP.applySettings({ x: -1, y: -1, hotkey: 'Shift+B', pet: 'fox', raisePet: true });
  return { p, xp: p.sandbox.dragonbornXP, asked, results };
}

function fox(hunger) {
  return life.serialize(Object.assign(life.create('fox', 0), { stage: 'hatched', hatchedAt: 0, lastTick: 100, hunger, happiness: 50 }));
}

// --- DMP-50 ---------------------------------------------------------------

test('DMP-50: each Feed carries its save session and its own number', () => {
  const { xp, asked } = page();
  xp.petState({ state: fox(50), session: 7 });
  xp.petAction({ action: 'feed' });
  assert.deepEqual(asked, ['7|1']);
});

test('DMP-50: eating in game doesn\'t end the wait for the pack\'s answer, so a second Feed asks for nothing more', () => {
  const { xp, asked } = page();
  // hungry enough that two meals still leave room for a third
  xp.petState({ state: fox(10), session: 1 });
  xp.petAction({ action: 'feed' });
  xp.petFed({ name: 'Apple', source: 'ate', group: 'greens' });
  xp.petAction({ action: 'feed' });
  assert.equal(asked.length, 1, 'one pack request');
  // the pack's answer to that request ends the wait
  xp.petFed({ name: 'Sweet Roll', source: 'pack', group: 'sweets', request: 1 });
  xp.petAction({ action: 'feed' });
  assert.deepEqual(asked, ['1|1', '1|2']);
});

test('DMP-50: an answer to an older request doesn\'t end the wait; a refusal feeds nothing', () => {
  const { p, xp, asked, results } = page();
  xp.petState({ state: fox(50), session: 1 });
  xp.petAction({ action: 'feed' });
  xp.petFed({ refused: 'full', source: 'pack', request: 1 });
  assert.deepEqual(results.at(-1), { action: 'feed', ok: false, reason: 'full' });
  assert.equal(p.element('#title').textContent, 'Ember is full');
  xp.petAction({ action: 'feed' });
  assert.equal(asked.length, 2, 'the refusal ended the wait');
  xp.petFed({ name: 'Apple', source: 'pack', request: 1 });
  xp.petAction({ action: 'feed' });
  assert.equal(asked.length, 2, 'a late answer to request 1 leaves request 2 waiting');
});

test('DMP-50: the plugin checks the session, the load, the pet, an egg and hunger before anything leaves the pack', () => {
  const card = read('src/CardBridge.cpp');
  const refusal = card.slice(card.indexOf('const char* FeedRefusal(std::uint32_t session)'), card.indexOf('void FeedFromPack('));
  const order = ['session != PetSave::Session()', 'PetSave::Loading()', '!PetSave::HasPet()', 'PetSave::PetIsEgg()', '"hunger").c_str(), nullptr) >= 98.0'].map(s => refusal.indexOf(s));
  assert.ok(order.every(at => at > 0), 'every check is there');
  assert.deepEqual([...order].sort((a, b) => a - b), order, 'the session first');
  const feed = card.slice(card.indexOf('void FeedFromPack('), card.indexOf('SkillIncreaseSink g_skillSink;'));
  const refused = feed.indexOf('if (const char* refusal = FeedRefusal(session)) {');
  assert.ok(refused > 0 && refused < feed.indexOf('CheapestFood(') && refused < feed.indexOf('RemoveItem('), 'refused before any food is chosen or taken');
  assert.match(feed, /Invoke\("dragonbornXP\.petFed", "\{\\"refused\\":" \+ JsonString\(refusal\) \+ answer\);\s*return;/);
  assert.match(feed, /",\\"source\\":\\"pack\\",\\"request\\":" \+ std::to_string\(request\)/, 'every answer names its request');
  // the request is read as "<session>|<request>" and checked when the task runs
  assert.match(card, /RegisterJSListener\(view, "feedPet", \[\]\(const char\* payload\) \{[\s\S]{0,1400}Queue\(\[session, request\]\(\) \{ FeedFromPack\(session, request\); \}\)/);
  // DMP-23's quest filter is as it was
  assert.match(card, /if \(entry\.second && entry\.second->IsQuestObject\(\)\) \{\s*continue;/);
});

test('DMP-50: a DovahHub story event from the save being left never reacts in the next', () => {
  const wiring = read('src/ReactionWiring.cpp');
  assert.match(wiring, /const auto session = PetSave::Session\(\);\s*if \(const auto tasks = GameThread\("DovahHub message"\)\) \{\s*tasks->Queue\(\[type, json, session\]\(\) \{\s*if \(!g_gameLoaded\.load\(\) \|\| PetSave::Loading\(\) \|\| session != PetSave::Session\(\)\) \{\s*return;/);
});

// --- DMP-51 ---------------------------------------------------------------

test('DMP-51: after a real load mid-run, the self-test leaves that save alone and removes no giant by an old form ID', () => {
  const run = read('src/SelfTestRunner.cpp');
  // the run's session: at the start, and again after its own simulated revert
  assert.match(run, /run->ready = g_gameLoaded\.load\(\) && !PetSave::Loading\(\) && RE::PlayerCharacter::GetSingleton\(\);\s*run->session = PetSave::Session\(\);/);
  assert.match(run, /PetSave::RevertSave\(\);\s*run->newSession = PetSave::Session\(\);\s*run->session = run->newSession;/);
  // the put-back does no save work in another session, and says so
  const putBack = run.slice(run.indexOf('SelfTestOnGame("self-test pet put back"'), run.indexOf('const auto after = SelfTestAskPage();'));
  assert.ok(putBack.indexOf('PetSave::Session() != run->session') < putBack.indexOf('PetSave::SetState(run->savedPet)'));
  assert.match(run, /if \(run->interrupted\) \{\s*SelfTestReport\(\*run, "save\.newgame", Result::Skip, "a real load interrupted the run/);
  // the clean-up: no save work, and the giant only when it is still this run's
  const cleanup = run.slice(run.indexOf('SelfTestOnGame("self-test clean-up"'), run.indexOf('run->checks[4] = g_settings.pet'));
  assert.ok(cleanup.indexOf('const bool interrupted = PetSave::Session() != run->session;') < cleanup.indexOf('PetSave::SetState(run->savedPet)'));
  assert.match(cleanup, /if \(run->giantId && !interrupted\) \{/);
  assert.match(cleanup, /giant && !giant->IsDeleted\(\) && giant->GetBaseObject\(\) == run->giant\) \{/);
});

// --- DMP-52 ---------------------------------------------------------------

test('DMP-52: when the page is ready, its resets and its settings and pet are sent from the game thread, while the view is valid', () => {
  const card = read('src/CardBridge.cpp');
  const ready = card.slice(card.indexOf('// new page, resend everything'), card.indexOf('// draw under other prisma views'));
  const queued = ready.indexOf('if (const auto tasks = GameThread("view ready")) {');
  assert.ok(queued > 0, 'queued to the game thread');
  for (const step of ['g_lastWorldMood.clear();', 'g_lastClockMinute = -1;', 'g_lastCompanionState.clear();', 'g_lastCompanionFlags.clear();',
    'Invoke("dragonbornXP.initialize", "{}");', 'Invoke("dragonbornXP.applySettings", SettingsPayload());', 'PetSave::SendPetState();']) {
    const at = ready.indexOf(step);
    assert.ok(at > queued, `${step} runs in the queued task`);
    assert.ok(at > ready.indexOf('if (!ViewValid()) {'), `${step} only with the view valid`);
  }
  assert.match(ready, /logger::info\("MiniPets: the page is ready \(thread \{\}\)/, 'the callback\'s thread is logged');
  assert.match(ready, /the page got its settings and save session \{\} on thread \{\}/, 'and the session and thread it was sent on');
});

// --- DMP-53 ---------------------------------------------------------------

test('DMP-53: on a game version it doesn\'t support, MiniPets stays off with a log line, before any Address Library ID is used', () => {
  const main = read('src/main.cpp');
  const load = main.slice(main.indexOf('extern "C" DLLEXPORT bool SKSEPlugin_Load('));
  const init = load.indexOf('SKSE::Init(skse');
  const check = load.indexOf('const auto runtime = REL::Module::get().version();');
  assert.ok(init > 0 && check > init, 'after SKSE::Init, so MiniPets.log exists');
  for (const later of ['messaging->RegisterListener', 'WarnAboutLeftoverDll();', 'SetUniqueID(']) {
    assert.ok(check < load.indexOf(later), `before ${later}`);
  }
  assert.match(load, /REL::Module::IsVR\(\) \? runtime == SKSE::RUNTIME_VR_1_4_15 :\s*runtime == SKSE::RUNTIME_SSE_1_6_1170 \|\| runtime == SKSE::RUNTIME_SSE_1_5_97;/);
  assert.match(load, /if \(!supported\) \{\s*logger::critical\("MiniPets doesn't support Skyrim [^"]*1\.6\.1170, 1\.5\.97 and VR 1\.4\.15 only[^"]*"[\s\S]{0,120}\);\s*return false;\s*\}/);
  const readme = read('README.md');
  assert.match(readme, /Anniversary Edition 1\.6\.1170, where it's played and tested\. It's also built for Special Edition 1\.5\.97 and Skyrim VR 1\.4\.15, but untested there\./);
  assert.match(readme, /1\.7\.104 among them, aren't supported/);
});
