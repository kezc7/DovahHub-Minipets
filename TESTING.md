# In-game checks

The node tests (`node --test "tests/*.test.js"`) and the settings test (`xmake build MiniPets_tests && xmake run MiniPets_tests`) cover the page logic and the INI migration. These checks need the game, because they depend on Prisma UI's browser and the fonts on the player's PC.

`MiniPets.log` is in `Documents\My Games\Skyrim Special Edition\SKSE\`.

## 1.9.19: DovahDamage and DovahMenu inside DovahHub (DMP-54)

With DovahHub 0.99.36 or later (0.99.39 has both features), and the separate DovahDamage and DovahMenu mods unticked.

1. **Fights, Damage on.** Load a save. MiniPets.log has `MiniPets reactions: DovahDamage <version> found with the game running` within a few seconds of the load. Kill a boss (a draugr overlord, a bandit chief): the pet hops. Set a new biggest hit: the pet cheers.
2. **The list, Mod menus on.** MiniPets.log has `MiniPets: DovahMenu entry registered (opens MiniPets' settings directly)`. Open DovahHub's list of mod menus and pick MiniPets: its settings open.
3. **Both off.** In DovahHub's Settings > Features turn Damage and Mod menus off, restart, load. MiniPets.log has `DovahDamage not found yet` and `DovahMenu not found, no DovahMenu entry`, and no "found with the game running" line. The card, feeding and the other reactions work as before.
4. **The separate mods** (only if they are to hand). With the old DovahDamage and DovahMenu ticked, MiniPets.log has `MiniPets reactions: DovahDamage <version>` at start-up, and the steps above pass the same way.

Pass: each step as written. Fail: note the step, and send `MiniPets.log` and `DovahHub.log`.

## 1.9.18: game versions (DMP-53)

MiniPets is played and tested on 1.6.1170. It's built for SE 1.5.97 and VR 1.4.15 too, but untested there.

1. **On 1.6.1170** nothing changes: MiniPets.log has `MiniPets initialized.` and no "doesn't support" line.
2. **An unsupported version** (only if one is to hand, such as Steam's 1.7.104 with an SKSE for it). The game starts and runs without MiniPets. MiniPets.log has `MiniPets doesn't support Skyrim <version>: it runs on 1.6.1170, 1.5.97 and VR 1.4.15 only`, and SKSE's own log says the plugin didn't load. There is no error box.

Pass: each step as written. Fail: note the step, and send `MiniPets.log` and SKSE's log.

## 1.9.17 (DMP-50 to DMP-52)

1. **Feed, full** (DMP-50). Feed a hatched pet until it's full, then press Feed again: "<name> is full", and nothing leaves your pack. Log: `MiniPets: Feed request <n> refused (full), nothing taken`.
2. **Feed while eating** (DMP-50). Press Feed, then eat something from your inventory at once: one item is taken by Feed and the one you ate is gone; no third item.
3. **Self-test with a load** (DMP-51, a throwaway save). Start the self-test, load another save while it runs, then save and load that one again: its pet, best hit and everything placed in it are as they were. The report says the run was interrupted by a real load.
4. **Page reload** (DMP-52). After loading a save, MiniPets.log has `the page is ready (thread N)` and `the page got its settings and save session S on thread M`, with M the game thread named at start.

Pass: each step as written. Fail: note the step and send `MiniPets.log`.

## 1.9.15 (DMP-39 to DMP-43)

1. **Snap to corner** (DMP-39). In the settings, pick each corner in turn: the card jumps there. Drag the card: the choice reads Custom. Top right puts it back in its usual place.
2. **The Reactions group** (DMP-40). Turn off React to other mods in Shift+B and save: DovahHub's Settings tab shows it off too, and the log has `MiniPets setting react_to_mods: 1 -> 0`. Set the time between reactions to 30: two record hits within 30 s show once.
3. **A favourite food** (DMP-41). Raise a fox (Ember loves sweets). Carry a sweet roll and some cheaper food, and press Feed: the sweet roll goes, and the card says "Ember's favourite!". A quest item is never taken.
4. **Sneaking** (DMP-42). Crouch: the pet crouches low and moves slowly. Turn on Dim while sneaking or talking: the card fades to about half while you sneak, and while you talk to someone. A reaction still shows at full strength.
5. **Laurels** (DMP-43). A pet past 20 game days has silver laurels beside its name; past 60, gold laurels and a small star in the sky. Turn off Veteran laurels: they go.
6. **Northern lights** (DMP-43). Wait for a clear night in Solitude or Windhelm: faint green and blue ribbons in the sky. Not in snow, rain or under a roof. Turn off Northern lights: they go.

Pass: each step as written. Fail: note the step and send `MiniPets.log`.

## 1.9.14 (DMP-34 to DMP-38)

1. **A memory behind a menu** (DMP-34). With a hatched pet, open the map and fast travel to a city it has never seen, then open the inventory the moment the loading screen goes. Close it: the city is in the pet's memories (DovahHub's MiniPets tab) even if no reaction showed.
2. **The grace window** (DMP-35). Level up and open the level-up menu at once, or sleep, so a reaction lands behind a menu. Log: `MiniPets reaction <mood> from <source> waits up to 5 s for the card`, then the reaction plays when the menu closes. Stay in a menu longer than 5 s: `ran out of time waiting for the card`, and nothing plays.
3. **A suite mod's key** (DMP-36, needs DovahMenu). In the settings, set the hide key to a key another suite mod opens with (DovahMenu's own key, or a mod in its list): the line under the hotkeys says "<key> is already used by <mod>." The key is still set.
4. **Follow DovahHub** (DMP-37, needs DovahHub 0.95.17-beta or later). Pick Follow DovahHub in the language list: MiniPets switches to DovahHub's language. Change DovahHub's language: MiniPets follows within a second. Log: `MiniPets: following DovahHub's language, <old> -> <new>`. MiniPets.ini keeps `language=hub`.
5. **The sliders on a pad** (DMP-38). A on the X position slider, then Right: the card moves 20 pixels a press. The number box beside it still steps by 1.

Pass: each step as written. Fail: note the step and send `MiniPets.log`.

## The 1.9.13 fixes (DMP-23 to DMP-33)

Raise-a-pet on, with a hatched pet, unless a step says otherwise.

1. **Quest food** (DMP-23). Carry one cheap food and one food or drink the game marks as a quest item (the inventory won't let you drop it). Press Feed: the cheap one is eaten and the quest item stays. With only the quest item, Feed says "No food in your pack".
2. **DovahHub's rows in your language** (DMP-24, needs DovahHub). Set MiniPets to Français in Shift+B, quit, and start the game again. DovahHub's Settings tab shows MiniPets' rows in French. Log: `MiniPets: DovahHub settings sent again in fr`.
3. **Places after a loading screen** (DMP-25). Fast travel to a city you haven't been to this session: once the loading screen has gone, the pet hops with the city's line (the first visit is worded as one). Go from another building in town into your house: the home wave. Log: `MiniPets reaction: hop from minipets`, then `wave`.
4. **The raised pet's own look** (DMP-26). Companion at Dovahmin, raise a Dovahpink: the card's text and XP bar take Dovahpink's pink accents (the sprite draws its own colours either way). Raise a fox and wave at it (a follower joining, with DovahHub): its tail wags fast.
5. **A reaction keeps its words** (DMP-27). Sleep an hour and walk off as soon as the fade ends: "Sweet dreams" stays until the pet gets up, then the card goes back to its name.
6. **The outfit reaction** (DMP-28, needs DovahHub). More than 30 seconds after a load, change the outfit in DovahHub's Wardrobe tab, then close DovahHub: "New look?" shows. Log: `MiniPets: the outfit reaction waits for the card to be shown`, then `MiniPets reaction: curious from dovahhub`.
7. **Shift after the overlay** (DMP-29). Hold Shift, press Tab to open the Steam overlay, let go of Shift there, close the overlay, then press V and B: nothing happens on the card, and the settings don't open. Shift+V still hides the card.
8. **The pad, in French** (DMP-30). Language Français, open the settings on the controller. If Nourrir, Jouer and Recommencer take two lines, Down from Jouer goes to Recommencer, and Up comes back. A on a hotkey, then the D-pad: the capture ends with the old key, and the ring moves.
9. **Feed twice** (DMP-31). With food at about 70%, press the feed key twice quickly: one food item is gone, and the card says the pet ate.
10. **Play with no egg** (DMP-33). Start over, so no egg is picked, and press the play key: "No egg yet / Pick one in settings."

Pass: each step as written. Fail: note the step and send `MiniPets.log`.

## Playthrough: reactions (1.9.0)

Play these in order on one character. Each step names the card's caption and the `MiniPets.log` line. Reactions never show over a menu or a loading screen, and the default gap between two of them is 8 seconds, so leave a few seconds between steps.

1. Load a save. The log has `MiniPets reactions: DovahDamage <version>, Chronicle <version>` (or `not found` for a mod you don't have).
2. **Low health.** Fight until your health is under a quarter. The companion shrinks back, trembles and covers its eyes, with blue drops over its head: "Careful! / Ember covers its eyes." Log: `MiniPets reaction: cower from minipets`. Dropping lower again does nothing. Heal past 40%, drop under a quarter again, and it shows again.
3. **Sleep.** Sleep an hour in a bed. After the fade the companion is curled up with closed eyes and a moon over it, "Sweet dreams / Ember curls up and sleeps.", for about four seconds, then it gets up. Log: `MiniPets reaction: sleep from minipets (held)`.
4. **DovahDamage, a new record** (needs DovahDamage). In a new save, the first hit you land cheers: the companion bounces with a star over it, "<number> damage! / Ember cheers." Log: `MiniPets reaction: cheer from dovahdamage`. Smaller hits do nothing; a bigger one cheers again. Save, load, and land a smaller hit than your best: nothing, because the record is kept in the save.
5. **A boss** (needs DovahDamage). Kill a dragon, a giant or a dungeon's boss with your own hit. The companion does a victory hop with a crown: "<name> is down! / Ember hops for joy." Log: `MiniPets reaction: hop from dovahdamage`. An ordinary bandit does nothing.
6. **DovahHub's story** (needs DovahHub 0.96.4-beta or later, with Your Story recording). Ask a follower to join you: a wave and a hand over the companion, "Hello, Lydia! / Ember waves hello." Reach a milestone tier: a fanfare with a note, "Wanderer II! / Ember sounds a little fanfare." Log: `MiniPets reaction: wave from dovahhub`, then `fanfare`.
7. **Outfit** (DovahHub). More than 30 seconds after a load, change the player's outfit in the Wardrobe tab, then close DovahHub: "New look? / Ember tilts its head, curious." Change it again at once: nothing, because it shows at most once in 10 minutes.
8. **Death.** Die (or `player.kill` in the console). The companion slumps with a tear and stays like that, "Oh no… / Ember looks sad.", until you load. After the load it is back to normal. Log: `MiniPets reaction: sad from minipets (held)`. With a mod that makes you bleed out instead, it reads "Get up!" and ends when you get up.
9. **Settings, in DovahHub's Settings tab under MiniPets.** Turn off React to other mods. A new record (step 4) and a follower joining (step 6) do nothing; the log says `not shown: off`. Low health (step 2) still shows. Turn it back on, and set Time between reactions to 30: two record hits within 30 seconds show once; the log says `not shown: cooldown` for the second.
10. **Shared moments count as care** (off by default). With raise-a-pet on and a hatched pet, turn it on. Each of the first three big moments of a game day (a record, a boss, a follower, a milestone) raises Happiness a little in the Shift+B panel; the fourth that day doesn't.
11. **Chronicle** (off by default, needs Chronicle). Turn on Your companion speaks in Chronicle. After a reaction, Chronicle's System tab shows a line from Ember: "Ember cheers." At most one line a minute, however many reactions there are.
12. **French.** Set the language to Français and repeat step 2: "Attention ! / Ember se cache les yeux." In DovahHub's Settings: Réagir aux autres mods, Délai entre les réactions.

Pass: each reaction appears once, reads in the chosen language, never covers a menu, and the death pose lasts only until the load. Fail: note the step, the caption, and the `MiniPets reaction` lines around it.

## The settings on a pad, and the lists (DMP-21)

The settings (Shift+B) have no native dropdowns: the companion, card shape, clock style and language each open the suite's list. With a controller, the D-pad or left stick goes through the page row by row.

1. **The lists, by keyboard and mouse.** Click a choice: its list opens in the suite's look. Arrows move without changing anything; Enter or a click chooses, and the card changes at once; Escape closes the list and leaves the settings open.
2. **The pad.** Open the settings (with DovahMenu, or the key) and pick up the controller. A gold ring marks the highlighted control. Down goes row by row to the bottom (Reset to top-right, then Save); Left and Right move along a row (X position's slider and box). With Raise a pet on, Down from it goes into the eggs, and moves through them line by line before going on.
3. **A and B.** A on a choice opens its list: Up and Down move, A chooses, B closes it with nothing changed. A on a switch flips it. A on a slider or number starts changing it with Left and Right; A or B ends that. A on a hotkey starts a capture; B ends it without changing the key. B anywhere else is Cancel: the settings close and every change since they opened goes back.
4. **Saved and read back.** Change the companion, shape, clock style and language by pad, then A on Save. `MiniPets.log` has a `MiniPets setting <key>: <old> -> <new>` line for each. Quit and start the game again: the settings show the same four.
5. **Closed, the pad is the game's.** With the settings closed, the controller does nothing on the card.

Pass: every control is reached and works on the pad, and nothing changes until a choice is made. Fail: note the control and the button, and send `MiniPets.log`.

## The game thread's fallback (1.9.10)

DMP-18: when no pump runs, MiniPets' work waits for the game thread instead of going to SKSE's UI tasks. Nothing to do but play; check `MiniPets.log` afterwards, once with DovahHub and once without.

1. **With DovahHub:** near the top, `MiniPets: game-thread work goes to DovahHub <version>'s pump`. A self-test's `pump` step reads PASS with "DovahHub's pump".
2. **Without DovahHub:** `MiniPets: game-thread pump: hooked the main loop's call to Main::Update ...`, then `first frame on thread <n>`. The pet still reacts (a skill increase shows "XP gained"). A self-test's `pump` step reads PASS with "MiniPets' own frame hook (no DovahHub pump)".
3. **Either way:** after the first load, `MiniPets: game thread <n> (the pump's), first update ran on <n>`, with no "not pumping" after "the pump's". Search the log for `fallback in use`, `not the game thread` and `jobs are already waiting`: none should be there.

Pass: the lines above, and the pet reacts as before. Fail: send the `game-thread` lines.

## The pose after a redraw (1.9.9)

DMP-15: a pet that is drawn again (another companion, raise-a-pet switched on or off, hatching, a new stage) keeps the pose it had.

1. Start a fight. While it goes on, open the settings (Shift+B) and pick another companion, then Save: the new companion is in its fighting pose straight away, not standing idle.
2. Run the self-test during a fight (followers fighting is enough): `pet.follow` is PASS with "the player is in combat, the card's pose is combat".
3. End the fight: the card goes back to idle.

## Opened from DovahMenu (1.9.8)

DovahMenu opens MiniPets' settings itself instead of pressing Shift+B (DMP-14, DovahMenu's DMN-31 rule). DovahMenu 0.5.0-beta or later uses it; check 1's DovahMenu.log line needs 0.5.6-beta.

1. **Registration.** Load a save. `MiniPets.log` has `DovahMenu entry registered (opens MiniPets' settings directly)`. `DovahMenu.log` no longer lists MiniPets under "opened by a key press, not their own callback".
2. **Opening.** Open DovahMenu and pick MiniPets: the settings open. `MiniPets.log` has one of these:
   - `settings opened from DovahMenu`;
   - `settings asked for by DovahMenu while the overlay is hidden; opening once it's shown`, followed by `overlay shown; opening the settings DovahMenu asked for`.

   `DovahMenu.log` has `launching "MiniPets" (callback)`. Try it several times, and also with the pad, which goes through Magelight's focus menu: it opens every time.
3. **The key.** Shift+B still opens the settings on its own. Rebind it in the settings (for example to Shift+J), then open DovahMenu: MiniPets is still listed and still opens.
4. **Without DovahMenu.** Disable DovahMenu: MiniPets loads, and the log has `DovahMenu not found, no DovahMenu entry`.

## A raised pet's longer life (1.9.7)

Stages, memories and places (DMP-13). Use a save with a hatched raised pet, and play these in order. Nothing here happens to an egg or to a companion you aren't raising.

1. **Places.** Walk from the wilds into Whiterun. The pet hops: "Whiterun! So much to see." Leave and come back within ten minutes: nothing. After ten minutes: "Back in Whiterun!" Then:
   - **A dungeon** (Bleak Falls Barrow): it shrinks back, "It's dark in here…".
   - **An inn**: it cheers, "Something smells good!".
   - **A temple**: "Shh… a temple.".
   - **Your own house**, the first time: "Is this… home?"; after that, "Home again.".

   Loading a save inside a city says nothing about the city.
2. **Memories.** Open DovahHub on the MiniPets tab. Under About, "Memories" lists the newest five, with how long ago:
   - "Our first day in Whiterun";
   - "The first time home";
   - after killing a dragon, "Our first dragon";
   - a boss or a DovahHub milestone;
   - every tenth level.

   With none yet, it says "Nothing yet…".
3. **Bringing one up.** Wait an in-game day (Wait for 24 hours, or play on). With the card on screen and nothing else showing, the pet tilts its head with one of its memories as the caption, at most once an in-game day, and only from an earlier day.
4. **Growing.** The tab's "Next stage" says when the pet reaches the next stage. When it does, the card plays the celebration "Ember is growing up! Now seasoned.". To get there quickly on a throwaway save, wait in-game days with Wait or `set timescale`. An older save's pet takes its stage quietly on load, with no celebration.
5. **Save to save.** Load another character: its pet has its own memories, or none. Start a new game: no memories carry over.

Pass: each of the above, in your language (French and Japanese at least), and the self-test's `pet.stage`, `pet.memory` and `react.place` lines are PASS.

## Self-test (1.9.5)

MiniPets checks itself in game: the card, every reaction, and the save-to-save rules. **It changes the save it runs on** (it simulates a new game and puts the pet back), so load a save you can throw away first.

**Starting it**, any one of:
- `self_test=1` in `Data/SKSE/Plugins/MiniPets.ini` (MO2: the copy in Overwrite). It runs once, ten seconds after the first save loads or a new game starts. MiniPets sets it back to 0 in the file as the run starts, so set it to 1 again for another run.
- With Chronicle: type `/minipets selftest` in Chronicle's input bar. Chronicle answers when it starts, and posts the DONE line at the end.
- With DovahHub 0.98.0 or later and `[Debug] bSelfTest=1` in DovahHub.ini: Settings > Diagnostics > Run self-test runs MiniPets' with the other mods' (MiniPets is module `pets`).

**Where the lines land:** `MiniPets.log`, one line per step, then the totals:
```
SELFTEST pets react.sleep PASS shown sleep reactSleeping (held); the card plays it
SELFTEST pets DONE pass=17 fail=0 skip=0 ms=23960
```
In DovahHub's run the same steps also go to DovahHub's list, `DovahHub.log` and `DovahSuite-SelfTest-<runId>.log`. A run takes about 20 to 40 seconds; it stops starting new steps after 150.

**The steps:**

| Step | Checks |
|---|---|
| `pet.summon` | A test companion (Pip the chicken, or Ember the fox if Pip is yours) is put on the card, and the card draws it. Raise-a-pet is paused for the test. |
| `pet.follow` | The card's pose follows the player: standing idle, moving, or in combat. |
| `pet.listed` | MiniPets' API state (what the DovahHub tab reads) names the test companion. |
| `pet.stage` | The card's growth rules, on a made-up pet that hatched 50 in-game hours ago: it starts as a baby with no celebration and becomes young with exactly one. Your own pet is untouched. |
| `pet.memory` | The card's memory rules, on the same made-up pet: a first visit to Whiterun is kept once, brought up a day later in your language, then nothing more that day. |
| `react.lowhealth` | The health handler, given 20% health, offers cower with "Careful!". |
| `react.sleep` | The sleep-start handler offers the held sleep pose. |
| `react.boss` | A giant from the load order is placed beside you, disabled in the same frame, so it never appears; the kill handler counts it as a boss and offers the hop. It is deleted straight after. SKIP when the load order has no giant. |
| `react.death` | The death handler, given the player's death, offers the held sad pose. |
| `react.milestone` | DovahHub's story event "Horse Master I" through MiniPets' DovahHub message handler offers the fanfare. |
| `react.place` | The place handler, given Whiterun, offers the hop with "Whiterun! So much to see.". It needs a hatched raised pet (SKIP otherwise), and the card never keeps it as a memory. |
| `react.lines` | All 41 reaction, place, growth and memory lines are in the current language's own catalogue (not English stand-ins). |
| `save.stale` | A pet state from another save, one without a session, and one sent during a load are refused; this save's is taken. |
| `save.newgame` | A new game's revert clears the pet and the card and refuses the old save's state; the pet is then put back. |
| `pump` | Which pump ran the work (DovahHub's, or MiniPets' own frame hook without DovahHub), and that every step ran on the game thread. |
| `cleanup` | Your companion and raise-a-pet are as they were, no pose is held, the test giant is gone. |
| `cleanup.page` | The card draws your own pet or companion again. |

Each reaction step checks what the handler offered. When the card is on screen, it also checks the card plays it; when the card is hidden (DovahHub or another menu is open, or Shift+V), the line says "not shown: the card is hidden", and that counts as a pass. Run it from the INI switch with no menu open to see the card play each one. "React to other mods" off shows as "not shown" for the boss and the milestone.

Pass: `DONE ... fail=0`. Afterwards your companion, your raised pet and its bars are as before, and no giant is anywhere near you.

## Suite theme (1.9.4)

The companion settings (Shift+B) wear the Dovah suite's theme; the MiniPets tab inside DovahHub follows DovahHub's own theme.

1. Press Shift+B. The settings are a dark panel with gold diamond corners, headings in spaced capitals, square gold switches with On or Off beside them, gold sliders with the number at the end, selects with a gold arrow, and outlined buttons. At the bottom: `Shift+B Open this menu` and `Esc Cancel` as keycaps, Reset to top-right on the right, then Cancel and Save settings.
2. Click a switch, drag a slider, pick from a select, press a hotkey box and a key: each works as before. Esc still cancels.
3. With Raise a pet on: the egg tiles show their names on one or two lines; once hatched, Food and Happiness are side by side with their numbers.
4. Set the language to Français, then 日本語: nothing runs past the panel's edge, and the Japanese text is drawn (no boxes).
5. Open DovahHub on the MiniPets tab in its Skyrim theme, then switch DovahHub to a colour (red, pink, green or blue): the tab's bars, buttons and the chosen companion take that colour. With a controller, the ring shows on each button and companion tile.

Pass: every control works as in 1.9.3, the settings look like the mockup, and the tab follows DovahHub's colour.

## Game thread (1.9.3)

Nothing to do but play; check `MiniPets.log` afterwards. Try it once with DovahHub 0.97.4-beta or later installed and once without DovahHub.

1. Near the top of the log, with DovahHub: `MiniPets: game-thread work goes to DovahHub 0.97.x's pump`. Without DovahHub: `MiniPets: game-thread pump: hooked the main loop's call to Main::Update (ID 36544 +0x160, ...)`, then `MiniPets: game-thread pump: first frame on thread <n>; ...`.
2. After the first load: `MiniPets: game thread <n> (the pump's), first update ran on <n>`, both numbers the same, and a real thread number (four or five digits, not 7152824).
3. Search the log for `not the game thread` and `game-thread pump not installed`. Pass: neither. Fail: send the lines; each names the place (for example `250 ms update` or `view Invoke`) and the two threads.

## Save to save (1.9.1)

Nothing about one playthrough should show up in another. Settings (companion, card, clock, language, hotkeys, Shift+V hidden, raise-a-pet on or off) are the player's and apply to every save.

1. Save A: raise a pet (for example a fox) and play until it has hatched. Make a save.
2. Save B: a character that never had a pet, or a new game. Load it straight from A, without quitting to the menu. With raise-a-pet on, B shows the egg picker, not A's fox. `MiniPets.log` may show `MiniPets: pet state from an earlier save ignored (session …)` once or twice around the load; that line is the fix doing its job.
3. Load A again. The fox is back with the bars it had when you saved.
4. Quit to the main menu from A and start a new game. After the intro, the new character has no pet.
5. In A, die (the sad pose), then load B. B's companion is not sad. In A, change the player's outfit with DovahHub's Wardrobe, load B and, after 30 seconds, change B's outfit: the curious look shows (the 10-minute gap was A's).

Pass: B and the new game never show A's pet, its bars or a pose from A. Fail: note which save showed what, and the `MiniPets` lines around the load.

## Chinese, Japanese and Korean text

MiniPets ships no font. The page uses Georgia, so Chinese, Japanese and Korean characters come from whatever font Prisma UI falls back to. If none covers them, they show as empty boxes.

1. Load a save. Press Shift+B, set Language to 简体中文 and press Save.
2. `MiniPets.log` has `MiniPets page: language zh-CN, catalogue loaded`.
3. With settings open, check the headings: the title reads 伙伴设置.
4. Close settings and walk, then draw a weapon. The card shows 正在赶路, then 准备战斗.
5. Turn on the clock in settings. The date reads like 末种月17日 周一: month and day as the Chinese release of the game writes them.
6. Turn on Raise a pet and look at the pet panel. An egg reads like Ember的蛋.
7. Repeat steps 1 to 6 with 日本語 (仲間の設定, 移動中, 戦闘準備完了, Emberの卵) and 한국어 (동료 설정, 이동 중, 전투 준비 완료, Ember의 알).

Pass: every character is drawn, in any font. Fail: boxes or blank gaps in place of characters. Note which language and which spot (settings, card, clock, pet panel). A failure means MiniPets needs its own subset font, like DovahHub's.

## No English left in a translated language

Run this in French and in Japanese; each check names what English would look like if something were missed. Names (Ember, Clack, Dovahmin) and key names (Shift+B) stay as they are in every language. Day names follow the game: the French, German, Italian, Spanish and Polish releases keep Morndas and the rest; Japanese and Chinese translate them.

1. Set Language to Français in the card's settings (Shift+B) and press Save. `MiniPets.log` has `MiniPets page: language fr, catalogue loaded`.
2. Settings panel: with Raise a pet on and an egg picked, the bars read Chaleur (egg), then Nourriture and Bonheur once hatched. No Warmth, Food or Happiness.
3. Card: walk with the fox (Ember), then draw a weapon. It reads "En avant ! / Ember trotte à vos côtés." then "Hop, à l’attaque ! / Ember bondit dans la mêlée.". Switch to the mudcrab (Clack): "Trotte, trotte !" and "Clac clac !". Two companions, two different lines.
4. Clock on: the date reads like `Morndas 17 Vifazur` (French month names). On the 1st of Heartfire it reads `Morndas 1 Atrefeu`, not `Morndas 1 Heartfire`. With the Plate style and Italian, a long date (`Middas, 28 di Stella del Mattino`) wraps onto two lines inside the plate.
5. Raising a hatched pet: feed it (Shift+N), then play (Shift+K). The card reads "Ember a bien mangé / Miam, …" and "Ember adore jouer ! / Le bonheur augmente.".
6. DovahHub, MiniPets tab: Votre compagnon, À propos, Compagnons, Nourrir and Jouer; the About facts (Éclos, Il y a … jours, Nourriture dans le sac, Touches). Click a companion: "… s’affichera sur votre ATH quand l’élevage sera désactivé."
7. DovahHub, Settings, MiniPets: Élever un compagnon, Afficher l’horloge, Taille de la carte, Forme de la carte, Masquer la carte, Langue. Change Language there to 日本語 and reopen Settings: the labels follow (仲間を育てる, 時計を表示, カードの大きさ). `MiniPets.log` has `MiniPets: DovahHub settings sent again in ja`.
8. Repeat steps 2 to 6 in 日本語: ぬくもり, 食べ物, 幸せ; "さあ行こう！" for the fox and "カサカサ！" for the mudcrab; the date like `収穫の月17日（月）`; the tab reads あなたの仲間, 情報, 仲間.

Pass: no English words on any of those screens apart from names and keys, and no button label broken over two lines (in French with an egg: "Nourrir (après l’éclosion)", "Câliner (Shift+K)" and "Recommencer" each on one line; a button that does not fit moves to the next row whole). Check German too: "Füttern (nach dem Schlüpfen)", "Kuscheln (Shift+K)", "Neu beginnen". Fail: note the language, the screen and the English words.

## DovahMenu entry

Needs DovahMenu 0.3.5-beta or later.

1. Open DovahMenu (Home) with its language set to Français. The MiniPets row reads "Compagnon en pixel art sur l’ATH qui fête votre XP et vos niveaux ; élevez un compagnon, nourrissez-le et jouez avec lui".
2. Switch DovahMenu to 日本語 without rescanning: the row changes to "XPとレベルアップを祝ってくれるドット絵のHUD仲間。仲間を育て、餌をあげて一緒に遊べます".

Pass: the description follows DovahMenu’s language. The name stays MiniPets.
