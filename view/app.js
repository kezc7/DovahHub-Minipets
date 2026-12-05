(function () {
  const root = document.querySelector('#dragonborn-xp');
  const shell = document.querySelector('.toast-shell');
  const spriteHost = document.querySelector('#pet-sprite');
  const title = document.querySelector('#title');
  const detail = document.querySelector('#detail');
  const bar = document.querySelector('.xp-bar span');
  const settingsMenu = document.querySelector('#settings-menu');
  const positionXRange = document.querySelector('#position-x');
  const positionXValue = document.querySelector('#position-x-value');
  const positionYRange = document.querySelector('#position-y');
  const positionYValue = document.querySelector('#position-y-value');
  const sizeRange = document.querySelector('#size-range');
  const sizeValue = document.querySelector('#size-value');
  const cardScaler = document.querySelector('.card-scale');
  const settingsHotkeyButton = document.querySelector('#settings-hotkey');
  const hotkeyHint = document.querySelector('#hotkey-hint');
  // DMP-21: the four choices in the settings (and the animation lab's) are buttons that open DovahHub's list, made by
  // setupChoices() once the page has its language
  let petChoice = null;
  let shapeChoice = null;
  let clockStyleChoice = null;
  // DMP-39: Snap to corner (top right is the card's default place)
  let cornerChoice = null;
  let languageChoice = null;
  const petSelectRow = document.querySelector('#pet-select-row');
  const raisePetInput = document.querySelector('#raise-pet');
  const petLifePanel = document.querySelector('#pet-life');
  const petLifeName = document.querySelector('#pet-life-name');
  const petLifeEggs = document.querySelector('#pet-life-eggs');
  const petLifeNeeds = document.querySelector('#pet-life-needs');
  const petLifeHint = document.querySelector('#pet-life-hint');
  const petBubble = document.querySelector('.pet-bubble');
  const petEmote = document.querySelector('.pet-emote');
  const petLifeRules = window.PetLife;
  const clockEnabledInput = document.querySelector('#clock-enabled');
  const clockTime = document.querySelector('#clock-time');
  const clockDate = document.querySelector('#clock-date');
  const petClock = window.PetClock;
  // i18n.js can be missing (a hand-copied install that kept an older view folder); the card then
  // stays in English instead of stopping on the first missing call
  const petI18n = window.PetI18n || englishOnlyI18n();
  const petSky = window.PetSky;
  const petRegions = window.PetRegions;
  // room the clock needs above the card and the pet bars need below it, for clamping
  const CLOCK_HEIGHT = { plate: 84, ribbon: 46 };
  const NEEDS_HEIGHT = 66;
  const animationStates = window.PetAnimationState;
  // reactions.js can be missing in a hand-copied install that kept an older view folder: no reactions then
  const petReactions = window.PetReactions || null;
  const petSprites = window.PetSprites;
  // square card, or a wider one that shows more scenery
  const CARD_SHAPES = { square: [256, 256], wide: [384, 224] };
  let cardShape = 'square';
  const cardWidth = () => CARD_SHAPES[cardShape][0];
  const cardHeight = () => CARD_SHAPES[cardShape][1];

  const petNames = petSprites.names;
  const petSpecies = petSprites.species;
  // idle = one-shot idle classes from styles.css, {name} becomes the pet name
  const profiles = {
    dovahmin: { idle: ['look', 'flap'], idleDelay: 3400, idleDuration: 1000 },
    dovahpink: { idle: ['look', 'flap'], idleDelay: 3200, idleDuration: 1000 },
    mudcrab: { idle: ['snap', 'hop'], idleDelay: 2600, idleDuration: 760 },
    skeever: { idle: ['look', 'hop'], idleDelay: 2200, idleDuration: 900 },
    fox: { idle: ['wag', 'look'], idleDelay: 3000, idleDuration: 920 },
    sabrecat: { idle: ['stretch', 'wag'], idleDelay: 3700, idleDuration: 1000 },
    'frostbite-spider': { idle: ['hop', 'look'], idleDelay: 2800, idleDuration: 900 },
    horker: { idle: ['look', 'stretch'], idleDelay: 4200, idleDuration: 1000 },
    troll: { idle: ['stretch', 'look'], idleDelay: 4300, idleDuration: 1000 },
    'flame-atronach': { idle: ['flare', 'look'], idleDelay: 1800, idleDuration: 800 },
    'frost-atronach': { idle: ['stretch', 'look'], idleDelay: 3900, idleDuration: 1000 },
    spriggan: { idle: ['sway', 'look'], idleDelay: 3200, idleDuration: 1200 },
    'dwarven-spider': { idle: ['look', 'hop'], idleDelay: 2300, idleDuration: 900 },
    chaurus: { idle: ['look', 'sway'], idleDelay: 2500, idleDuration: 1200 },
    netch: { idle: ['flare', 'sway'], idleDelay: 3000, idleDuration: 800 },
    mammoth: { idle: ['look', 'ear'], idleDelay: 4700, idleDuration: 1000 },
    'dragon-priest': { idle: ['look', 'flare'], idleDelay: 3800, idleDuration: 900 },
    wisp: { idle: ['flare', 'hop'], idleDelay: 1700, idleDuration: 800 },
    'death-hound': { idle: ['look', 'wag'], idleDelay: 2800, idleDuration: 920 },
    chicken: { idle: ['peck', 'hop'], idleDelay: 2100, idleDuration: 720 }
  };

  const previewMode = new URLSearchParams(window.location.search).get('preview');
  const animationLabActive = previewMode === 'lab';
  // hidden in-game until the plugin calls setActive (no plugin in browser previews)
  const browserPreview = Boolean(previewMode) || /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname);
  let overlayActive = browserPreview;
  let pet = 'dovahmin';
  let archetype = 'flyer';
  let timeOfDay = 'day';
  let weather = 'clear';
  let language = 'en';
  // DMP-37: what the player chose ('hub' follows DovahHub), and DovahHub's language ('' without DovahHub 0.95.17+)
  let languageSetting = 'en';
  let hubLanguage = '';
  // set by the plugin, see regions.js
  let region = 'skyrim';

  function regionInfo() {
    return (petRegions && petRegions.info[region]) || { sky: 'open', lit: true };
  }
  let positionX = null;
  let positionY = null;
  let settingsHotkey = 'Shift+B';
  // card size in percent
  let cardScale = 100;
  // raise-a-pet: on/off is a setting, the pet itself lives in the save
  let raisePet = false;
  let feedHotkey = 'Shift+N';
  let playHotkey = 'Shift+K';
  let hideHotkey = 'Shift+V';
  // toggled with the hide hotkey, settings still show the card
  let petHidden = false;
  let petLife = null;
  // SAVE-LEAK: which load the pet belongs to (src/main.cpp g_petSession); sent back with every save
  let petSession = 0;
  let gameHours = null;
  let lastClockData = null;
  let shownPetKey = '';
  let resetArmed = false;
  const eggProfile = { idle: ['hop'], idleDelay: 4200, idleDuration: 700 };
  let showClock = false;
  // the reaction showing now (view/reactions.js), and whether big moments count as care (a setting)
  let reaction = null;
  let careMoments = false;
  // in-game hour (fractional) and the per-day scenery seed
  let skyHours = 12.5;
  let scenerySeed = 1;
  let sceneryKey = '';
  const skyBodies = {};
  let skyBox = null;
  let sceneryBox = null;
  const SCENERY_LAYERS = ['landmark', 'far', 'near', 'horizon', 'ground'];
  let volcanoPlume = null;
  const sceneryCanvases = {};
  let clockStyle = 'plate';
  let settingsSnapshot = null;
  let settingsOpen = false;
  let capturingHotkey = false;
  let settingsWriteTimer = 0;
  let idleVariationTimer = 0;
  let idleVariant = null;
  let idleVariationIndex = 0;
  let labTimer = 0;
  let labSpeed = 1;
  let drag = null;
  let current = { state: 'idle', base: 'idle', oneShot: null, payload: null, restarted: false };
  let captionFull = false;
  let captionTimer = 0;
  let announcedBase = 'idle';
  const CAPTION_HOLD_MS = 3500;

  const controller = animationStates.createController({ onChange: render });
  const reactionPlayer = petReactions ? petReactions.createPlayer({ onChange: applyReaction }) : null;

  // the species on the card: the picked companion, or the one being raised
  function shownSpecies() {
    return raisePet ? (petLife ? petLife.species : null) : pet;
  }

  function isEgg() {
    return raisePet && (!petLife || petLife.stage === 'egg');
  }

  function englishOnlyI18n() {
    const english = {
      actionFeed: "feeding",
      actionHide: "hiding the pet",
      actionPlay: "playing",
      actionSettings: "opening this menu",
      ateDetail: "Mmm, {food}!",
      ateWellTitle: "{name} ate well",
      ateWithYouTitle: "{name} ate with you",
      favouriteTitle: "{name}'s favourite!",
      celebrating: "Celebrating!",
      celebratingDetail: "{name} is delighted.",
      chooseEgg: "Choose an egg",
      chooseEggHint: "Pick the companion you want to raise.",
      combatDetail: "{name} joins the fight.",
      combatTitle: "Ready for battle",
      cuddle: "Cuddle",
      cuddleDetail: "It feels a little warmer.",
      cuddleEgg: "Cuddle your egg",
      cuddleTitle: "You cuddle the egg",
      dragonSoulMany: "+{amount} souls.",
      dragonSoulOne: "+1 soul.",
      dragonSoulTitle: "Dragon soul absorbed",
      dragonbornMighty: "The Dragonborn grows mighty.",
      eggCosyDetail: "Give it a little while.",
      eggCosyTitle: "The egg is cosy",
      eggGlows: "The egg glows with warmth!",
      eggHint: "XP, level-ups and time keep the egg warm.",
      eggName: "{name}'s egg",
      eggNoFoodDetail: "Keep it warm with XP instead.",
      eggNoFoodTitle: "Eggs don’t eat",
      eggPickedDetail: "Earn XP to help it hatch.",
      eggWarm: "The egg feels warmer.",
      feed: "Feed",
      feedAfterHatching: "Feed (after hatching)",
      food: "Food",
      fullDetail: "Try again later.",
      fullTitle: "{name} is full",
      growDetail: "Now {stage}.",
      growTitle: "{name} is growing up!",
      hatchedDetail: "Feed ({feed}) and play ({play}) with them.",
      hatchedTitle: "{name} hatched!",
      hintContent: "{name} is doing fine.",
      hintHappy: "{name} is very happy!",
      hintHungry: "{name} is hungry.",
      hintMiserable: "{name} needs food and attention.",
      hintSad: "{name} feels lonely.",
      hotkeyAllowed: "Press a letter, number, Enter, Space, Tab, or F1–F12 with optional Shift.",
      hotkeyAlreadyUsed: "{key} is already used for {action}.",
      hotkeyUsedByMod: "{key} is already used by {mod}.",
      languageFollowHub: "Follow DovahHub",
      levelDetail: "A mighty little celebration.",
      levelNumber: "Level {level}!",
      levelTitle: "Level up!",
      memoryBoss: "{subject}, brought down",
      memoryDragon: "Our first dragon",
      memoryHome: "The first time home",
      memoryLevel: "Reaching level {level}",
      memoryMilestone: "The day you became {subject}",
      memoryPlace: "Our first day in {place}",
      movingDetail: "{name} is travelling with you.",
      movingTitle: "On the move",
      noEggDetail: "Pick one in settings.",
      noEggTitle: "No egg yet",
      noFoodDetail: "Pick up something to eat first.",
      noFoodTitle: "No food in your pack",
      noticeHungryDetail: "Eat something, or press {key}.",
      noticeHungryTitle: "{name} is hungry",
      noticeLonelyDetail: "Press {key} to play.",
      noticeLonelyTitle: "{name} feels lonely",
      noticeMiserableDetail: "They need food and some attention.",
      noticeMiserableTitle: "{name} is miserable",
      petStage: "{name}, {stage}",
      play: "Play",
      playPet: "Play with your pet",
      playedDetail: "Happiness is up.",
      playedTitle: "{name} loves playing!",
      pressKey: "Press a key",
      resultSnack: "a snack",
      saveHotkeyHint: "Press Save settings to keep this key.",
      skillGrows: "{skill} grows stronger.",
      skillUnknown: "Skill",
      skyrim: "Skyrim",
      stageAdult: "all grown up",
      stageBaby: "baby",
      stageElder: "an elder",
      stageSeasoned: "seasoned",
      stageYoung: "young",
      startOver: "Start over",
      startOverConfirm: "Click again to start over",
      tiredDetail: "Let them rest for a bit.",
      tiredTitle: "{name} is tired",
      // DMP-33: the switch words and the choice labels, as i18n.js has them
      toggleOn: "On",
      toggleOff: "Off",
      square: "Square",
      wide: "Wide",
      plate: "Plate",
      ribbon: "Ribbon",
      warmth: "Warmth",
      xpDetail: "{name} is celebrating.",
      xpTitle: "XP gained"
    };
    const fill = (template, vars = {}) => String(template).replace(/\{([a-zA-Z0-9_]+)\}/g, (match, name) => vars[name] === undefined ? match : vars[name]);
    return {
      current: 'en',
      setLanguage: () => 'en',
      // index.html is written in English already
      apply() {},
      t: (key, vars) => fill(english[key] === undefined ? key : english[key], vars),
      // the companions' own lines live in i18n.js; without it every companion uses the shared line
      caption: () => null,
      petName: id => (petSprites.names || {})[id] || id,
      species: id => (petSprites.species || {})[id] || ''
    };
  }

  function petName() {
    if (raisePet && !petLife) return t('noEggTitle');
    const name = petI18n.petName(shownSpecies()) || 'Dovahmin';
    return isEgg() ? t('eggName', { name }) : name;
  }

  function t(key, vars) {
    return petI18n.t(key, vars);
  }

  function localizedSpecies(id) {
    return petI18n.species(id) || petSpecies[id] || '';
  }

  function profile() {
    return isEgg() ? eggProfile : profiles[shownSpecies()] || profiles.dovahmin;
  }

  function petMood() {
    return raisePet && petLife ? petLifeRules.mood(petLife) : null;
  }

  function fillName(text) {
    return text.replace('{name}', petName());
  }

  // --- Position -----------------------------------------------------------

  function hasCustomPosition() {
    return Number.isFinite(positionX) && Number.isFinite(positionY) && positionX >= 0 && positionY >= 0;
  }

  function minY() {
    return Math.round((showClock ? CLOCK_HEIGHT[clockStyle] : 0) * scaleFactor());
  }

  function maxPosition() {
    const below = raisePet && petLife ? NEEDS_HEIGHT : 0;
    return {
      x: Math.max(0, Math.round(window.innerWidth - cardWidth() * scaleFactor())),
      y: Math.max(minY(), Math.round(window.innerHeight - (cardHeight() + below) * scaleFactor()))
    };
  }

  function clamp(value, max, min = 0) {
    return Math.min(max, Math.max(min, Math.round(Number(value) || 0)));
  }

  function shownPosition() {
    if (hasCustomPosition()) {
      const max = maxPosition();
      return { x: clamp(positionX, max.x), y: clamp(positionY, max.y, minY()) };
    }
    const bounds = shell.getBoundingClientRect();
    return { x: Math.round(bounds.left), y: Math.round(bounds.top) };
  }

  function scaleFactor() {
    return cardScale / 100;
  }

  function clampScale(value) {
    return Math.min(200, Math.max(50, Math.round(Number(value) || 100)));
  }

  // Prisma ignores `inset`, so set each side
  function applyPosition() {
    cardScaler.style.transform = cardScale === 100 ? '' : `scale(${scaleFactor()})`;
    const style = root.style;
    if (hasCustomPosition()) {
      const shown = shownPosition();
      style.left = `${shown.x}px`;
      style.top = `${shown.y}px`;
      style.right = 'auto';
      style.bottom = 'auto';
      style.padding = '0';
      style.width = `${cardWidth()}px`;
      style.height = `${cardHeight()}px`;
      style.display = 'block';
    } else {
      ['left', 'top', 'right', 'bottom', 'padding', 'width', 'height', 'display'].forEach(property => { style[property] = ''; });
    }
  }

  function syncPositionFields() {
    const max = maxPosition();
    const shown = shownPosition();
    positionXRange.max = positionXValue.max = String(max.x);
    positionYRange.max = positionYValue.max = String(max.y);
    positionXRange.value = positionXValue.value = String(shown.x);
    positionYRange.value = positionYValue.value = String(shown.y);
    sizeRange.value = sizeValue.value = String(cardScale);
    if (shapeChoice) shapeChoice.setChoice(cardShape);
    if (cornerChoice) cornerChoice.setChoice(cornerOf());
    syncSliders();
  }

  // the suite theme's slider fills to --dv-value (a percentage of the range)
  function syncSliders() {
    document.querySelectorAll('#settings-menu .dv-slider').forEach(slider => {
      const min = Number(slider.min) || 0;
      const max = Number(slider.max) || 100;
      const share = max > min ? ((Number(slider.value) - min) / (max - min)) * 100 : 0;
      slider.style.setProperty('--dv-value', `${Math.max(0, Math.min(100, share))}%`);
    });
  }

  // the suite theme's square switch shows the checkbox inside it: on, off, and the word for it
  function syncToggles() {
    document.querySelectorAll('#settings-menu .dv-toggle').forEach(toggle => {
      const input = toggle.querySelector('input');
      const word = toggle.querySelector('.toggle-state');
      if (!input) return;
      toggle.classList.toggle('is-on', input.checked);
      if (word) {
        word.dataset.i18n = input.checked ? 'toggleOn' : 'toggleOff';
        word.textContent = t(word.dataset.i18n);
      }
    });
  }

  function setPosition(x, y) {
    const max = maxPosition();
    positionX = clamp(x, max.x);
    positionY = clamp(y, max.y, minY());
    applySceneClasses();
    syncPositionFields();
    queueNativeSettingsChanged();
  }

  // keep the other axis where it is (it might still be the default spot)
  function setAxis(axis, rawValue) {
    const shown = shownPosition();
    if (axis === 'x') setPosition(rawValue, shown.y);
    else setPosition(shown.x, rawValue);
  }

  // DMP-39: which corner the card is in now ('custom' anywhere else); a corner picked moves it there
  const CORNER_CHOICES = [['tr', 'cornerTopRight'], ['tl', 'cornerTopLeft'], ['br', 'cornerBottomRight'], ['bl', 'cornerBottomLeft'], ['custom', 'cornerCustom']]
    .map(([value, key]) => ({ value, key }));
  function cornerOf() {
    if (!hasCustomPosition()) return 'tr';
    const max = maxPosition();
    const shown = shownPosition();
    const near = (a, b) => Math.abs(a - b) <= 2;
    const left = near(shown.x, 0), right = near(shown.x, max.x), top = near(shown.y, minY()), bottom = near(shown.y, max.y);
    if (top && right) return 'tr';
    if (top && left) return 'tl';
    if (bottom && right) return 'br';
    if (bottom && left) return 'bl';
    return 'custom';
  }
  function chooseCorner(value) {
    const max = maxPosition();
    if (value === 'tr') resetPosition();
    else if (value === 'tl') setPosition(0, minY());
    else if (value === 'br') setPosition(max.x, max.y);
    else if (value === 'bl') setPosition(0, max.y);
    else if (cornerChoice) cornerChoice.setChoice(cornerOf());  // Custom: drag the card, or use the sliders
  }

  function resetPosition() {
    positionX = null;
    positionY = null;
    applySceneClasses();
    syncPositionFields();
    queueNativeSettingsChanged();
  }

  // --- Rendering ----------------------------------------------------------

  function sceneClassName(includeTransient) {
    const flying = current.state === 'moving' && archetype === 'flyer';
    const toast = current.payload && current.payload.kind;
    return [
      'persistent',
      overlayActive ? '' : 'inactive',
      petHidden && !settingsOpen ? 'user-hidden' : '',
      animationLabActive ? 'animation-lab' : '',
      document.hidden ? 'animation-paused' : '',
      hasCustomPosition() ? 'custom-position' : '',
      // DMP-26: the species drawn, so a raised pet gets its own colours and reaction touches; none for an egg
      !isEgg() && shownSpecies() ? `pet-${shownSpecies()}` : '',
      `archetype-${archetype}`,
      includeTransient ? `state-${current.state}` : '',
      includeTransient && flying ? 'state-flying' : '',
      // keep scrolling through toasts
      current.base === 'moving' ? 'travelling' : '',
      `time-${timeOfDay}`,
      `weather-${weather}`,
      `region-${region}`,
      `shape-${cardShape}`,
      regionInfo().sky === 'hidden' ? 'sky-hidden' : '',
      regionInfo().light ? `light-${regionInfo().light}` : '',
      showClock ? `clock-on clock-${clockStyle}` : '',
      includeTransient && toast ? `show ${toast}` : '',
      includeTransient && idleVariant ? `idle-${idleVariant}` : '',
      captionFull ? 'caption-full' : 'caption-name',
      isEgg() ? `is-egg egg-warm-${petLife ? Math.min(3, Math.floor(petLifeRules.eggProgress(petLife) * 4)) : 0}` : '',
      petMood() && petMood() !== 'egg' ? `mood-${petMood()}` : '',
      raisePet && petLife ? 'raising' : '',
      reaction ? `reacting react-${reaction.mood}` : '',
      // DMP-42
      sneaking ? 'sneaking' : '',
      // DMP-43
      veteranClass(),
      extras.dimStealth && (sneaking || talking) ? 'dimmed' : ''
    ].filter(Boolean).join(' ');
  }

  function applySceneClasses(restart = false) {
    const next = sceneClassName(true);
    if (restart) {
      // drop state classes for a frame so a repeated toast animates again
      root.className = sceneClassName(false);
      void root.offsetWidth;
    }
    if (root.className !== next) root.className = next;
    applyPosition();
  }

  // a long line (a follower's name, a long language) drops the side rules and steps down a size,
  // then a second; a detail that still doesn't fit wraps onto two lines
  function fitCaption() {
    const copy = title.parentElement;
    copy.classList.remove('fit-1', 'fit-2', 'fit-wrap');
    const tooWide = element => element.scrollWidth > element.clientWidth + 1;
    if (!tooWide(title) && !tooWide(detail)) return;
    copy.classList.add('fit-1');
    if (tooWide(title) || tooWide(detail)) {
      copy.classList.remove('fit-1');
      copy.classList.add('fit-2');
    }
    if (tooWide(detail)) copy.classList.add('fit-wrap');
  }

  // full caption for events, otherwise just the name
  function showCaption(copy, holdMs) {
    window.clearTimeout(captionTimer);
    captionTimer = holdMs ? window.setTimeout(collapseCaption, holdMs) : 0;
    captionFull = true;
    title.textContent = copy[0];
    detail.textContent = copy[1];
    bar.style.width = `${copy[2]}%`;
    fitCaption();
  }

  function collapseCaption() {
    window.clearTimeout(captionTimer);
    captionTimer = 0;
    if (reaction) {
      showReactionCaption(0);
      applySceneClasses();
      return;
    }
    captionFull = false;
    title.textContent = petName();
    detail.textContent = '';
    title.parentElement.classList.remove('fit-1', 'fit-2', 'fit-wrap');
    applySceneClasses();
  }

  function updateCopy() {
    const { payload, state } = current;
    if (payload) {
      showCaption([payload.title, payload.detail, payload.fill], 0);
    } else if (state === 'celebrating') {
      showCaption([t('celebrating'), t('celebratingDetail', { name: petName() }), 76], 0);
    } else if ((state === 'moving' || state === 'combat') && state !== announcedBase) {
      // only announce a state change once
      announcedBase = state;
      // DMP-27: a reaction playing keeps its words; the change is noted, so its line doesn't come late
      if (reaction) return showReactionCaption(0);
      // the companion's own line where the language has one, else the shared line
      const own = petI18n.caption(isEgg() ? 'egg' : shownSpecies(), state);
      const fill = state === 'combat' ? 92 : 42;
      const copy = own
        ? [fillName(own[0]), fillName(own[1]), fill]
        : state === 'combat'
          ? [t('combatTitle'), t('combatDetail', { name: petName() }), fill]
          : [t('movingTitle'), t('movingDetail', { name: petName() }), fill];
      showCaption(copy, CAPTION_HOLD_MS);
    } else if (state === 'idle' || state === 'landing') {
      announcedBase = 'idle';
      collapseCaption();
    } else if (reaction) {
      // DMP-27: worded again, in a language just picked
      showReactionCaption(0);
    } else if (!captionTimer) {
      collapseCaption();
    }
  }

  function render(snapshot) {
    current = snapshot;
    stopIdleVariation();
    updateCopy();
    applySceneClasses(snapshot.restarted);
    if (snapshot.state === 'idle') scheduleIdleVariation();
    applyLabSpeed();
  }

  function renderSprite() {
    if (isEgg()) {
      petSprites.renderEgg(spriteHost, petLife ? petLife.species : null);
      archetype = 'light';
      spriteGrowth = 0;
    } else {
      archetype = petSprites.render(spriteHost, shownSpecies()).archetype;
      const stage = raisePet && petLife ? petLifeRules.growth(petLife, gameHours ?? petLife.hatchedAt) : 'adult';
      spriteGrowth = petLifeRules.GROWTH_SCALE[stage] || 1;
    }
    applySpriteTransform();
    shownPetKey = petVisualKey();
  }

  // DMP-42: the player sneaking (a crouch: lower and a little wider, from the feet) and talking, from the plugin's
  // companion state. The crouch goes in the sprite's own transform, with its growth: the page's renderer may lack
  // the separate scale property. An egg doesn't crouch.
  let spriteGrowth = 1;
  let sneaking = false;
  let talking = false;
  const CROUCH = { x: 1.06, y: 0.78 };
  function applySpriteTransform() {
    spriteHost.style.transformOrigin = '50% 100%';
    if (!spriteGrowth) spriteHost.style.transform = '';
    else if (sneaking) spriteHost.style.transform = `scale(${(spriteGrowth * CROUCH.x).toFixed(3)}, ${(spriteGrowth * CROUCH.y).toFixed(3)})`;
    else spriteHost.style.transform = spriteGrowth === 1 ? '' : `scale(${spriteGrowth})`;
  }
  // the dim, with the setting on: the whole card at 55% while sneaking or talking, never over a reaction (styles.css)
  function onExtraChanged(key) {
    if (key === 'dimStealth' || key === 'laurels') applySceneClasses();
    if (key === 'aurora') renderAurora();
  }

  // DMP-43: a seasoned or elder pet's laurels beside its name (and an elder's star), with the setting on
  function veteranClass() {
    if (!extras.laurels || !raisePet || !petLife || isEgg()) return '';
    const stage = petLifeRules.growth(petLife, gameHours ?? petLife.hatchedAt);
    return stage === 'seasoned' || stage === 'elder' ? `veteran-${stage}` : '';
  }
  // the laurels are the plate's own dashes' backgrounds: each half drawn once, as an image the stylesheet can use
  function setLaurelImages() {
    [['silver', 'laurelSilver'], ['gold', 'laurelGold']].forEach(([metal, name]) => {
      [['left', false], ['right', true]].forEach(([side, flipX]) => {
        const canvas = petSprites.renderOrnament(document, name, { flipX });
        const url = typeof canvas.toDataURL === 'function' ? String(canvas.toDataURL()) : '';
        if (url.startsWith('data:')) root.style.setProperty(`--laurel-${metal}-${side}`, `url("${url}")`);
      });
    });
  }

  // DMP-43: northern lights on a clear night in the north (Solstheim, Windhelm, Solitude), and on one clear night in
  // five in the wilds, chosen by the night so it holds all night; never under a roof or in another realm
  const AURORA_NORTH = ['solstheim', 'windhelm', 'solitude'];
  let auroraCanvas = null;
  let auroraKey = '';
  function auroraTonight() {
    if (!extras.aurora || timeOfDay !== 'night' || weather !== 'clear' || regionInfo().sky === 'hidden') return false;
    if (AURORA_NORTH.includes(region)) return true;
    if (region !== 'skyrim') return false;
    const night = gameHours === null ? 0 : Math.floor((gameHours + 6) / 24);  // a night counts from the evening before
    return petSky.seededRandom(night * 7919 + 13)() < 0.2;
  }
  function renderAurora() {
    if (!auroraCanvas) return;
    const show = auroraTonight();
    auroraCanvas.classList.toggle('is-on', show);
    if (!show) return;
    const width = (skyBox && skyBox.clientWidth) || 242;
    const height = (skyBox && skyBox.clientHeight) || 167;
    const columns = Math.ceil(width / 3);
    const rows = Math.ceil(height * 0.8 / 3);
    const night = gameHours === null ? 0 : Math.floor((gameHours + 6) / 24);
    const key = `${night}|${columns}x${rows}`;
    if (key === auroraKey) return;
    auroraKey = key;
    auroraCanvas.width = columns;
    auroraCanvas.height = rows;
    auroraCanvas.style.width = `${columns * 3}px`;
    auroraCanvas.style.height = `${rows * 3}px`;
    const context = auroraCanvas.getContext && auroraCanvas.getContext('2d');
    if (!context) return;
    context.clearRect(0, 0, columns, rows);
    petSky.drawAurora(context, columns, rows, night);
  }

  function petVisualKey() {
    if (!raisePet) return `pick|${pet}`;
    if (!petLife) return 'none';
    return `${petLife.species}|${petLife.stage}|${petLifeRules.growth(petLife, gameHours ?? petLife.laidAt)}`;
  }

  // far to near, seconds = time to cross the scene
  const weatherLayers = {
    rain: [
      { kind: 'drop', count: 26, seconds: 1.1, length: 3, colour: 'rgba(206, 226, 248, .45)' },
      { kind: 'drop', count: 18, seconds: .65, length: 5, colour: 'rgba(228, 240, 255, .8)' }
    ],
    storm: [
      { kind: 'drop', count: 42, seconds: .9, length: 4, colour: 'rgba(206, 226, 248, .5)' },
      { kind: 'drop', count: 30, seconds: .48, length: 6, colour: 'rgba(232, 242, 255, .85)' }
    ],
    snow: [
      { kind: 'flake', count: 34, seconds: 12, size: 1, colour: 'rgba(255, 255, 255, .65)' },
      { kind: 'flake', count: 18, seconds: 7, size: 2, colour: 'rgba(255, 255, 255, .95)' }
    ],
    ash: [
      { kind: 'flake', count: 26, seconds: 16, size: 1, colour: 'rgba(110, 100, 92, .55)' },
      { kind: 'flake', count: 12, seconds: 10, size: 1, colour: 'rgba(150, 138, 126, .7)' }
    ],
    // region particles, rise = float upwards
    flurry: [{ kind: 'flake', count: 16, seconds: 9, size: 1, colour: 'rgba(255, 255, 255, .7)' }],
    leaves: [{ kind: 'flake', count: 8, seconds: 9, size: 1, colour: 'rgba(214, 130, 50, .85)' }],
    drips: [{ kind: 'drop', count: 6, seconds: 1.4, length: 2, colour: 'rgba(170, 200, 220, .6)' }],
    spores: [{ kind: 'flake', count: 18, seconds: 14, size: 1, colour: 'rgba(140, 210, 255, .7)', rise: true }],
    pages: [{ kind: 'flake', count: 10, seconds: 12, size: 1, colour: 'rgba(214, 222, 176, .7)' }],
    wisps: [{ kind: 'flake', count: 14, seconds: 13, size: 1, colour: 'rgba(230, 210, 255, .75)', rise: true }],
    motes: [{ kind: 'flake', count: 16, seconds: 15, size: 1, colour: 'rgba(255, 236, 170, .8)', rise: true }]
  };
  const WEATHER_PIXEL = 2;
  let renderedWeather = null;

  // two stacked copies so it loops when shifted by one tile
  function weatherCanvas(layer, width, height, seed) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height * 2;
    const context = canvas.getContext && canvas.getContext('2d');
    if (!context) return canvas;
    context.fillStyle = layer.colour;
    const random = petSky.seededRandom(seed);
    const cell = WEATHER_PIXEL;
    for (let index = 0; index < layer.count; index += 1) {
      const x = Math.floor(random() * width / cell) * cell;
      const y = Math.floor(random() * height / cell) * cell;
      [y, y + height, y - height].forEach(top => {
        if (layer.kind === 'drop') {
          // slanted streak
          for (let step = 0; step < layer.length; step += 1) {
            context.fillRect(x - Math.floor(step / 2) * cell, top + step * cell, cell, cell);
          }
        } else {
          context.fillRect(x, top, layer.size * cell, layer.size * cell);
        }
      });
    }
    return canvas;
  }

  function renderWeather() {
    const weatherKey = `${weather}|${region}|${cardShape}`;
    if (renderedWeather === weatherKey) return;
    renderedWeather = weatherKey;
    const scene = shell.querySelector('.scene');
    scene.querySelectorAll('.weather-sway, .weather-flash').forEach(element => element.remove());
    // no weather where the sky is hidden, only region particles
    const skyOpen = regionInfo().sky !== 'hidden';
    const regional = (regionInfo().particles || []).flatMap(name => weatherLayers[name] || []);
    const layers = [...(skyOpen ? weatherLayers[weather] || [] : []), ...regional];
    if (!layers.length) return;
    const width = scene.clientWidth || 242;
    const height = scene.clientHeight || 242;
    const sway = document.createElement('div');
    sway.className = 'weather-sway';
    if (weather !== 'snow' && !regional.some(layer => layer.kind === 'flake')) sway.style.animation = 'none';
    layers.forEach((layer, index) => {
      const element = document.createElement('div');
      element.className = layer.rise ? 'weather-layer weather-rise' : 'weather-layer';
      element.style.height = `${height * 2}px`;
      element.style.animationDuration = `${layer.seconds}s`;
      element.append(weatherCanvas(layer, width, height, 1337 + index * 7919));
      sway.append(element);
    });
    scene.append(sway);
    if (weather === 'storm' && skyOpen) {
      const flash = document.createElement('div');
      flash.className = 'weather-flash';
      scene.append(flash);
    }
  }

  function updateSky() {
    if (!skyBox) return;
    const width = skyBox.clientWidth || 242;
    const height = skyBox.clientHeight || 167;
    const positions = petSky.skyPositions(skyHours);
    Object.entries(skyBodies).forEach(([name, element]) => {
      const position = positions[name];
      const size = element.offsetWidth || (name === 'sun' ? 75 : name === 'masser' ? 51 : 33);
      element.classList.toggle('down', !position.up);
      const x = position.x * width - size / 2;
      const y = height - position.alt * (height - 34) - size / 2;
      element.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
    });
  }

  // only redraw when the day/time/weather/region changes.
  // layers are 2 tiles wide and css moves them by 1
  function renderScenery() {
    if (!sceneryBox) return;
    const scene = sceneryBox.parentElement;
    const width = scene.clientWidth || 242;
    const height = scene.clientHeight || 242;
    const key = `${scenerySeed}|${timeOfDay}|${weather}|${region}|${width}x${height}`;
    if (key === sceneryKey) return;
    sceneryKey = key;
    const cell = 3;
    const layout = petSky.buildScenery(scenerySeed, Math.ceil(width / cell), region);
    const tileWidth = layout.columns * cell;
    SCENERY_LAYERS.forEach(layer => {
      // landmark doesn't scroll
      const copies = layer === 'landmark' ? 1 : 2;
      const canvas = sceneryCanvases[layer];
      canvas.width = tileWidth * copies;
      canvas.height = height;
      canvas.style.width = `${tileWidth * copies}px`;
      canvas.style.height = `${height}px`;
      const context = canvas.getContext && canvas.getContext('2d');
      if (!context) return;
      context.clearRect(0, 0, canvas.width, canvas.height);
      petSky.drawScenery(context, layout, { horizon: height * 0.69, height, cell, phase: timeOfDay, weather, layer, copies });
    });
    if (layout.volcano && volcanoPlume) {
      const horizonRow = Math.round((height * 0.69) / cell);
      volcanoPlume.style.left = `${layout.volcano.x * cell}px`;
      volcanoPlume.style.top = `${(horizonRow - layout.volcano.height) * cell}px`;
    }
  }

  function renderFrame() {
    [['top-left', false, false], ['top-right', true, false], ['bottom-left', false, true], ['bottom-right', true, true]].forEach(([corner, flipX, flipY]) => {
      const element = petSprites.renderOrnament(document, 'corner', { flipX, flipY });
      element.className = `frame-corner frame-${corner}`;
      element.setAttribute('aria-hidden', 'true');
      shell.append(element);
    });
    // back to front: sky, scenery, then the clouds/grass from the markup
    const scene = shell.querySelector('.scene');
    sceneryBox = document.createElement('div');
    sceneryBox.className = 'scenery';
    sceneryBox.setAttribute('aria-hidden', 'true');
    const ground = document.createElement('div');
    ground.className = 'region-ground';
    sceneryBox.append(ground);
    SCENERY_LAYERS.forEach(layer => {
      const canvas = document.createElement('canvas');
      canvas.className = `scenery-layer scenery-${layer}`;
      sceneryBox.append(canvas);
      sceneryCanvases[layer] = canvas;
    });
    // red mountain smoke, positioned in renderScenery
    volcanoPlume = document.createElement('div');
    volcanoPlume.className = 'volcano-plume';
    for (let index = 0; index < 4; index += 1) {
      const puff = document.createElement('span');
      puff.className = `plume-puff plume-puff-${index}`;
      volcanoPlume.append(puff);
    }
    sceneryBox.insertBefore(volcanoPlume, sceneryCanvases.far);
    scene.prepend(sceneryBox);
    skyBox = document.createElement('div');
    skyBox.className = 'sky';
    skyBox.setAttribute('aria-hidden', 'true');
    const body = (name, parts) => {
      const element = document.createElement('div');
      element.className = `sky-body sky-${name}`;
      parts.forEach(([ornament, className]) => {
        const canvas = petSprites.renderOrnament(document, ornament);
        canvas.className = className;
        element.append(canvas);
      });
      skyBox.append(element);
      skyBodies[name] = element;
    };
    body('masser', [['masser', 'moon-masser']]);
    body('secunda', [['secunda', 'moon-secunda']]);
    body('sun', [['sunHalo', 'sun-halo'], ['sun', 'sun-noon'], ['sunDawn', 'sun-dawn'], ['sunDusk', 'sun-dusk']]);
    // DMP-43: the aurora behind the moons; the elder's star over the scenery
    auroraCanvas = document.createElement('canvas');
    auroraCanvas.className = 'aurora';
    auroraCanvas.setAttribute('aria-hidden', 'true');
    skyBox.prepend(auroraCanvas);
    const star = petSprites.renderOrnament(document, 'elderStar');
    star.className = 'elder-star';
    star.setAttribute('aria-hidden', 'true');
    scene.append(star);
    setLaurelImages();
    scene.prepend(skyBox);
    const emblem = petSprites.renderOrnament(document, 'emblem');
    emblem.className = 'frame-emblem';
    emblem.setAttribute('aria-hidden', 'true');
    shell.append(emblem);
  }

  // A new sprite (another companion, raise-a-pet on or off, hatching, a new stage) drops any one-shot, but
  // keeps the pose: the plugin only sends a pose when the player's state changes, so a pet redrawn mid-fight
  // must go on fighting rather than stand idle until the fight ends (the 14 Nov self-test's pet.follow)
  function resetPose() {
    const base = current.base;
    controller.reset();
    if (base !== 'idle') controller.setBase(base);
  }

  function setPet(nextPet) {
    const resolved = nextPet === 'pinky' ? 'dovahpink' : petNames[nextPet] ? nextPet : 'dovahmin';
    if (resolved === pet && spriteHost.childElementCount) return false;
    pet = resolved;
    idleVariationIndex = 0;
    renderSprite();
    resetPose();
    return true;
  }

  function stopIdleVariation() {
    window.clearTimeout(idleVariationTimer);
    idleVariationTimer = 0;
    idleVariant = null;
  }

  function scheduleIdleVariation() {
    window.clearTimeout(idleVariationTimer);
    const petProfile = profile();
    const delay = petProfile.idleDelay + ((idleVariationIndex * 137) % 1100);
    idleVariationTimer = window.setTimeout(() => {
      if (current.state !== 'idle') return;
      if (reaction) {
        scheduleIdleVariation();
        return;
      }
      // unhappy pets don't fidget
      if (['hungry', 'sad', 'miserable'].includes(petMood())) {
        scheduleIdleVariation();
        return;
      }
      idleVariant = petProfile.idle[idleVariationIndex++ % petProfile.idle.length];
      applySceneClasses();
      idleVariationTimer = window.setTimeout(() => {
        idleVariant = null;
        applySceneClasses();
        scheduleIdleVariation();
      }, petProfile.idleDuration);
    }, delay);
  }

  function applyLabSpeed() {
    if (!animationLabActive || typeof document.getAnimations !== 'function') return;
    window.requestAnimationFrame(() => document.getAnimations().forEach(animation => { animation.playbackRate = labSpeed; }));
  }

  // --- Reactions (1.9.0) ---------------------------------------------------

  function reactionCaption() {
    return petReactions.captionFor(reaction, t, petName());
  }

  function showReactionCaption(holdMs) {
    window.clearTimeout(captionTimer);
    captionTimer = holdMs ? window.setTimeout(collapseCaption, holdMs) : 0;
    const copy = reactionCaption();
    captionFull = true;
    title.textContent = copy[0];
    detail.textContent = copy[1];
    bar.style.width = `${copy[2]}%`;
    fitCaption();
  }

  function renderEmote() {
    if (!petEmote) return;
    petEmote.textContent = '';
    const name = reaction && petReactions.EMOTES[reaction.mood];
    if (name && petSprites.ornaments[name]) petEmote.append(petSprites.renderOrnament(document, name));
  }

  function applyReaction(next) {
    reaction = next;
    renderEmote();
    if (reaction) {
      stopIdleVariation();
      showReactionCaption(reaction.hold ? 0 : reaction.ms);
      applySceneClasses(true);
    } else {
      collapseCaption();
      if (current.state === 'idle') scheduleIdleVariation();
    }
  }

  function react(data) {
    data = firstVisit(data);
    if (!reactionPlayer || !reactionPlayer.show(data)) return;
    rememberMoment(memoryFromReaction(data));
    // a big moment counts as a little care, when the player turned that on
    if (reaction.care && careMoments && raisePet && petLife) {
      const result = petLifeRules.shareMoment(petLife, gameHours);
      if (result.ok) {
        petLife = result.pet;
        savePet();
        refreshPet();
      }
    }
    // the plugin rate-limits the Chronicle line; the page words it in the player's language
    if (reaction.say && typeof window.petSays === 'function') {
      window.petSays(JSON.stringify({ speaker: petName(), text: reactionCaption()[1] }));
    }
  }

  function showToast(kind, nextTitle, nextDetail, fill) {
    controller.play(kind === 'level-up' ? 'level-up' : 'xp', {
      payload: { kind, title: nextTitle, detail: nextDetail, fill }
    });
  }

  // --- Settings -----------------------------------------------------------

  // DMP-40: settings sent to the plugin after the language, each a switch or a number with its own row in the
  // settings: the Reactions group, then the look settings (DMP-42, DMP-43)
  const EXTRA_SETTINGS = [
    { key: 'reactToMods', kind: 'flag', value: true, id: 'react-to-mods' },
    { key: 'reactionCooldown', kind: 'number', value: 8, id: 'reaction-cooldown', min: 2, max: 60 },
    { key: 'careMoments', kind: 'flag', value: false, id: 'care-moments' },
    { key: 'chronicleLines', kind: 'flag', value: false, id: 'chronicle-lines' },
    // DMP-42
    { key: 'dimStealth', kind: 'flag', value: false, id: 'dim-stealth' },
    // DMP-43
    { key: 'laurels', kind: 'flag', value: true, id: 'veteran-laurels' },
    { key: 'aurora', kind: 'flag', value: true, id: 'aurora-toggle' }
  ];
  const extras = {};
  EXTRA_SETTINGS.forEach(setting => { extras[setting.key] = setting.value; });
  function setExtra(key, raw, persist = true) {
    const setting = EXTRA_SETTINGS.find(s => s.key === key);
    if (!setting) return;
    const value = setting.kind === 'flag' ? Boolean(raw) : Math.min(setting.max, Math.max(setting.min, Math.round(Number(raw) || setting.value)));
    extras[key] = value;
    if (key === 'careMoments') careMoments = value;
    if (typeof onExtraChanged === 'function') onExtraChanged(key);
    if (settingsOpen) syncExtraFields();
    if (persist) queueNativeSettingsChanged();
  }
  function syncExtraFields() {
    EXTRA_SETTINGS.forEach(setting => {
      const input = document.getElementById(setting.id);
      if (!input) return;
      if (setting.kind === 'flag') input.checked = Boolean(extras[setting.key]);
      else {
        input.value = String(extras[setting.key]);
        const box = document.getElementById(`${setting.id}-value`);
        if (box) box.value = String(extras[setting.key]);
      }
    });
    syncToggles();
    syncSliders();
  }
  function extraFields() {
    return EXTRA_SETTINGS.map(setting => setting.kind === 'flag' ? (extras[setting.key] ? 1 : 0) : extras[setting.key]).join('|');
  }

  function nativeSettingsChanged() {
    if (typeof window.settingsChanged !== 'function') return;
    const x = hasCustomPosition() ? positionX : -1;
    const y = hasCustomPosition() ? positionY : -1;
    window.settingsChanged(`${x}|${y}|${settingsHotkey}|${pet}|${showClock ? 1 : 0}|${clockStyle}|${cardScale}|${raisePet ? 1 : 0}|${feedHotkey}|${playHotkey}|${cardShape}|${hideHotkey}|${languageSetting}|${extraFields()}`);
  }

  function queueNativeSettingsChanged() {
    if (typeof window.settingsChanged !== 'function') return;
    window.clearTimeout(settingsWriteTimer);
    settingsWriteTimer = window.setTimeout(() => {
      settingsWriteTimer = 0;
      nativeSettingsChanged();
    }, 120);
  }

  function flushNativeSettingsChanged() {
    window.clearTimeout(settingsWriteTimer);
    settingsWriteTimer = 0;
    nativeSettingsChanged();
  }

  function nativeSettingsClosed() {
    if (typeof window.settingsClosed === 'function') window.settingsClosed('');
  }

  function companionOptionLabel(id) {
    const name = petI18n.petName(id);
    const species = localizedSpecies(id);
    return species ? `${name} — ${species}` : name;
  }

  // DMP-21: a choice is a button that opens DovahHub's list (theme/dropdowns.js, copied unchanged from DovahHub), never
  // a native <select>: Enter or Space opens it, the arrows move, Enter or a click chooses, Escape closes with nothing
  // changed. Each choice is { value, label } or { value, key } (a catalogue key, read in the current language).
  // Without dropdowns.js (a hand-copied install that kept an older view folder) a press steps to the next choice.
  const madeChoices = [];
  const labChoices = {};
  let reportedNoChoiceList = false;
  const LANGUAGE_CHOICES = [['en', 'English'], ['fr', 'Français'], ['de', 'Deutsch'], ['it', 'Italiano'], ['es', 'Español'],
    ['pl', 'Polski'], ['tr', 'Türkçe'], ['zh-CN', '简体中文'], ['ja', '日本語'], ['ko', '한국어']].map(([value, label]) => ({ value, label }))
    // DMP-37: shown once the plugin says DovahHub has a language
    .concat([{ value: 'hub', key: 'languageFollowHub', hidden: true }]);

  function companionChoices() {
    return Object.keys(petNames).map(id => ({ value: id, companion: true }));
  }

  function steppingChoiceButton(choices, value, onChoose) {
    if (!reportedNoChoiceList && typeof window.viewLog === 'function') {
      reportedNoChoiceList = true;
      window.viewLog('dropdowns.js missing, a choice steps to the next on each press');
    }
    const button = document.createElement('button');
    button.type = 'button';
    let current = value;
    button.setChoice = next => {
      current = next;
      const choice = choices.find(c => String(c.value) === String(next));
      button.dataset.value = String(next);
      button.textContent = choice ? String(choice.label) : '';
    };
    button.addEventListener('click', () => {
      if (button.disabled || !choices.length) return;
      const shown = choices.filter(c => !c.hidden);
      const at = shown.findIndex(c => String(c.value) === String(current));
      const next = shown[(at + 1) % shown.length];
      button.setChoice(next.value);
      onChoose(next.value, next);
    });
    return button;
  }

  function makeChoice(slot, id, choices, value, labelKey, onChoose) {
    choices.forEach(choice => { if (choice.label === undefined) choice.label = choice.value; });
    const list = window.DovahHubChoices;
    const button = list && typeof list.button === 'function'
      ? list.button({ choices, value, label: t(labelKey), onChoose })
      : steppingChoiceButton(choices, value, onChoose);
    button.id = id;
    button.classList.add('dv-select', 'dv-choice');
    if (!button.setChoice) button.setChoice = () => {};
    button.setChoice(value);
    const host = document.querySelector(`[data-choice="${slot}"]`);
    if (host && typeof host.replaceWith === 'function') host.replaceWith(button);
    madeChoices.push({ button, choices, labelKey });
    return button;
  }

  // the labels follow the language: catalogue keys, companion names with their species, the aria-label
  function relabelChoices() {
    madeChoices.forEach(({ button, choices, labelKey }) => {
      choices.forEach(choice => {
        if (choice.companion) choice.label = companionOptionLabel(choice.value);
        else if (choice.key) choice.label = t(choice.key);
      });
      button.setAttribute('aria-label', t(labelKey));
      button.setChoice(button.dataset.value);
    });
  }

  function setupChoices() {
    petChoice = makeChoice('pet', 'pet-choice', companionChoices(), pet, 'chooseCompanion', value => {
      if (setPet(value)) queueNativeSettingsChanged();
    });
    cornerChoice = makeChoice('corner', 'corner-choice', CORNER_CHOICES.map(c => ({ ...c })), cornerOf(), 'snapToCorner', chooseCorner);
    shapeChoice = makeChoice('shape', 'card-shape', [{ value: 'square', key: 'square' }, { value: 'wide', key: 'wide' }], cardShape, 'shape', chooseShape);
    clockStyleChoice = makeChoice('clock-style', 'clock-style', [{ value: 'plate', key: 'plate' }, { value: 'ribbon', key: 'ribbon' }], clockStyle, 'clockStyle',
      value => setClock(showClock, value));
    clockStyleChoice.disabled = !showClock;
    languageChoice = makeChoice('language', 'language-choice', LANGUAGE_CHOICES.map(c => ({ ...c })), language, 'language', value => setLanguage(value));
    relabelChoices();
  }

  // DMP-37: the language list's own "Follow DovahHub" entry (makeChoice keeps its own copy of the choices)
  function followHubChoices() {
    return madeChoices.filter(made => made.button === languageChoice).flatMap(made => made.choices.filter(choice => choice.value === 'hub'));
  }

  function localizeCompanionOptions() {
    relabelChoices();
    document.querySelectorAll('[data-pet-label]').forEach(label => {
      label.textContent = companionOptionLabel(label.dataset.petLabel);
    });
  }

  function setLanguage(next, persist = true) {
    // DMP-37: 'hub' words the page in DovahHub's language (English without DovahHub)
    languageSetting = next === 'hub' ? 'hub' : petI18n.setLanguage(next);
    language = petI18n.setLanguage(next === 'hub' ? (hubLanguage || 'en') : next);
    petI18n.apply(document);
    localizeCompanionOptions();
    if (languageChoice) languageChoice.setChoice(languageSetting);
    renderPetPanel();
    if (lastClockData) {
      clockTime.textContent = petClock.formatTime(lastClockData.hour, lastClockData.minute);
      clockDate.textContent = petClock.formatDate(lastClockData);
    }
    if (captionFull) updateCopy();
    else title.textContent = petName();
    if (persist) queueNativeSettingsChanged();
    reportLanguage();
  }

  // to MiniPets.log, once per change, so a log shows which language and catalogue the page used
  let reportedLanguage = '';
  function reportLanguage() {
    if (typeof window.viewLog !== 'function') return;
    const line = `language ${language}, ${window.PetI18n ? 'catalogue loaded' : 'i18n.js missing, English fallback'}`;
    if (line === reportedLanguage) return;
    reportedLanguage = line;
    window.viewLog(line);
  }

  function syncSettingsFields() {
    syncPositionFields();
    syncExtraFields();
    settingsHotkeyButton.textContent = settingsHotkey;
    if (petChoice) petChoice.setChoice(pet);
    if (languageChoice) languageChoice.setChoice(languageSetting);
    document.querySelector('#feed-hotkey').textContent = feedHotkey;
    document.querySelector('#play-hotkey').textContent = playHotkey;
    document.querySelector('#hide-hotkey').textContent = hideHotkey;
    clockEnabledInput.checked = showClock;
    if (clockStyleChoice) {
      clockStyleChoice.setChoice(clockStyle);
      clockStyleChoice.disabled = !showClock;
    }
    if (shapeChoice) shapeChoice.setChoice(cardShape);
    raisePetInput.checked = raisePet;
    syncToggles();
    document.querySelector('#settings-footer-key').textContent = settingsHotkey;
    renderPetPanel();
  }

  function closeSettings(save) {
    if (!settingsOpen) return;
    endDrag();
    stopCapture();
    if (!save && settingsSnapshot) {
      positionX = settingsSnapshot.x;
      positionY = settingsSnapshot.y;
      settingsHotkey = settingsSnapshot.hotkey;
      setLanguage(settingsSnapshot.languageSetting, false);
      cardScale = settingsSnapshot.cardScale;
      raisePet = settingsSnapshot.raisePet;
      feedHotkey = settingsSnapshot.feedHotkey;
      applyShape(settingsSnapshot.cardShape);
      playHotkey = settingsSnapshot.playHotkey;
      hideHotkey = settingsSnapshot.hideHotkey;
      refreshPet();
      showClock = settingsSnapshot.showClock;
      clockStyle = settingsSnapshot.clockStyle;
      setPet(settingsSnapshot.pet);
      Object.keys(settingsSnapshot.extras || {}).forEach(key => setExtra(key, settingsSnapshot.extras[key], false));
      applySceneClasses();
    }
    flushNativeSettingsChanged();
    settingsOpen = false;
    stopPad();
    applySceneClasses();
    document.body.classList.remove('settings-open');
    settingsMenu.classList.add('hidden');
    nativeSettingsClosed();
    settingsSnapshot = null;
  }

  function openSettings(data) {
    if (data) applyNativeSettings(data);
    settingsSnapshot = { x: positionX, y: positionY, hotkey: settingsHotkey, pet, showClock, clockStyle, cardScale, raisePet, feedHotkey, playHotkey, hideHotkey, cardShape, languageSetting, extras: { ...extras } };
    settingsOpen = true;
    applySceneClasses();
    document.body.classList.add('settings-open');
    settingsMenu.classList.remove('hidden');
    syncSettingsFields();
    startPad();
  }

  // DMP-21: the pad runs the settings (the suite's pad rule), through DovahHub's controller layer (theme/controller.js,
  // copied unchanged; Prisma UI gives the page the pad as a standard gamepad). The D-pad or left stick moves the
  // highlight from control to control; A presses a button, flips a switch or opens a choice's list (Up and Down in
  // it, A chooses, B closes it); A on a slider or number starts changing it with Left and Right, and A or B ends that;
  // B ends a hotkey capture, else cancels the settings as Esc does. The pad is read only while the settings are open.
  // The page goes by rows, as DovahHub's own settings do (its DHUB-113): Up and Down move to the row above or below
  // in the page's order, onto the control nearest across, and Left and Right stay in the row. The egg picker is a grid
  // the D-pad moves around in before it leaves it. A slider or number being changed takes Left and Right itself.
  let padStop = null;
  let padEditing = null;
  const PAD_CONTROLS = 'button, input, [tabindex]';
  function padItems(root) {
    return Array.from(root.querySelectorAll(PAD_CONTROLS)).filter(el => el.tabIndex >= 0 && !el.disabled && !el.closest('[hidden]') &&
      getComputedStyle(el).visibility !== 'hidden' && el.getClientRects().length > 0);
  }
  function padRowOf(el) {
    return el.closest('.egg-picker') || el.closest('.settings-row, .settings-header, .settings-footer__row') || el.parentElement;
  }
  function padCentre(el) {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  // the nearest item that way, by where it is on screen (inside the egg grid, and along a row)
  function padNearest(from, items, direction) {
    const c = padCentre(from);
    const horizontal = direction === 'left' || direction === 'right';
    const sign = direction === 'right' || direction === 'down' ? 1 : -1;
    let best = null;
    items.forEach(el => {
      if (el === from) return;
      const p = padCentre(el);
      const along = (horizontal ? p.x - c.x : p.y - c.y) * sign;
      if (along <= 1) return;
      const score = along + Math.abs(horizontal ? p.y - c.y : p.x - c.x) * 2;
      if (!best || score < best.score) best = { el, score };
    });
    return best ? best.el : null;
  }
  // focus, and focusin said outright, as dropdowns.js does: the controller layer moves its ring on focusin, which a
  // page without the window's focus doesn't get from focus() alone
  function padFocus(el) {
    padEditing = null;
    el.focus({ preventScroll: true });
    el.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  function padMove(root, direction) {
    const current = document.activeElement;
    const items = padItems(root);
    if (!current || items.indexOf(current) < 0) return false;
    const row = padRowOf(current);
    const inRow = items.filter(el => padRowOf(el) === row);
    if (direction === 'left' || direction === 'right' || row.classList.contains('egg-picker')) {
      const next = padNearest(current, inRow, direction);
      if (next) { padFocus(next); return true; }
      if (direction === 'left' || direction === 'right') return true;  // the row's end: stay
    } else {
      // DMP-30: a row whose buttons wrapped (a long language) has its other line first, then the next row.
      // A line is another one only when it's at least half a button's height away.
      const half = current.getBoundingClientRect().height / 2;
      const y = padCentre(current).y;
      const otherLine = inRow.filter(el => Math.abs(padCentre(el).y - y) >= half);
      const next = padNearest(current, otherLine, direction);
      if (next) { padFocus(next); return true; }
    }
    const rows = [];
    items.forEach(el => { const r = padRowOf(el); if (rows.indexOf(r) < 0) rows.push(r); });
    const target = rows[rows.indexOf(row) + (direction === 'down' ? 1 : -1)];
    if (!target) return true;  // the first or last row: stay
    const x = padCentre(current).x;
    const candidates = items.filter(el => padRowOf(el) === target);
    // into the egg grid from above or below: its nearest row first, then across
    const edge = candidates.reduce((y, el) => direction === 'down' ? Math.min(y, padCentre(el).y) : Math.max(y, padCentre(el).y), direction === 'down' ? Infinity : -Infinity);
    const onEdge = candidates.filter(el => Math.abs(padCentre(el).y - edge) < 4);
    const next = onEdge.reduce((best, el) => !best || Math.abs(padCentre(el).x - x) < Math.abs(padCentre(best).x - x) ? el : best, null);
    if (next) padFocus(next);
    return true;
  }
  function startPad() {
    const input = window.MeridianInput;
    if (padStop || !input || typeof input.attachNavigation !== 'function') return;
    const root = settingsMenu.querySelector('.settings-card') || settingsMenu;
    padEditing = null;
    padStop = input.attachNavigation({
      root,
      initialFocus: () => (raisePet ? document.querySelector('#raise-pet') : petChoice) || document.querySelector('#raise-pet'),
      onAction: event => {
        if (event.phase !== 'press' && event.phase !== 'repeat') return false;
        const selected = document.activeElement;
        if (event.action === 'accept') {
          // the controller layer starts and ends changing a slider or number on A; follow it
          if (event.phase === 'press' && selected && selected.matches('input[type=range], input[type=number]')) padEditing = padEditing === selected ? null : selected;
          return false;
        }
        if (event.action === 'cancel') {
          if (padEditing) { padEditing = null; return false; }
          return false;
        }
        if (['up', 'down', 'left', 'right'].indexOf(event.action) < 0) return false;
        // DMP-30: moving off a hotkey waiting for a key ends the wait, with the old key back
        if (captureButton) stopCapture();
        if (padEditing && padEditing === selected) return false;  // Left and Right change it, as the layer does
        padEditing = null;
        return padMove(root, event.action);
      },
      onBack: () => {
        if (captureButton) stopCapture();
        else closeSettings(false);
        return true;
      }
    });
    if (typeof window.dovahhubInputPaused === 'function') window.dovahhubInputPaused(false);
  }
  function stopPad() {
    if (window.DovahHubChoices && window.DovahHubChoices.isOpen()) window.DovahHubChoices.close();
    if (padStop) {
      padStop();
      padStop = null;
    }
    if (typeof window.dovahhubInputPaused === 'function') window.dovahhubInputPaused(true);
  }

  function applyNativeSettings(data) {
    if (!data) return;
    positionX = Number.isFinite(data.x) && data.x >= 0 ? Math.round(data.x) : null;
    positionY = Number.isFinite(data.y) && data.y >= 0 ? Math.round(data.y) : null;
    if (typeof data.hotkey === 'string' && data.hotkey) settingsHotkey = data.hotkey;
    if (typeof data.feedHotkey === 'string' && data.feedHotkey) feedHotkey = data.feedHotkey;
    if (typeof data.playHotkey === 'string' && data.playHotkey) playHotkey = data.playHotkey;
    if (typeof data.hideHotkey === 'string' && data.hideHotkey) hideHotkey = data.hideHotkey;
    if (typeof data.hubLanguage === 'string') {
      hubLanguage = data.hubLanguage;
      followHubChoices().forEach(choice => { choice.hidden = !hubLanguage; });
    }
    if (typeof data.languageSetting === 'string') setLanguage(data.languageSetting, false);
    else if (typeof data.language === 'string') setLanguage(data.language, false);
    if (typeof data.hidden === 'boolean') petHidden = data.hidden;
    // DMP-40: the Reactions group and the look settings, as the plugin keeps them
    EXTRA_SETTINGS.forEach(setting => {
      if (typeof data[setting.key] === (setting.kind === 'flag' ? 'boolean' : 'number')) setExtra(setting.key, data[setting.key], false);
    });
    if (typeof data.clock === 'boolean') showClock = data.clock;
    if (data.clockStyle === 'plate' || data.clockStyle === 'ribbon') clockStyle = data.clockStyle;
    if (Number.isFinite(data.scale)) cardScale = clampScale(data.scale);
    if (CARD_SHAPES[data.cardShape]) applyShape(data.cardShape);
    if (typeof data.raisePet === 'boolean' && data.raisePet !== raisePet) {
      raisePet = data.raisePet;
      refreshPet();
    }
    if (!setPet(data.pet || pet)) {
      applySceneClasses();
      updateCopy();
    }
    if (settingsOpen) syncSettingsFields();
  }

  // Prisma's engine doesn't always fill in event.code or shiftKey, so fall back to
  // keyCode and our own record of whether Shift is held.
  let shiftHeld = false;
  const isShift = event => event.key === 'Shift' || event.keyCode === 16 || /^Shift/.test(event.code || '');
  const isEscape = event => event.code === 'Escape' || event.key === 'Escape' || event.keyCode === 27;

  function displayKey(event) {
    const code = event.code || '';
    const names = { Enter: 'Enter', Space: 'Space', Tab: 'Tab', Backspace: 'Backspace' };
    let key = names[code] || null;
    if (/^Key[A-Z]$/.test(code)) key = code.slice(3);
    if (/^Digit[0-9]$/.test(code)) key = code.slice(5);
    if (/^F(?:[1-9]|1[0-2])$/.test(code)) key = code;
    if (!key) {
      const keyCode = event.keyCode || event.which || 0;
      const codes = { 13: 'Enter', 32: 'Space', 9: 'Tab', 8: 'Backspace' };
      if ((keyCode >= 65 && keyCode <= 90) || (keyCode >= 48 && keyCode <= 57)) key = String.fromCharCode(keyCode);
      else if (keyCode >= 112 && keyCode <= 123) key = `F${keyCode - 111}`;
      else key = codes[keyCode] || null;
    }
    if (!key && /^[a-z0-9]$/i.test(event.key || '')) key = event.key.toUpperCase();
    if (!key) return null;
    return event.shiftKey || shiftHeld ? `Shift+${key}` : key;
  }

  function startDrag(event) {
    if (!settingsOpen || event.button !== 0) return;
    event.preventDefault();
    const shown = shownPosition();
    drag = { mouseX: event.clientX, mouseY: event.clientY, x: shown.x, y: shown.y };
    document.body.classList.add('dragging-pet');
  }

  function moveDrag(event) {
    if (!drag) return;
    event.preventDefault();
    setPosition(drag.x + event.clientX - drag.mouseX, drag.y + event.clientY - drag.mouseY);
  }

  function endDrag() {
    if (!drag) return;
    drag = null;
    document.body.classList.remove('dragging-pet');
  }

  // --- Raise a pet --------------------------------------------------------

  function savePet() {
    if (typeof window.petStateChanged === 'function') window.petStateChanged(`${petSession}|${petLife ? petLifeRules.serialize(petLife) : ''}`);
  }

  function updateNeedBars() {
    if (!petLife) return;
    const bars = { warmth: petLifeRules.eggProgress(petLife) * 100, food: petLife.hunger, happiness: petLife.happiness };
    Object.entries(bars).forEach(([name, value]) => {
      const bar = document.querySelector(`#card-need-${name}`);
      bar.style.width = `${Math.round(value)}%`;
      bar.classList.toggle('low', name !== 'warmth' && value < 30);
    });
  }

  // re-render only when the egg/species/growth stage actually changed
  function refreshPet(force = false) {
    updateNeedBars();
    if (force || petVisualKey() !== shownPetKey) {
      idleVariationIndex = 0;
      renderSprite();
      resetPose();
    } else {
      // leave any caption that's showing alone, just keep the name plate current
      applySceneClasses();
      if (!captionFull) title.textContent = petName();
    }
    if (settingsOpen) renderPetPanel();
  }

  function petNotice(title, detail) {
    showCaption([title, detail, 60], 4500);
    applySceneClasses();
  }

  // the plugin passes these on to DovahHub's Pets tab
  function reportPetAction(action, ok, reason, food) {
    if (typeof window.petActionResult !== 'function') return;
    const result = { action, ok };
    if (reason) result.reason = reason;
    if (food) result.food = food;
    window.petActionResult(JSON.stringify(result));
  }

  function petCheer(title, detail) {
    controller.play('xp', { payload: { kind: 'gain', title, detail, fill: 80 } });
  }

  function tickPet() {
    if (!raisePet || !petLife || gameHours === null) return;
    const result = petLifeRules.tick(petLife, gameHours);
    petLife = result.pet;
    refreshPet();
    const name = petNames[petLife.species];
    result.events.forEach(event => {
      if (event === 'hatched') {
        controller.play('celebrating', { payload: { kind: 'level-up', title: t('hatchedTitle', { name }), detail: t('hatchedDetail', { feed: feedHotkey, play: playHotkey }), fill: 100 } });
      } else if (event.startsWith('grow:')) {
        // DMP-13: a new stage is a moment, once
        controller.play('celebrating', { payload: { kind: 'level-up', title: t('growTitle', { name }), detail: t('growDetail', { stage: t(STAGE_KEYS[event.slice(5)] || 'stageAdult') }), fill: 100 } });
      } else if (event === 'mood:hungry') petNotice(t('noticeHungryTitle', { name }), t('noticeHungryDetail', { key: feedHotkey }));
      else if (event === 'mood:sad') petNotice(t('noticeLonelyTitle', { name }), t('noticeLonelyDetail', { key: playHotkey }));
      else if (event === 'mood:miserable') petNotice(t('noticeMiserableTitle', { name }), t('noticeMiserableDetail'));
    });
    savePet();
  }

  // --- Memories (DMP-13): what a hatched pet saw with you, kept with it in the save -------------

  const STAGE_KEYS = { baby: 'stageBaby', young: 'stageYoung', adult: 'stageAdult', seasoned: 'stageSeasoned', elder: 'stageElder' };

  function rememberMoment(memory) {
    if (!memory || !raisePet || !petLife || petLife.stage === 'egg' || gameHours === null) return false;
    const result = petLifeRules.remember(petLife, memory, gameHours);
    if (!result.ok) return false;
    petLife = result.pet;
    savePet();
    return true;
  }

  // the moments the plugin's reactions carry that are worth keeping (a self-test's never are)
  function memoryFromReaction(data) {
    const vars = data && data.vars && typeof data.vars === 'object' ? data.vars : {};
    if (vars.test) return null;
    if (/^reactBossDown$/.test(data.captionKey) && vars.name) return { k: 'boss', id: vars.name, s: vars.name };
    if (data.captionKey === 'reactMilestone' && vars.title) return { k: 'milestone', id: vars.title, s: vars.title };
    if (/^place/.test(data.captionKey) && vars.memorable && vars.region) return { k: 'place', id: vars.region, s: vars.place || '' };
    return null;
  }

  // a memorable place the pet hasn't seen yet is worded as a first visit
  function firstVisit(data) {
    const vars = data && data.vars && typeof data.vars === 'object' ? data.vars : {};
    if (!/^place/.test(data.captionKey || '') || !vars.memorable || !raisePet || !petLife || petLife.stage === 'egg') return data;
    return petLifeRules.knows(petLife, 'place', vars.region) ? data : Object.assign({}, data, { captionKey: `${data.captionKey}First` });
  }

  function memoryWords(memory) {
    if (memory.k === 'dragon') return t('memoryDragon');
    if (memory.k === 'boss') return t('memoryBoss', { subject: memory.s });
    if (memory.k === 'place') return memory.id === 'home' ? t('memoryHome') : t('memoryPlace', { place: memory.s });
    if (memory.k === 'milestone') return t('memoryMilestone', { subject: memory.s });
    return t('memoryLevel', { level: memory.s });
  }

  // now and then, on the clock: never over a reaction, the settings, a menu or a hidden card
  function maybeMention() {
    if (!raisePet || !petLife || gameHours === null || !overlayActive || petHidden || settingsOpen) return;
    if (reactionPlayer && reactionPlayer.current()) return;
    const result = petLifeRules.mention(petLife, gameHours);
    if (!result.memory) return;
    petLife = result.pet;
    savePet();
    react({ source: 'minipets', mood: 'curious', caption: memoryWords(result.memory), ms: 3500, priority: 0 });
  }

  // the self-test's check of the rules above, on a made-up pet: the player's own is never touched
  function simulateLife() {
    const base = Object.assign(petLifeRules.create('fox', 0), { stage: 'hatched', hatchedAt: 0, lastTick: 0, hunger: 100, happiness: 100 });
    const first = petLifeRules.tick(base, 1);
    const grown = petLifeRules.tick(first.pet, 50);
    const kept = petLifeRules.remember(grown.pet, { k: 'place', id: 'whiterun', s: 'Whiterun' }, 50);
    const again = petLifeRules.remember(kept.pet, { k: 'place', id: 'whiterun', s: 'Whiterun' }, 51);
    const said = petLifeRules.mention(kept.pet, 75);
    const quiet = petLifeRules.mention(said.pet, 80);
    return {
      simStart: first.pet.grown || '', simStartGrew: first.events.some(event => event.startsWith('grow:')),
      simGrown: grown.pet.grown || '', simGrowEvents: grown.events.filter(event => event.startsWith('grow:')).join(','),
      simKept: kept.ok, simAgain: again.ok, simSaid: said.memory ? said.memory.id : '', simQuiet: !quiet.memory,
      simWords: said.memory ? memoryWords(said.memory) : ''
    };
  }

  function petXp(amount) {
    if (!raisePet || !petLife) return;
    petLife = amount === 'level' ? petLifeRules.levelUp(petLife) : petLifeRules.xp(petLife, amount);
    savePet();
    refreshPet();
  }

  function pickEgg(species) {
    petLife = petLifeRules.create(species, gameHours ?? 0);
    savePet();
    refreshPet(true);
    petNotice(t('eggName', { name: petI18n.petName(species) }), t('eggPickedDetail'));
  }

  function startOver() {
    petLife = null;
    resetArmed = false;
    savePet();
    refreshPet(true);
  }

  function feedPet() {
    if (!petLife) {
      reportPetAction('feed', false, 'no pet');
      return petNotice(t('noEggTitle'), t('noEggDetail'));
    }
    if (petLife.stage === 'egg') {
      reportPetAction('feed', false, 'egg');
      return petNotice(t('eggNoFoodTitle'), t('eggNoFoodDetail'));
    }
    if (petLife.hunger >= 98) {
      reportPetAction('feed', false, 'full');
      return petNotice(t('fullTitle', { name: petNames[petLife.species] }), t('fullDetail'));
    }
    // DMP-31: one food on its way at a time; the plugin takes it from the pack before the page sees it
    // (no result: the first press's answer is the one the tab and API listeners get)
    if (feedWaiting()) return;
    feedSentAt = Date.now();
    // DMP-50: the request carries this save's session and its own number; only its own answer ends the wait
    feedRequest += 1;
    if (typeof window.feedPet === 'function') window.feedPet(`${petSession}|${feedRequest}`);
    else window.dragonbornXP.petFed({ name: 'Sweetroll', source: 'pack', request: feedRequest });
  }

  // DMP-31: when the page last asked the plugin for food (Date.now()), 0 when nothing is on its way.
  // The answer (petFed), a load (petState) or 2 s end the wait.
  let feedSentAt = 0;
  let feedRequest = 0;
  const FEED_WAIT_MS = 2000;
  function feedWaiting() {
    return feedSentAt > 0 && Date.now() - feedSentAt < FEED_WAIT_MS;
  }

  function playWithPet() {
    if (!petLife) {
      // DMP-33: as Feed says it
      reportPetAction('play', false, 'no pet');
      return petNotice(t('noEggTitle'), t('noEggDetail'));
    }
    const result = petLifeRules.play(petLife, gameHours ?? 0);
    const name = petNames[petLife.species];
    reportPetAction('play', result.ok, result.reason);
    if (result.reason === 'tired') return petLife.stage === 'egg' ? petNotice(t('eggCosyTitle'), t('eggCosyDetail')) : petNotice(t('tiredTitle', { name }), t('tiredDetail'));
    petLife = result.pet;
    savePet();
    refreshPet();
    if (result.reason === 'egg') petNotice(t('cuddleTitle'), t('cuddleDetail'));
    else controller.play('celebrating', { payload: { kind: 'gain', title: t('playedTitle', { name }), detail: t('playedDetail'), fill: 90 } });
  }

  function renderPetPanel() {
    petSelectRow.classList.toggle('hidden', raisePet);
    petLifePanel.classList.toggle('hidden', !raisePet);
    document.querySelectorAll('.pet-hotkey').forEach(row => row.classList.toggle('hidden', !raisePet));
    if (!raisePet) return;
    const egg = !petLife || petLife.stage === 'egg';
    petLifeEggs.classList.toggle('hidden', Boolean(petLife));
    petLifeNeeds.classList.toggle('hidden', !petLife);
    petLifePanel.classList.toggle('is-egg', egg);
    // same key either way, cuddling is what play does for an egg
    document.querySelector('#play-hotkey-label').textContent = petLife && egg ? t('cuddleEgg') : t('playPet');
    document.querySelector('#pet-play').textContent = `${egg ? t('cuddle') : t('play')} (${playHotkey})`;
    if (!petLife) {
      petLifeName.textContent = t('chooseEgg');
      petLifeHint.textContent = t('chooseEggHint');
      if (!petLifeEggs.childElementCount) {
        Object.entries(petNames).forEach(([id, name]) => {
          const button = document.createElement('button');
          const art = document.createElement('div');
          const label = document.createElement('span');
          button.type = 'button';
          button.className = 'egg-choice';
          art.className = 'pet-sprite';
          label.dataset.petLabel = id;
          label.textContent = companionOptionLabel(id);
          button.append(art, label);
          button.addEventListener('click', () => pickEgg(id));
          petLifeEggs.append(button);
          petSprites.renderEgg(art, id, { pixel: 2 });
        });
      }
      return;
    }
    const name = petNames[petLife.species];
    const species = localizedSpecies(petLife.species);
    const stage = petLifeRules.growth(petLife, gameHours ?? petLife.laidAt);
    petLifeName.textContent = egg ? `${t('eggName', { name })}${species ? ` (${species})` : ''}` : t('petStage', { name, stage: t(STAGE_KEYS[stage] || 'stageAdult') });
    const needs = { warmth: petLifeRules.eggProgress(petLife) * 100, food: petLife.hunger, happiness: petLife.happiness };
    Object.entries(needs).forEach(([name, value]) => {
      const shown = Math.round(Math.max(0, Math.min(100, value)));
      document.querySelector(`#need-${name}`).style.width = `${shown}%`;
      document.querySelector(`#need-${name}-value`).textContent = `${shown}%`;
    });
    document.querySelector('#pet-feed').disabled = egg;
    // eggs can't eat, say so rather than looking like the key is taken
    document.querySelector('#pet-feed').textContent = egg ? t('feedAfterHatching') : `${t('feed')} (${feedHotkey})`;
    document.querySelector('#pet-reset').textContent = resetArmed ? t('startOverConfirm') : t('startOver');
    petLifeHint.textContent = egg
      ? t('eggHint')
      : t({ hungry: 'hintHungry', sad: 'hintSad', miserable: 'hintMiserable', happy: 'hintHappy', content: 'hintContent' }[petLifeRules.mood(petLife)], { name });
  }

  // --- Native bridge ------------------------------------------------------

  window.dragonbornXP = {
    initialize(data) {
      applyNativeSettings(data);
      reportLanguage();
    },
    skillGain(data) {
      const skill = data && data.skill ? data.skill : t('skillUnknown');
      showToast('gain', t('xpTitle'), isEgg() && petLife ? t('eggWarm') : t('skillGrows', { skill }), 68);
      petXp(1);
    },
    levelUp(data) {
      const level = data && data.level ? data.level : '?';
      showToast('level-up', t('levelNumber', { level }), isEgg() && petLife ? t('eggGlows') : t('dragonbornMighty'), 100);
      petXp('level');
      if (Number(level) > 0 && Number(level) % 10 === 0) rememberMoment({ k: 'level', id: String(level), s: String(level) });
    },
    dragonSoul(data) {
      const amount = Math.max(1, Math.round(Number(data && data.amount) || 1));
      showToast('gain', t('dragonSoulTitle'), amount === 1 ? t('dragonSoulOne') : t('dragonSoulMany', { amount }), 82);
      petXp(2);
      rememberMoment({ k: 'dragon', id: 'first', s: '' });
    },
    // saved pet from the co-save ('' = none yet)
    petState(data) {
      feedSentAt = 0;
      const text = data && typeof data.state === 'string' ? data.state : '';
      const session = data && Number.isFinite(data.session) ? data.session : petSession;
      if (session !== petSession) {
        // another save: nothing of the last one's clock, reset prompt or reaction carries over
        petSession = session;
        gameHours = null;
        resetArmed = false;
        if (reactionPlayer) reactionPlayer.end();
      }
      petLife = text ? petLifeRules.restore(text, id => Boolean(petNames[id])) : null;
      refreshPet(true);
    },
    petAction(data) {
      if (!raisePet) return;
      if (data && data.action === 'feed') feedPet();
      else if (data && data.action === 'play') playWithPet();
    },
    petFed(data) {
      // DMP-50: the wait ends only on the answer to the request on its way; eating food in game doesn't end it
      if (data && data.source === 'pack' && data.request === feedRequest) feedSentAt = 0;
      if (data && data.refused) {
        reportPetAction('feed', false, data.refused);
        if (data.refused === 'full' && petLife) petNotice(t('fullTitle', { name: petNames[petLife.species] }), t('fullDetail'));
        return;
      }
      if (data && data.none) {
        reportPetAction('feed', false, 'no food');
        return petNotice(t('noFoodTitle'), t('noFoodDetail'));
      }
      if (!raisePet || !petLife) return;
      // DMP-41: the plugin names the food's group; the companion's favourite is a treat
      const isFavourite = Boolean(data && data.group) && petLifeRules.favourite(petLife.species) === data.group;
      const result = petLifeRules.feed(petLife, isFavourite);
      const food = data && data.name ? data.name : t('resultSnack');
      if (!result.ok) return reportPetAction('feed', false, result.reason);
      reportPetAction('feed', true, null, food);
      petLife = result.pet;
      savePet();
      refreshPet();
      const title = isFavourite ? 'favouriteTitle' : data && data.source === 'ate' ? 'ateWithYouTitle' : 'ateWellTitle';
      petCheer(t(title, { name: petNames[petLife.species] }), t('ateDetail', { food }));
    },
    companionState(data) {
      // DMP-42: {"state","sneaking","talking"}
      const nextSneaking = Boolean(data && data.sneaking);
      const nextTalking = Boolean(data && data.talking);
      if (nextSneaking !== sneaking || nextTalking !== talking) {
        sneaking = nextSneaking;
        talking = nextTalking;
        applySpriteTransform();
        applySceneClasses();
      }
      controller.setBase(data && data.state ? data.state : 'idle');
    },
    // src/main.cpp OfferReaction: {"source","mood","caption","captionKey","vars","ms","priority","hold","care","say"}
    react(data) {
      react(data);
    },
    // DMP-36: {"chord","owner"}: the suite mod that already opens with a key just picked ("" for none)
    keyOwner(data) {
      if (!data || !data.owner || typeof data.chord !== 'string') return;
      const current = Object.keys(hotkeyActions).some(which => getHotkey(which).toUpperCase() === data.chord.toUpperCase());
      if (current) hotkeyHint.textContent = t('hotkeyUsedByMod', { key: data.chord, mod: data.owner });
    },
    // DMP-34: a reaction the gate turned down ({"source","captionKey","vars"}): its moment is kept, nothing is shown
    remember(data) {
      if (data && typeof data === 'object') rememberMoment(memoryFromReaction(data));
    },
    // the plugin's self-test (DMP-11) asks what the card draws: the pet, its pose, the reaction playing,
    // the save session, and which of the reaction lines it was given aren't in this language's own catalogue
    selfTest(data) {
      if (typeof window.selfTestAnswer !== 'function') return;
      const keys = data && Array.isArray(data.keys) ? data.keys : [];
      const missing = keys.filter(key => typeof petI18n.has !== 'function' || !petI18n.has(key));
      const playing = reactionPlayer ? reactionPlayer.current() : null;
      window.selfTestAnswer(JSON.stringify({
        id: data && data.id, species: shownSpecies() || '', raisePet, base: current.base, session: petSession,
        hasPet: Boolean(petLife), reaction: playing ? playing.mood : '', reactionKey: playing ? playing.captionKey : '', language, missing: missing.join(', '),
        ...(data && data.sim === 'life' ? simulateLife() : {})
      }));
    },
    // a held reaction ends (waking up, getting up), or every reaction on a load ({})
    reactEnd(data) {
      if (reactionPlayer) reactionPlayer.end(data && data.mood);
    },
    clock(data) {
      lastClockData = data || {};
      clockTime.textContent = petClock.formatTime(data && data.hour, data && data.minute);
      clockDate.textContent = petClock.formatDate(data);
      skyHours = (Number(data && data.hour) || 0) + (Number(data && data.minute) || 0) / 60;
      gameHours = Number.isFinite(data && data.hours) ? data.hours : (Number(data && data.day) || 0) * 24 + skyHours;
      renderAurora();
      tickPet();
      maybeMention();
      scenerySeed = petSky.hashText(`${data && data.year}-${data && data.month}-${data && data.day}`);
      updateSky();
      renderScenery();
    },
    setHidden(hidden) {
      petHidden = Boolean(hidden);
      applySceneClasses();
    },
    setActive(active) {
      overlayActive = Boolean(active);
      applySceneClasses();
    },
    applySettings(data) {
      applyNativeSettings(data);
    },
    openSettings(data) {
      openSettings(data);
    },
    closeSettings() {
      closeSettings(false);
    },
    settingsSaved() {},
    worldMood(data) {
      timeOfDay = data && data.time ? data.time : 'day';
      weather = data && data.weather ? data.weather : 'clear';
      region = data && petRegions && petRegions.info[data.region] ? data.region : 'skyrim';
      applySceneClasses();
      renderWeather();
      renderScenery();
      updateSky();
      renderAurora();
    }
  };

  // browser preview helpers (in-game these come from the plugin)
  window.previewXP = () => window.dragonbornXP.skillGain({ skill: 'Destruction' });
  window.previewLevel = () => window.dragonbornXP.levelUp({ level: 42 });
  window.previewFlight = () => window.dragonbornXP.companionState({ state: 'flying' });
  window.previewCombat = () => window.dragonbornXP.companionState({ state: 'combat' });
  window.previewLand = () => window.dragonbornXP.companionState({ state: 'landed' });
  // ?preview=react-cheer (or any mood), ?preview=react to go through all of them
  const sampleReactions = {
    cheer: { captionKey: 'reactBigHit', vars: { amount: 412 } }, wave: { captionKey: 'reactJoined', vars: { name: 'Lydia' } },
    sad: { captionKey: 'reactLost', vars: { name: 'Frost' } }, cower: { captionKey: 'reactCareful' },
    sleep: { captionKey: 'reactSleeping' }, curious: { captionKey: 'reactOutfit' },
    hop: { captionKey: 'reactBossDown', vars: { name: 'Mirmulnir' } }, fanfare: { captionKey: 'reactMilestone', vars: { title: 'Master Smith' } }
  };
  window.previewReact = (mood, extra) => window.dragonbornXP.react(Object.assign({ source: 'preview', mood, ms: 3000, priority: 2 }, sampleReactions[mood], extra));
  window.previewReactions = () => {
    const moods = petReactions ? petReactions.MOODS : [];
    let index = 0;
    const next = () => window.previewReact(moods[index++ % moods.length], { ms: 3200 });
    next();
    window.setInterval(next, 3600);
  };
  const sampleDate = { weekday: 'Morndas', day: 17, month: 'Last Seed', year: 201 };
  window.previewTime = (hours, nextWeather = 'clear', date = sampleDate) => {
    window.dragonbornXP.clock(Object.assign({}, date, { hour: Math.floor(hours), minute: Math.round((hours % 1) * 60) }));
    window.dragonbornXP.worldMood({ time: petSky.phaseFor(hours), weather: nextWeather, region });
  };
  window.previewDawn = () => window.previewTime(6);
  window.previewSunset = () => window.previewTime(19);
  window.previewNight = () => window.previewTime(23.5);
  window.previewRain = () => window.previewTime(12, 'rain');
  window.previewSnow = () => window.previewTime(23.5, 'snow');
  // about 20s per in-game day
  window.previewTimelapse = () => {
    document.body.classList.add('timelapse');
    let hours = 4;
    let day = 17;
    window.setInterval(() => {
      hours += 0.1;
      if (hours >= 24) {
        hours -= 24;
        day += 1;
      }
      window.previewTime(hours, 'clear', Object.assign({}, sampleDate, { day }));
    }, 80);
  };
  window.previewRegion = place => window.dragonbornXP.worldMood({ time: timeOfDay, weather, region: place });
  window.previewPlaces = () => {
    const places = ['skyrim', ...petRegions.names];
    let index = 0;
    const next = () => {
      window.previewRegion(places[index % places.length]);
      title.textContent = places[index % places.length] === 'skyrim' ? t('skyrim') : petRegions.info[places[index % places.length]].label;
      index += 1;
    };
    next();
    window.setInterval(next, 3000);
  };
  window.previewScenery = seed => {
    scenerySeed = seed;
    renderScenery();
  };
  window.previewSettings = () => window.dragonbornXP.openSettings({ x: positionX, y: positionY, hotkey: settingsHotkey, pet, clock: showClock, clockStyle, scale: cardScale });
  window.previewClock = style => window.dragonbornXP.applySettings({ x: positionX, y: positionY, hotkey: settingsHotkey, pet, clock: true, clockStyle: style === 'ribbon' ? 'ribbon' : 'plate' });
  window.previewPet = name => window.dragonbornXP.applySettings({ x: positionX, y: positionY, hotkey: settingsHotkey, pet: petNames[name] ? name : 'dovahmin' });

  function playLabState(rawState) {
    const state = animationStates.normalizeState(rawState);
    if (state === 'xp') showToast('gain', t('xpTitle'), t('xpDetail', { name: petName() }), 68);
    else if (state === 'level-up') showToast('level-up', t('levelTitle'), t('levelDetail'), 100);
    else if (state === 'landing') controller.setBase('landed');
    else if (state === 'celebrating') controller.play('celebrating');
    else controller.setBase(state);
  }

  function setupAnimationLab() {
    if (!animationLabActive) return;
    const lab = document.querySelector('#animation-lab');
    const labSpeedInput = document.querySelector('#animation-lab-speed');
    const labSpeedValue = document.querySelector('#animation-lab-speed-value');
    if (!lab || !labSpeedInput || !labSpeedValue) return;

    lab.classList.remove('hidden');
    let labStateValue = 'idle';
    labChoices.pet = makeChoice('animation-lab-pet', 'animation-lab-pet', companionChoices(), pet, 'animationPet', value => setPet(value));
    if (petRegions) {
      const regions = [{ value: 'skyrim', key: 'skyrim' }].concat(petRegions.names.map(name => ({ value: name, label: petRegions.info[name].label })));
      labChoices.region = makeChoice('animation-lab-region', 'animation-lab-region', regions, 'skyrim', 'animationPlace', value => window.previewRegion(value));
    }
    const states = [['idle', 'idle'], ['moving', 'moving'], ['combat', 'combat'], ['landing', 'landing'], ['xp', 'xpGain'], ['celebrating', 'celebrating'], ['level-up', 'levelUp']]
      .map(([value, key]) => ({ value, key }));
    labChoices.state = makeChoice('animation-lab-state', 'animation-lab-state', states, labStateValue, 'animationState', value => {
      labStateValue = value;
      playLabState(value);
    });
    relabelChoices();
    labSpeedInput.addEventListener('input', event => {
      labSpeed = Number(event.target.value) || 1;
      labSpeedValue.textContent = `${labSpeed.toFixed(1).replace(/\.0$/, '')}×`;
      applyLabSpeed();
    });
    document.querySelector('#animation-lab-play').addEventListener('click', () => playLabState(labStateValue));
    document.querySelector('#animation-lab-transition').addEventListener('click', () => {
      window.clearTimeout(labTimer);
      controller.setBase('moving');
      labTimer = window.setTimeout(() => {
        controller.setBase('combat');
        labTimer = window.setTimeout(() => controller.setBase('landed'), 1400);
      }, 1400);
    });
    document.querySelector('#animation-lab-close').addEventListener('click', () => lab.classList.add('hidden'));
  }

  function setupPetSheet() {
    const sheet = document.querySelector('#pet-sheet');
    if (previewMode !== 'sheet' || !sheet) return;
    sheet.classList.remove('hidden');
    Object.entries(petNames).forEach(([id, name]) => {
      const cell = document.createElement('div');
      const sprite = document.createElement('div');
      const label = document.createElement('p');
      cell.className = 'sheet-cell';
      sprite.className = 'pet-sprite';
      label.dataset.petLabel = id;
      label.textContent = companionOptionLabel(id);
      cell.append(sprite, label);
      sheet.append(cell);
      petSprites.render(sprite, id);
    });
  }

  // --- Wiring -------------------------------------------------------------

  // some engines only fire change on range inputs
  [['x', positionXRange], ['x', positionXValue], ['y', positionYRange], ['y', positionYValue]].forEach(([axis, input]) => {
    input.addEventListener('input', event => setAxis(axis, event.target.value));
    input.addEventListener('change', event => setAxis(axis, event.target.value));
  });
  shell.addEventListener('mousedown', startDrag);
  document.addEventListener('mousemove', moveDrag);
  document.addEventListener('mouseup', endDrag);
  window.addEventListener('blur', endDrag);
  window.addEventListener('resize', () => {
    applyPosition();
    if (settingsOpen) {
      syncPositionFields();
      }
  });
  function setClock(enabled, style) {
    showClock = enabled;
    clockStyle = style === 'ribbon' ? 'ribbon' : 'plate';
    if (clockStyleChoice) {
      clockStyleChoice.setChoice(clockStyle);
      clockStyleChoice.disabled = !showClock;
    }
    // banner changes the height, so re-clamp
    if (hasCustomPosition()) setPosition(positionX, positionY);
    else {
      applySceneClasses();
      queueNativeSettingsChanged();
    }
  }
  clockEnabledInput.addEventListener('change', event => setClock(event.target.checked, clockStyle));
  // DMP-40: each extra setting's switch, or its slider and number box
  EXTRA_SETTINGS.forEach(setting => {
    const input = document.getElementById(setting.id);
    if (!input) return;
    if (setting.kind === 'flag') input.addEventListener('change', event => setExtra(setting.key, event.target.checked));
    else {
      input.addEventListener('input', event => setExtra(setting.key, event.target.value));
      const box = document.getElementById(`${setting.id}-value`);
      if (box) box.addEventListener('change', event => setExtra(setting.key, event.target.value));
    }
  });

  // resize the card, then redraw everything that's drawn to its size
  function applyShape(shape) {
    if (!CARD_SHAPES[shape] || shape === cardShape) return;
    cardShape = shape;
    applySceneClasses();
    window.requestAnimationFrame(() => {
      renderWeather();
      renderScenery();
      updateSky();
    });
  }
  function chooseShape(shape) {
    applyShape(shape);
    if (hasCustomPosition()) setPosition(positionX, positionY);
    else {
      syncPositionFields();
      queueNativeSettingsChanged();
    }
  }

  function setScale(value) {
    cardScale = clampScale(value);
    sizeRange.value = sizeValue.value = String(cardScale);
    // bigger card might not fit where it is any more
    if (hasCustomPosition()) setPosition(positionX, positionY);
    else {
      applySceneClasses();
      syncPositionFields();
      queueNativeSettingsChanged();
    }
  }
  sizeRange.addEventListener('input', event => setScale(event.target.value));
  document.querySelectorAll('#settings-menu .dv-slider').forEach(slider => slider.addEventListener('input', syncSliders));
  [raisePetInput, clockEnabledInput].forEach(input => input.addEventListener('change', syncToggles));
  sizeRange.addEventListener('change', event => setScale(event.target.value));
  sizeValue.addEventListener('change', event => setScale(event.target.value));
  raisePetInput.addEventListener('change', event => {
    raisePet = event.target.checked;
    refreshPet(true);
    renderPetPanel();
    queueNativeSettingsChanged();
  });
  document.querySelector('#pet-feed').addEventListener('click', feedPet);
  document.querySelector('#pet-play').addEventListener('click', playWithPet);
  document.querySelector('#pet-reset').addEventListener('click', () => {
    if (resetArmed) return startOver();
    resetArmed = true;
    renderPetPanel();
  });
  document.querySelector('#reset-position').addEventListener('click', resetPosition);
  document.querySelector('#settings-save').addEventListener('click', () => closeSettings(true));
  document.querySelector('#settings-cancel').addEventListener('click', () => closeSettings(false));
  document.querySelector('#settings-close').addEventListener('click', () => closeSettings(true));
  // catalogue keys for the action each hotkey does, read when a clash is shown
  const hotkeyActions = { settings: 'actionSettings', feed: 'actionFeed', play: 'actionPlay', hide: 'actionHide' };
  const getHotkey = which => ({ settings: settingsHotkey, feed: feedHotkey, play: playHotkey, hide: hideHotkey })[which];
  function setHotkey(which, label) {
    if (which === 'settings') settingsHotkey = label;
    else if (which === 'feed') feedHotkey = label;
    else if (which === 'hide') hideHotkey = label;
    else playHotkey = label;
  }
  // One page-wide listener: in game, clicking a button doesn't always give it focus.
  let captureButton = null;
  function stopCapture() {
    if (!captureButton) return;
    captureButton.classList.remove('capturing');
    captureButton.textContent = getHotkey(captureButton.dataset.hotkey);
    document.querySelector('#settings-footer-key').textContent = settingsHotkey;
    captureButton = null;
    capturingHotkey = false;
  }
  document.querySelectorAll('.hotkey-capture').forEach(button => {
    button.addEventListener('click', () => {
      stopCapture();
      captureButton = button;
      capturingHotkey = true;
      button.classList.add('capturing');
      button.textContent = t('pressKey');
      hotkeyHint.textContent = t('hotkeyAllowed');
    });
  });
  document.addEventListener('keyup', event => { if (isShift(event)) shiftHeld = false; }, true);
  window.addEventListener('blur', () => { shiftHeld = false; });
  document.addEventListener('keydown', event => {
    if (isShift(event)) {
      shiftHeld = true;
      return;
    }
    if (!captureButton) return;
    event.preventDefault();
    event.stopPropagation();
    if (isEscape(event)) return stopCapture();
    const label = displayKey(event);
    if (!label) return;
    const which = captureButton.dataset.hotkey;
    const clash = Object.keys(hotkeyActions).find(other => other !== which && getHotkey(other).toUpperCase() === label.toUpperCase());
    if (clash) {
      hotkeyHint.textContent = t('hotkeyAlreadyUsed', { key: label, action: t(hotkeyActions[clash]) });
      return;
    }
    setHotkey(which, label);
    stopCapture();
    hotkeyHint.textContent = t('saveHotkeyHint');
    // DMP-36: another suite mod's key? The plugin asks DovahMenu, and keyOwner below says so (the key is still taken)
    if (typeof window.keyOwner === 'function') window.keyOwner(label);
    renderPetPanel();
    queueNativeSettingsChanged();
  }, true);
  document.addEventListener('keydown', event => {
    if (settingsOpen && isEscape(event) && !capturingHotkey) {
      event.preventDefault();
      closeSettings(false);
    }
  });

  document.addEventListener('visibilitychange', () => applySceneClasses());

  setupChoices();
  // the pad is the game's until the settings open
  if (typeof window.dovahhubInputPaused === 'function') window.dovahhubInputPaused(true);
  setLanguage(language, false);
  renderFrame();
  ['iconFood', 'iconHeart'].forEach(name => {
    const icon = petSprites.renderOrnament(document, name);
    icon.className = `bubble-icon bubble-${name === 'iconFood' ? 'food' : 'heart'}`;
    petBubble.append(icon);
    document.querySelector(`.need-icon-${name === 'iconFood' ? 'food' : 'heart'}`).append(petSprites.renderOrnament(document, name));
  });
  renderWeather();
  renderSprite();
  render(controller.snapshot());
  setupAnimationLab();
  setupPetSheet();

  const previews = {
    xp: window.previewXP, level: window.previewLevel, fly: window.previewFlight, combat: window.previewCombat,
    land: window.previewLand, dawn: window.previewDawn, sunset: window.previewSunset, night: window.previewNight,
    rain: window.previewRain, snow: window.previewSnow, settings: window.previewSettings,
    clock: () => window.previewClock('plate'), ribbon: () => window.previewClock('ribbon'),
    timelapse: () => window.previewTimelapse(),
    raise: () => {
      window.dragonbornXP.applySettings({ x: positionX, y: positionY, hotkey: settingsHotkey, pet, raisePet: true });
      window.previewSettings();
    },
    places: () => window.previewPlaces(),
    react: () => window.previewReactions()
  };
  // sample time for the preview
  if (browserPreview) window.previewTime(12.7);
  if (previews[previewMode]) previews[previewMode]();
  if (petNames[previewMode]) window.previewPet(previewMode);
  if (petRegions && petRegions.info[previewMode]) window.previewRegion(previewMode);
  if (/^react-/.test(previewMode || '')) window.previewReact(previewMode.slice(6), { hold: true });
})();
