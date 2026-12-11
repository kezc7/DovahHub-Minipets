# Changelog

## 1.9.19-beta
- Works with DovahHub 0.99.36 and later, which have DovahDamage and DovahMenu built in: your pet reacts to boss kills and big hits from DovahHub's Damage feature, and MiniPets has its own row in DovahHub's list of mod menus, as it did with the separate mods. With a feature turned off in DovahHub, MiniPets simply goes without it
- Still works with the separate DovahDamage and DovahMenu mods, if you have them
- Upgrading from 1.9.18-beta: install over it in your mod manager; nothing else changes

## 1.9.18-beta
- Supported game versions: Special Edition or Anniversary Edition 1.6.1170, Special Edition 1.5.97, and Skyrim VR 1.4.15. On any other version (Steam's 1.7.104 among them), MiniPets stays off for the session and says why in MiniPets.log, instead of the game closing with an error box
- Upgrading from 1.9.17-beta: install over it in your mod manager; nothing else changes

## 1.9.17-beta
- Feed checks again, at the moment it would take food from your pack, that your pet is hatched, isn't full and belongs to the save you're playing. If not, nothing is taken. Eating food yourself no longer lets a second Feed through while the first is still on its way
- The self-test, if you load another save while it runs, leaves that save exactly as it loaded, and never removes anything there by the test giant's old ID
- When the card's page loads or reloads, its settings and your pet are sent from the game's own thread
- Upgrading from 1.9.16-beta: install over it in your mod manager; nothing else changes

## 1.9.16-beta
- Nothing changes in game. MiniPets.dll and MiniPets.pdb no longer hold the folder names of the PC that built them: the release is built through neutral paths, and a build whose DLL or PDB names a local folder is stopped before it is packed
- Upgrading from 1.9.15-beta: install over it in your mod manager; nothing else changes

## 1.9.15-beta
- Snap to corner, first in the settings' Position group: top right, top left, bottom right or bottom left in one pick. Dragging the card or moving a slider makes it Custom
- The four reaction settings that were only in DovahHub's Settings tab (react to other mods, time between reactions, shared moments, Chronicle lines) are in the Shift+B settings too, as a Reactions group. Both places keep the same settings
- Each companion has a favourite food (Ember loves sweets, Clack loves fish, Nibbles loves cheese, and so on). Feed takes the cheapest favourite in your pack first, and a favourite cheers the pet up three times as much: "Ember's favourite!" It never takes a quest item
- Your pet crouches low while you sneak, and moves more slowly
- A new Look group in the settings:
  - Dim while sneaking or talking (off by default): the card fades to about half while you sneak or talk to someone, never over a reaction;
  - Veteran laurels (on): a seasoned pet gets silver laurels beside its name, and an elder gold ones and a faint star;
  - Northern lights (on): faint aurora ribbons on clear nights in Solstheim, Windhelm and Solitude, and on about one clear night in five in the wilds
- Upgrading from 1.9.14-beta: install over it in your mod manager; your settings carry over, and the new ones start as above

## 1.9.14-beta
- A raised pet remembers a boss, a milestone or a first visit even when its reaction didn't show (a menu was open, or another reaction had just played)
- A reaction that arrives while a menu hides the card (a level-up, the fader) waits up to 5 seconds and plays once the card is back. An outfit change in DovahHub's Wardrobe tab still waits up to a minute
- When you pick a key in the settings, MiniPets says if another suite mod already uses it ("Shift+V is already used by DovahWheel."). The key is still yours to keep. Needs DovahMenu
- Language has a new choice, Follow DovahHub: MiniPets uses DovahHub's language and changes with it. Needs DovahHub 0.95.17-beta or later; without it, MiniPets is in English
- The X and Y position sliders move in steps of 20, so a controller crosses the screen quickly. The number boxes beside them still move by 1
- Upgrading from 1.9.13-beta: install over it in your mod manager; your settings carry over

## 1.9.13-beta
- Feeding from your pack never uses a quest item
- DovahHub's Settings tab shows MiniPets' rows in your language, with your hide key, from the start of a session. Until now they were in English, with Shift+V, until you changed one of the two
- A raised pet notices a place you reach through a loading screen or by fast travel once the screen has gone, and going into your house from another building counts. A place it didn't get to mention comes up again on your next visit, instead of waiting 10 minutes
- A raised pet gets its own reaction touches (a fox's tail, a chicken's flap) and, for a Dovahpink, its pink accents, when the companion setting names another
- Walking off or starting a fight no longer replaces the words of a reaction that is still playing, and changing the language words it again
- Changing your outfit in DovahHub's Wardrobe tab gets its reaction when you close DovahHub, and a change that got no reaction doesn't start the 10-minute wait
- After Shift+Tab to the Steam overlay or another window, plain V, B, N and K no longer act as Shift+V, Shift+B, Shift+N and Shift+K
- On a controller, Up and Down reach the second line of the raise-a-pet buttons when they wrap (in French or German), and moving off a hotkey that is waiting for a key puts the old key back
- Pressing Feed twice quickly uses one food item, not two
- With raise-a-pet on and no egg yet, the play key says "No egg yet", as the feed key does
- One hit that sets a damage record and kills a boss gets the boss's hop only. The record is kept, but the cheer no longer uses the minute's Chronicle line or a second share of the day's care
- Smaller fixes: a damaged co-save record is skipped instead of read, a save that fails to load no longer counts as a loaded game, and the self-test's report names every step it skipped
- Upgrading from 1.9.12-beta: install over it in your mod manager; nothing else changes

## 1.9.12-beta
- The settings page (Shift+B) works on a controller: the d-pad moves row by row through every control, A changes or opens it, and B backs out of a list or a key capture, then cancels the settings
- The companion, card shape, clock style and language choices use DovahHub's list instead of the browser's dropdowns, so a controller can open and pick from them. Without DovahHub's list, each one steps through its choices when pressed
- MiniPets.log names each setting you change, with its old and new value
- Upgrading from 1.9.11-beta: install over it in your mod manager; your settings carry over

## 1.9.11-beta
- MiniPets.dll's file version reads in numbers only, 1.9.11.0, as Windows and mod tools expect. The product version keeps the beta label. Nothing changes in game
- Upgrading from 1.9.10-beta: install over it in your mod manager; nothing else changes

## 1.9.10-beta
- Work with the game only ever runs on the game's own thread. If neither DovahHub's frame update nor MiniPets' own hook is running (an unusual load order or game version), that work now waits for the game's thread instead of going to SKSE's UI tasks, which can run on another one. With DovahHub, or with MiniPets' hook in place, nothing changes
- The download includes MiniPets.pdb beside MiniPets.dll, so a crash log can name MiniPets' functions
- The licence notes name the CommonLibSSE-NG version MiniPets is built with (7.5.4) and include its licence text unchanged
- Upgrading from 1.9.9-beta: install over it in your mod manager; nothing else changes

## 1.9.9-beta
- The companion no longer stands idle in the middle of a fight after it is drawn again: picking another companion, switching raise-a-pet on or off, a hatch or a new stage now keeps the fighting (or moving) pose. The self-test found it
- The self-test's pose line reads "in combat", "moving" or "standing still"
- Upgrading from 1.9.8-beta: install over it in your mod manager; nothing else changes

## 1.9.8-beta
- DovahMenu opens MiniPets' settings directly when you pick it, instead of pressing Shift+B for you. That was the cause of the settings sometimes not opening from DovahMenu, mostly with a controller. If a closing menu still covers the card for a moment, the settings open as soon as it has gone. With DovahMenu 0.5.0-beta or later; older versions keep pressing the key as before
- Shift+B, or whatever key you bound, works as before
- Upgrading from 1.9.7-beta: install over it in your mod manager; nothing else changes

## 1.9.7-beta
- A raised pet lives longer: after baby, young and adult it becomes seasoned (20 in-game days) and then an elder (60), and the card celebrates each time it grows. A pet you already have takes its stage quietly
- It remembers what it saw with you: the first dragon, the bosses you bring down, your DovahHub milestones, every tenth level, and the first time in each city, realm and at home. Now and then, at most once an in-game day, it brings one up. The MiniPets tab in DovahHub lists the newest five
- It reacts to places: a hop in a city, wonder in Sovngarde and the other realms, keeping close in a dungeon, a cheer at an inn, quiet in a temple, a wave when you come home. The first visit to a city or home is worded as one. Place names are the game's own
- All of it is kept per save, as the pet is. Eggs and companions you aren't raising are unchanged
- The self-test checks the new stage, a memory and a place reaction
- Upgrading from 1.9.6-beta: install over it in your mod manager; your pet keeps everything

## 1.9.6-beta
- The self-test's switch, `self_test=1` in MiniPets.ini, now sets itself back to 0 as its one run starts, so it no longer runs again after every restart
- Under the hood, the plugin's code is split from one large file into a small core and five parts (the card, the reactions, save and load, DovahHub and the API, the self-test), each keeping its own state. Nothing else changes in game
- Upgrading from 1.9.5-beta: install over it in your mod manager; nothing else changes

## 1.9.5-beta
- An in-game self-test for testers: `self_test=1` in MiniPets.ini (once, after the first load), `/minipets selftest` in Chronicle, or DovahHub 0.98.0's Settings > Diagnostics > Run self-test. It checks the card, every reaction through the handlers the game uses, the reaction lines in your language and the save-to-save rules, writes one line per step to MiniPets.log, and puts everything back. It changes the save it runs on: use one you can throw away. TESTING.md has the steps
- Nothing changes in a normal game: the self-test never runs unless started
- Upgrading from 1.9.4-beta: install over it in your mod manager; nothing else changes

## 1.9.4-beta
- The companion settings (Shift+B) wear the Dovah suite's look, as DovahHub and DovahMenu do: a dark panel with the gold corners, Barlow Condensed in spaced capitals, square switches, gold sliders and selects, outlined buttons and keycap prompts. The pet card and its art are unchanged, and every setting works as before
- Raising a pet, the settings show Warmth or Food and Happiness side by side with their numbers; Reset to top-right sits at the bottom with Cancel and Save
- The MiniPets tab in DovahHub follows DovahHub's theme: Skyrim, or the red, pink, green or blue variant
- Upgrading from 1.9.3-beta: install over it in your mod manager; nothing else changes

## 1.9.3-beta
- MiniPets' work with the game and the card now runs from the game's own frame update, the one place that is always the game's main thread. With DovahHub 0.97.4-beta or later it shares DovahHub's; without DovahHub, MiniPets hooks the frame update itself, so it works on its own as before
- 1.9.2's queue turned out to run on other threads in some load orders too, so it is no longer used
- The log names the game's thread correctly (1.9.2 printed a number that wasn't one)
- Upgrading from 1.9.2-beta: install over it in your mod manager; nothing else changes

## 1.9.2-beta
- Everything MiniPets does with the game and the card now runs on the game's own thread. In some load orders the way it queued that work could run it alongside the game instead, a crash risk
- The update that runs every quarter second, and the check when a menu opens or closes, are queued once at a time, so a busy moment can't pile them up and run a backlog in one go
- The log names the game thread once, and warns (once per place) if any of MiniPets' game work still finds itself elsewhere
- Upgrading from 1.9.1-beta: install over it in your mod manager; nothing else changes

## 1.9.1-beta
- Nothing about one save carries into another any more. While a save loaded, the card could still tick the last save's raised pet and hand it to the new one, so a character with no pet (or a new game) could end up with the previous character's pet. The card now forgets the pet as soon as a load starts, and the plugin keeps only a pet the card sends for the save being played
- A load also starts the reactions afresh: the outfit look's 10-minute gap, the Chronicle line's one-a-minute limit and any reaction still waiting no longer carry over from the last save, and the clock and scenery are sent again for the new one
- Upgrading from 1.9.0-beta: install over it in your mod manager; nothing else changes

## 1.9.0-beta
- Your companion reacts to what happens. Low health: it shrinks back and covers its eyes ("Careful!"). Sleeping: it curls up and sleeps on the card. Dying: it stays sad until you load
- With DovahDamage: a new biggest hit gets a cheer with the number, and killing a dragon, a giant or a dungeon boss gets a victory hop. The record is kept in your save
- With DovahHub 0.96.4-beta or later: it waves at a new follower or a horse, looks sad when someone is lost, sounds a fanfare for a milestone tier and gives a new outfit a curious look
- Every companion has the new poses (cheer, wave, sad, cower, sleep, curious, a victory hop, a fanfare), with a small pixel emote over its head; several add their own touch: the mudcrab clacks, the wisp and the flame atronach dim, glowing eyes go dark, the netch sinks, the dragons spread their wings
- New settings on DovahHub's Settings tab: React to other mods, Time between reactions (8 seconds), and two that are off by default: Shared moments count as care (three times a game day at most) and Your companion speaks in Chronicle (one line a minute at most)
- For other mods: MiniPets_API.h version 2 adds React, so any mod can make the companion react; version 1 keeps working
- Long captions (a long follower name, the longer languages) now fit the card instead of being cut off
- Upgrading from 1.8.x: install over it in your mod manager; nothing else changes

## 1.8.5-beta
- The clock's month follows the chosen language again: French read "Morndas 1 Heartfire" because the game spells the month Heartfire. The plugin now sends the month and day by number, so the date is right whatever language the game itself is in
- Month, day and creature names are taken from the game's own localised strings (French, German, Italian, Spanish, Polish, Japanese, Chinese). Several change, for example Vasard (French mudcrab), Zweigling (German spriggan), Ślizgacz (Polish skeever) and 薪木の月 with 月 for Morndas in Japanese
- Egg and pet buttons in the settings no longer squeeze their labels onto two lines in French and German; a button that does not fit moves to the next row. The same in the DovahHub tab. A long date wraps inside the clock plate instead of running past it
- French says ATH for the HUD, as the French game does
- Upgrading from 1.8.4-beta: install over it in your mod manager; nothing else changes

## 1.8.4-beta
- DovahMenu (0.3.5-beta or later) shows the MiniPets description in its own language
- Upgrading from 1.8.3-beta: install over it in your mod manager; nothing else changes

## 1.8.3-beta
- Every language other than English is translated in full: each companion's own moving and fighting lines, Skyrim's month names, every species, and the feeding, playing and hatching celebrations. These are machine translations, using the game's own terms where known; corrections welcome
- The MiniPets tab in DovahHub follows MiniPets' Language setting: headings, bars, buttons, the About facts, the companion picker and every result line
- MiniPets' options on DovahHub's Settings tab, and the warning about a leftover DragonbornXP.dll, are in the chosen language too
- The card's Warmth label and the settings panel's Warmth, Food and Happiness labels were always English; they follow the language now
- Fixes in the existing translations: the hotkey hint in French, Italian and Spanish said "click a key" where it means "click a key box"; German "Der Drachenblut" is "Das Drachenblut"; Japanese and Korean left "Space" in English; Italian dates used the Spanish "de"
- Upgrading from 1.8.2-beta: install over it in your mod manager; nothing else changes

## 1.8.2-beta
- English reads as it did in 1.8.0 again: each companion's own moving and fighting lines, "Smithing grows stronger.", "Level 3!", the egg's level-up line, "Feed (after hatching)" and "Click again to start over". Other languages use a shared line for moving and fighting until the companions' own lines are translated
- The rest of the card is translated too: growth stages, mood hints, egg hints, the hungry, lonely, full, tired and no-food notices, and the hotkey names in the settings hint
- The settings heading reads MINIPETS instead of the old name
- Upgrading from 1.8.1-beta: install over it in your mod manager; nothing else changes

## 1.8.1-beta
- A Language setting with ten languages. Translations other than English are machine translations, and the setting says so; corrections welcome
- The egg is named in the chosen language ("Ei von Ember" rather than "Ember's egg")
- If `i18n.js` is missing from the view folder the card stays in English instead of stopping; `MiniPets.log` says which language and catalogue the page used
- Upgrading from 1.8.0-beta: install over it in your mod manager; nothing else changes

## 1.8.0-beta
- Upgrading from 1.7.3: install this zip over the old one in your mod manager and let it replace the files, then start the game. Your pet, settings and hotkeys are kept. A clean install needs nothing extra. Do not keep 1.7.3 enabled next to it
- The files are named after the mod: `MiniPets.dll`, `MiniPets.log`, `MiniPets.ini` and `PrismaUI/views/MiniPets`. Mod managers replace them on upgrade; hand-copied installs should delete `SKSE/Plugins/DragonbornXP.dll` and `PrismaUI/views/DragonbornXP` first (the game shows a reminder if the old DLL is still loaded)
- Pets carry over: the save record is unchanged, and `DragonbornXP.ini` is copied to `MiniPets.ini` on the first load
- `dovahmenu.json` ships with the view, so DovahMenu lists the mod as MiniPets with its Shift+B key

## 1.7.3
- A MiniPets tab in DovahHub (0.92.1 or later, under Integrations): your companion or the pet you're raising, its bars, Feed and Play, the companion picker, and MiniPets' options on DovahHub's Settings tab. Nothing changes without DovahHub
- An API for other SKSE plugins (`MiniPets_API.h`): state, feed, play, companion, card and clock settings, and events
- Card size goes up to 200%
- In the DovahHub tab the pet and the companion thumbnails idle like the HUD card, the companion grid stays in colour while raising a pet (behind a "Change HUD companion" button, with a line saying who sits on the HUD when raise-a-pet is off), and the bars show their numbers

## 1.6.1
- Feed and play hotkeys are ignored while the pet is hidden, so food doesn't vanish off screen
- Cuddling an egg has the same cooldown as playing, so it can't be hatched by mashing the key
- Fixed a key box staying in "press a key" mode if a game menu closed the settings while rebinding
- Feeding with no egg picked says so instead of "Eggs don't eat"
- The play hotkey row stops saying "Cuddle your egg" after Start over
- Hotkey clashes are spotted whatever the capitalisation, and the SKSE log warns if two actions share a key
- The log names the mod menu that hid the pet

## 1.6.0
- Hotkey to hide or show the pet (Shift+V, rebindable). It stays hidden until you press it again, and still shows while the settings menu is open

## 1.5.2
- Hides while other mods' menus are open, like SKSE Menu Framework and Swiftly Order Squad

## 1.5.1
- The play hotkey says "Cuddle your egg" in settings while your pet is an egg, so it's clear which key cuddles

## 1.5.0
- Card shape setting: square, or wide to see more of the scenery (`card_shape` in the INI)

## 1.4.1
- Fixed rebinding hotkeys in game (Shift+key combinations weren't picked up)
- The Feed button says "after hatching" while your pet is still an egg, instead of just being greyed out
- Fixed the clock setting description (the clock is above the card now)

## 1.4.0
- Your pet's food and happiness bars (or the egg's warmth) now sit under the card, and turn red when low
- The clock moved above the card
- Positioning keeps the clock and bars on screen

## 1.3.0
- Hotkeys to feed (Shift+N) and play with (Shift+K) your pet without opening the menu, both rebindable in settings
- Settings won't let two actions share the same key

## 1.2.0
- Raise a pet (optional, Settings > Pet): pick an egg, keep it warm with XP until it hatches, then watch it grow from baby to adult
- Feed it by eating food yourself, or with the Feed button (uses the cheapest food in your pack)
- Play with it to keep it happy. A neglected pet gets hungry or sad but never dies
- Your pet is saved with each character

## 1.1.0
- Size setting (50-150%) with a slider and a box to type the value, saved as `scale` in the INI
- Fixed dragon fire (and other effects) spilling outside the frame

## 1.0.0
- First public release
- Licence notices for the bundled libraries are included with the download

## 0.10.0
- New backdrops: Whiterun, Windhelm, Solitude, Riften, Markarth, Blackreach, Apocrypha, Soul Cairn, Sovngarde, caves, homes, inns, mines, temples, vampire lairs and Falmer hives
- Home and inn windows show the time of day and weather outside
- Ambient particles per place (drips, spores, leaves, pages, souls...)
- Place picker in the animation lab, `?preview=places`

## 0.9.0
- Location backdrops: Solstheim (with Red Mountain), Dwemer ruins and Nordic tombs
- No sky or weather indoors

## 0.8.0
- Parallax scrolling while you travel

## 0.7.0
- Sun and moons move with the in-game clock
- Pixel landscape behind the pet, changes every in-game day
- Sunset sun is redder so it doesn't look like fire breath
- `?preview=timelapse`

## 0.6.0
- Low sun at dawn and sunset

## 0.5.0
- Sun on clear days

## 0.4.0
- Masser and Secunda at night

## 0.3.0
- Optional clock under the card (plate or ribbon style)
- Settings menu scrolls on small screens

## 0.2.2
- Fixed the pet showing on the launch splash/loading screens
- Show/hide is logged to the SKSE log

## 0.2.1
- Clack is grey now, like an actual mudcrab

## 0.2.0
- Pixel art for all 20 companions with proper animations
- Skyrim-style frame and caption
- Drag the card to move it, sliders update live
- Rain, snow and storm effects
- F6/F7 test keys are off unless `debug_preview_keys=1`
- Release zip renamed to `dovhub-minipets<version>.zip`
- Settings menu is centred
- Draws under other Prisma UI menus and hides while they're open
- Fixed: showing on the title screen, hotkey opening over game menus, sliders only moving one axis, pet getting stuck after toasts, dragon soul counts, unescaped strings

## 0.1.0
- First version
