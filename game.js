/* Kids Market Club: a pretend marketplace game.
   Everything runs in the browser. Progress is saved on this device (localStorage).
   Coins are pretend and the other "kids" are friendly bots. */
'use strict';
(function () {

  // ===================== Settings =====================
  const SAVE_KEY = 'kmc-save-v1';
  const START_COINS = 1000;
  const CHORE_REWARD = 25;
  const CHORE_COOLDOWN = 45000; // 45 seconds
  const TICK_MS = 3000;          // how often the bots do things

  // ===================== Game data =====================
  const ITEMS = [
    { id: 'teddy', name: 'Teddy Bear', emoji: '🧸', value: 40, cat: 'Toys' },
    { id: 'skate', name: 'Skateboard', emoji: '🛹', value: 120, cat: 'Sports' },
    { id: 'controller', name: 'Game Controller', emoji: '🎮', value: 150, cat: 'Tech' },
    { id: 'soccer', name: 'Soccer Ball', emoji: '⚽', value: 35, cat: 'Sports' },
    { id: 'bike', name: 'Bike', emoji: '🚲', value: 280, cat: 'Sports' },
    { id: 'guitar', name: 'Guitar', emoji: '🎸', value: 220, cat: 'Music' },
    { id: 'books', name: 'Book Set', emoji: '📚', value: 45, cat: 'Books' },
    { id: 'kite', name: 'Kite', emoji: '🪁', value: 30, cat: 'Toys' },
    { id: 'puzzle', name: 'Puzzle', emoji: '🧩', value: 25, cat: 'Toys' },
    { id: 'paint', name: 'Paint Set', emoji: '🎨', value: 55, cat: 'Art' },
    { id: 'sneakers', name: 'Sneakers', emoji: '👟', value: 110, cat: 'Clothes' },
    { id: 'headphones', name: 'Headphones', emoji: '🎧', value: 130, cat: 'Tech' },
    { id: 'skates', name: 'Roller Skates', emoji: '🛼', value: 95, cat: 'Sports' },
    { id: 'basketball', name: 'Basketball', emoji: '🏀', value: 40, cat: 'Sports' },
    { id: 'dino', name: 'Dinosaur Toy', emoji: '🦖', value: 35, cat: 'Toys' },
    { id: 'puppy', name: 'Plush Puppy', emoji: '🐶', value: 30, cat: 'Toys' },
    { id: 'telescope', name: 'Telescope', emoji: '🔭', value: 190, cat: 'Tech' },
    { id: 'keyboard', name: 'Keyboard', emoji: '🎹', value: 240, cat: 'Music' },
    { id: 'camera', name: 'Camera', emoji: '📷', value: 200, cat: 'Tech' },
    { id: 'backpack', name: 'Backpack', emoji: '🎒', value: 50, cat: 'Clothes' },
    { id: 'cap', name: 'Baseball Cap', emoji: '🧢', value: 20, cat: 'Clothes' },
    { id: 'yoyo', name: 'Yo-yo', emoji: '🪀', value: 15, cat: 'Toys' },
    { id: 'boardgame', name: 'Board Game', emoji: '🎲', value: 45, cat: 'Toys' },
    { id: 'unicorn', name: 'Unicorn Plush', emoji: '🦄', value: 40, cat: 'Toys' },
    { id: 'scooter', name: 'Scooter', emoji: '🛴', value: 140, cat: 'Sports' },
    { id: 'pingpong', name: 'Ping Pong Set', emoji: '🏓', value: 60, cat: 'Sports' },
    { id: 'comic', name: 'Comic Book', emoji: '📖', value: 20, cat: 'Books' },
    { id: 'robot', name: 'Toy Robot', emoji: '🤖', value: 85, cat: 'Toys' },
    { id: 'drum', name: 'Drum', emoji: '🥁', value: 120, cat: 'Music' },
    { id: 'crayons', name: 'Crayon Box', emoji: '🖍️', value: 15, cat: 'Art' },
    { id: 'watch', name: 'Watch', emoji: '⌚', value: 160, cat: 'Tech' },
    { id: 'sunglasses', name: 'Sunglasses', emoji: '🕶️', value: 35, cat: 'Clothes' }
  ];

  const CONDITIONS = [
    { name: 'Like new', mult: 1.2 },
    { name: 'Good', mult: 1.0 },
    { name: 'Well loved', mult: 0.7 }
  ];

  // Houses are super cheap on purpose: they're just for fun!
  const HOUSES = [
    { id: 'cottage', name: 'Cozy Cottage', price: 0 },
    { id: 'box', name: 'Cardboard Box', price: 5 },
    { id: 'tent', name: 'Camping Tent', price: 10 },
    { id: 'igloo', name: 'Igloo', price: 20 },
    { id: 'treehouse', name: 'Treehouse', price: 30 },
    { id: 'beach', name: 'Beach Hut', price: 40 },
    { id: 'candy', name: 'Candy House', price: 50 },
    { id: 'castle', name: 'Castle', price: 75 },
    { id: 'rocket', name: 'Rocket House', price: 99 },
    { id: 'mansion', name: 'Mansion', price: 150 }
  ];

  const CHORES = [
    "You walked the neighbour's dog 🐕",
    'You raked the leaves 🍂',
    'You washed the dishes 🍽️',
    'You tidied your room 🧹',
    'You helped carry the groceries 🛍️',
    'You watered the plants 🪴',
    'You fed the cat 🐈',
    'You folded the laundry 👕'
  ];

  // ----- Character options -----
  const SKINS = ['#ffe0c7', '#f9cfa6', '#eab48b', '#d39a6a', '#b57a4f', '#8d5a3b', '#6b4226', '#4a2c1a'];
  const HAIR_COLORS = ['#2b1b12', '#5a3825', '#8b5a2b', '#c68642', '#e8c07a', '#d9532b', '#f2f2f2', '#7a5cff', '#ff6fa8', '#3fb6a8'];
  const CLOTH_COLORS = ['#ef476f', '#ff8c42', '#ffd166', '#06d6a0', '#118ab2', '#7a5cff', '#2b2d42', '#f2f2f2', '#ff6fa8', '#8d99ae'];
  const BGS = ['#ffe5ec', '#fff1c1', '#d8f3dc', '#d6ecff', '#e9e0ff', '#ffe0c2', '#e0f7f4', '#f1f1f1'];
  const HAIRS = ['short', 'spiky', 'long', 'curly', 'ponytail', 'buns', 'afro', 'none'];
  const HAIR_LABELS = { short: 'Short', spiky: 'Spiky', long: 'Long', curly: 'Curly', ponytail: 'Ponytail', buns: 'Space buns', afro: 'Afro', none: 'No hair' };
  const EYES = ['normal', 'happy', 'wink'];
  const EYE_LABELS = { normal: 'Bright', happy: 'Happy', wink: 'Wink' };
  const SHIRTS = ['tee', 'stripes', 'hoodie', 'jacket'];
  const SHIRT_LABELS = { tee: 'T-shirt', stripes: 'Stripes', hoodie: 'Hoodie', jacket: 'Jacket' };
  const BOTTOMS = ['pants', 'shorts', 'skirt'];
  const BOTTOM_LABELS = { pants: 'Pants', shorts: 'Shorts', skirt: 'Skirt' };
  const ACCS = ['none', 'glasses', 'sunglasses', 'cap', 'beanie', 'crown', 'headphones', 'bow'];
  const ACC_LABELS = { none: 'None', glasses: 'Glasses', sunglasses: 'Sunglasses', cap: 'Cap', beanie: 'Beanie', crown: 'Crown', headphones: 'Headphones', bow: 'Bow' };

  const ADJ = ['Speedy', 'Sparkly', 'Happy', 'Brave', 'Silly', 'Cosmic', 'Fuzzy', 'Sunny', 'Turbo', 'Lucky', 'Mighty', 'Bouncy', 'Jolly', 'Zippy'];
  const NOUNS = ['Panda', 'Fox', 'Otter', 'Dragon', 'Penguin', 'Taco', 'Comet', 'Llama', 'Koala', 'Rocket', 'Pickle', 'Tiger', 'Bunny', 'Narwhal'];

  // ===================== Helpers =====================
  const $ = (s, r = document) => r.querySelector(s);
  const rand = (a, b) => a + Math.random() * (b - a);
  const randInt = (a, b) => Math.floor(rand(a, b + 1));
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const round5 = n => Math.max(5, Math.round(n / 5) * 5);
  const newId = () => Math.random().toString(36).slice(2, 10);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const itemById = id => ITEMS.find(i => i.id === id);
  const houseById = id => HOUSES.find(h => h.id === id) || HOUSES[0];
  const fairPrice = (itemId, cond) => round5(itemById(itemId).value * CONDITIONS[cond].mult);
  const randomName = () => pick(ADJ) + pick(NOUNS) + randInt(1, 99);
  const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const c = v => Math.max(0, Math.min(255, v + amt));
    const r = c(n >> 16), g = c((n >> 8) & 255), b = c(n & 255);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  // A tiny random-number maker that always gives the same numbers for the same seed
  function seeded(seed) {
    let h = 0;
    for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return () => { h = (h * 1664525 + 1013904223) >>> 0; return h / 4294967296; };
  }

  function randomAvatar(rng = Math.random) {
    const p = a => a[Math.floor(rng() * a.length)];
    return {
      skin: p(SKINS), hair: p(HAIRS.slice(0, 7)), hairColor: p(HAIR_COLORS), eyes: p(EYES),
      shirt: p(SHIRTS), shirtColor: p(CLOTH_COLORS), bottom: p(BOTTOMS), bottomColor: p(CLOTH_COLORS),
      shoeColor: p(CLOTH_COLORS), acc: rng() < 0.45 ? 'none' : p(ACCS.slice(1)), accColor: p(CLOTH_COLORS), bg: p(BGS)
    };
  }

  // The bot kids who buy and sell in the market
  const BOT_NAMES = ['SkaterSam', 'PixelPenny', 'RocketRiley', 'BubbleBea', 'CaptainKoko', 'DinoDax', 'StarryLuna', 'TurboTeo', 'MangoMia', 'NinjaNoah', 'CosmoCleo', 'WaffleWes'];
  const BOTS = BOT_NAMES.map(name => ({ name, avatar: randomAvatar(seeded(name)) }));

  // ===================== Drawing: characters =====================
  let svgCount = 0;
  function avatarSVG(a, opts = {}) {
    const id = 'av' + (svgCount++);
    const S = 'stroke="#2b2b2b" stroke-width="2.5" stroke-linejoin="round"';
    const hc = a.hairColor, sk = a.skin, sc = a.shirtColor, bc = a.bottomColor, ac = a.accColor;
    let hairBack = '', hairFront = '';
    const fringe = `<path d="M34 50 Q33 18 60 18 Q87 18 86 50 Q82 33 66 31 Q52 36 40 33 Q35 40 34 50Z" fill="${hc}" ${S}/>`;
    switch (a.hair) {
      case 'short': hairFront = fringe; break;
      case 'spiky': hairFront = `<path d="M34 48 L35 26 L44 31 L47 15 L56 27 L61 10 L67 27 L76 15 L78 31 L86 26 L86 48 Q79 32 60 31 Q42 32 34 48Z" fill="${hc}" ${S}/>`; break;
      case 'long':
        hairBack = `<path d="M31 48 Q31 15 60 15 Q89 15 89 48 L92 98 Q60 106 28 98 Z" fill="${hc}" ${S}/>`;
        hairFront = fringe; break;
      case 'curly': {
        let c = '';
        for (let i = 0; i <= 10; i++) {
          const ang = Math.PI + (i * Math.PI) / 10;
          c += `<circle cx="${(60 + 27 * Math.cos(ang)).toFixed(1)}" cy="${(44 + 25 * Math.sin(ang)).toFixed(1)}" r="9" fill="${hc}" ${S}/>`;
        }
        hairFront = c + `<path d="M36 44 Q38 24 60 24 Q82 24 84 44 Q72 34 60 35 Q48 34 36 44Z" fill="${hc}"/>`;
        break;
      }
      case 'ponytail':
        hairBack = `<ellipse cx="89" cy="60" rx="9" ry="21" transform="rotate(-18 89 60)" fill="${hc}" ${S}/>`;
        hairFront = fringe; break;
      case 'buns':
        hairBack = `<circle cx="37" cy="24" r="11" fill="${hc}" ${S}/><circle cx="83" cy="24" r="11" fill="${hc}" ${S}/>`;
        hairFront = fringe; break;
      case 'afro':
        hairBack = `<circle cx="60" cy="40" r="37" fill="${hc}" ${S}/>`;
        hairFront = `<path d="M34 44 Q40 26 60 26 Q80 26 86 44 Q74 34 60 35 Q46 34 34 44Z" fill="${hc}"/>`; break;
      default: break;
    }

    // Legs and bottoms
    let legs = '', bottomTop = '';
    if (a.bottom === 'pants') {
      legs = `<rect x="41" y="106" width="17" height="34" rx="4" fill="${bc}" ${S}/><rect x="62" y="106" width="17" height="34" rx="4" fill="${bc}" ${S}/>`;
      bottomTop = `<rect x="38" y="104" width="44" height="10" rx="3" fill="${bc}" ${S}/>`;
    } else if (a.bottom === 'shorts') {
      legs = `<rect x="44" y="110" width="12" height="30" rx="5" fill="${sk}" ${S}/><rect x="64" y="110" width="12" height="30" rx="5" fill="${sk}" ${S}/>`;
      bottomTop = `<path d="M38 104 H82 L84 122 H62 L60 114 L58 122 H36 Z" fill="${bc}" ${S}/>`;
    } else {
      legs = `<rect x="44" y="110" width="12" height="30" rx="5" fill="${sk}" ${S}/><rect x="64" y="110" width="12" height="30" rx="5" fill="${sk}" ${S}/>`;
      bottomTop = `<path d="M40 104 H80 L90 128 Q60 134 30 128 Z" fill="${bc}" ${S}/>`;
    }
    const shoes = `<ellipse cx="49" cy="142" rx="11" ry="5.5" fill="${a.shoeColor}" ${S}/><ellipse cx="71" cy="142" rx="11" ry="5.5" fill="${a.shoeColor}" ${S}/>`;

    // Arms: skin first, then sleeves on top
    const arms = `
      <line x1="40" y1="80" x2="27" y2="106" stroke="#2b2b2b" stroke-width="12.5" stroke-linecap="round"/>
      <line x1="80" y1="80" x2="93" y2="106" stroke="#2b2b2b" stroke-width="12.5" stroke-linecap="round"/>
      <line x1="40" y1="80" x2="27" y2="106" stroke="${sk}" stroke-width="8" stroke-linecap="round"/>
      <line x1="80" y1="80" x2="93" y2="106" stroke="${sk}" stroke-width="8" stroke-linecap="round"/>
      <line x1="41" y1="78" x2="33" y2="94" stroke="#2b2b2b" stroke-width="15" stroke-linecap="round"/>
      <line x1="79" y1="78" x2="87" y2="94" stroke="#2b2b2b" stroke-width="15" stroke-linecap="round"/>
      <line x1="41" y1="78" x2="33" y2="94" stroke="${sc}" stroke-width="10.5" stroke-linecap="round"/>
      <line x1="79" y1="78" x2="87" y2="94" stroke="${sc}" stroke-width="10.5" stroke-linecap="round"/>`;

    // Torso and top style
    const torsoPath = 'M38 77 Q40 72 48 71 L72 71 Q80 72 82 77 L84 110 Q60 114 36 110 Z';
    let top = `<path d="${torsoPath}" fill="${sc}" ${S}/>`;
    if (a.shirt === 'tee') {
      top += `<path d="M52 71 Q60 79 68 71" fill="none" stroke="#2b2b2b" stroke-width="2.5"/>`;
    } else if (a.shirt === 'stripes') {
      top += `<clipPath id="${id}c"><path d="${torsoPath}"/></clipPath><g clip-path="url(#${id}c)" stroke="#fff" stroke-width="4" opacity=".75">`;
      for (let y = 80; y < 114; y += 9) top += `<line x1="30" y1="${y}" x2="90" y2="${y}"/>`;
      top += `</g><path d="${torsoPath}" fill="none" ${S}/><path d="M52 71 Q60 79 68 71" fill="none" stroke="#2b2b2b" stroke-width="2.5"/>`;
    } else if (a.shirt === 'hoodie') {
      top += `<path d="M44 72 Q60 92 76 72" fill="${shade(sc, -30)}" ${S}/>
        <line x1="55" y1="82" x2="54" y2="94" stroke="#2b2b2b" stroke-width="2"/><line x1="65" y1="82" x2="66" y2="94" stroke="#2b2b2b" stroke-width="2"/>
        <rect x="47" y="96" width="26" height="11" rx="4" fill="${shade(sc, -20)}" ${S}/>`;
    } else if (a.shirt === 'jacket') {
      top += `<path d="M53 71 L67 71 L65 111 L55 111 Z" fill="#f7f7f7" ${S}/>
        <path d="M53 71 L58 84 L55 90" fill="none" stroke="#2b2b2b" stroke-width="2.5"/><path d="M67 71 L62 84 L65 90" fill="none" stroke="#2b2b2b" stroke-width="2.5"/>`;
    }

    // Head and face
    const head = `
      <rect x="53" y="62" width="14" height="12" fill="${sk}" ${S}/>
      <circle cx="34" cy="49" r="6" fill="${sk}" ${S}/><circle cx="86" cy="49" r="6" fill="${sk}" ${S}/>
      <circle cx="60" cy="46" r="26" fill="${sk}" ${S}/>`;
    const eyeDot = (x) => `<circle cx="${x}" cy="48" r="3.4" fill="#2b2b2b"/><circle cx="${x + 1.2}" cy="46.8" r="1.1" fill="#fff"/>`;
    const eyeArc = (x) => `<path d="M${x - 4} 49 Q${x} 43 ${x + 4} 49" fill="none" stroke="#2b2b2b" stroke-width="2.5" stroke-linecap="round"/>`;
    let eyes;
    if (a.eyes === 'happy') eyes = eyeArc(50) + eyeArc(70);
    else if (a.eyes === 'wink') eyes = eyeDot(50) + eyeArc(70);
    else eyes = eyeDot(50) + eyeDot(70);
    const face = eyes + `
      <circle cx="44" cy="57" r="4" fill="#ff8fa3" opacity=".45"/><circle cx="76" cy="57" r="4" fill="#ff8fa3" opacity=".45"/>
      <path d="M51 58 Q60 66 69 58" fill="none" stroke="#7a3b2e" stroke-width="2.5" stroke-linecap="round"/>`;

    // Accessories
    let acc = '';
    switch (a.acc) {
      case 'glasses':
        acc = `<circle cx="50" cy="48" r="7.5" fill="#fff" fill-opacity=".25" stroke="${ac === '#f2f2f2' ? '#2b2b2b' : ac}" stroke-width="2.8"/><circle cx="70" cy="48" r="7.5" fill="#fff" fill-opacity=".25" stroke="${ac === '#f2f2f2' ? '#2b2b2b' : ac}" stroke-width="2.8"/><line x1="57.5" y1="48" x2="62.5" y2="48" stroke="#2b2b2b" stroke-width="2.5"/>`; break;
      case 'sunglasses':
        acc = `<rect x="41" y="42" width="17" height="11" rx="4" fill="#222" ${S}/><rect x="62" y="42" width="17" height="11" rx="4" fill="#222" ${S}/><line x1="58" y1="46" x2="62" y2="46" stroke="#2b2b2b" stroke-width="2.5"/><line x1="44" y1="45" x2="48" y2="45" stroke="#fff" stroke-width="1.5" opacity=".7"/>`; break;
      case 'cap':
        acc = `<path d="M33 38 Q34 13 60 13 Q86 13 87 38 Z" fill="${ac}" ${S}/><path d="M62 36 L100 38 Q101 45 88 44 L62 42 Z" fill="${shade(ac, -30)}" ${S}/><circle cx="60" cy="13" r="3" fill="${shade(ac, -30)}"/>`; break;
      case 'beanie':
        acc = `<path d="M32 40 Q32 11 60 11 Q88 11 88 40 Z" fill="${ac}" ${S}/><rect x="30" y="33" width="60" height="10" rx="4" fill="${shade(ac, -30)}" ${S}/><circle cx="60" cy="9" r="6" fill="${shade(ac, 40)}" ${S}/>`; break;
      case 'crown':
        acc = `<polygon points="40,30 42,10 51,21 60,5 69,21 78,10 80,30" fill="#ffd166" stroke="#2b2b2b" stroke-width="2.5" stroke-linejoin="round"/><circle cx="60" cy="22" r="3" fill="#ef476f"/><circle cx="48" cy="25" r="2.2" fill="#118ab2"/><circle cx="72" cy="25" r="2.2" fill="#06d6a0"/>`; break;
      case 'headphones':
        acc = `<path d="M31 50 Q30 13 60 13 Q90 13 89 50" fill="none" stroke="#2b2b2b" stroke-width="8"/><path d="M31 50 Q30 13 60 13 Q90 13 89 50" fill="none" stroke="${ac}" stroke-width="4"/><rect x="25" y="40" width="12" height="20" rx="5" fill="${ac}" ${S}/><rect x="83" y="40" width="12" height="20" rx="5" fill="${ac}" ${S}/>`; break;
      case 'bow':
        acc = `<path d="M78 22 L64 13 L65 31 Z M78 22 L92 13 L91 31 Z" fill="${ac}" ${S}/><circle cx="78" cy="22" r="4.5" fill="${shade(ac, -30)}" ${S}/>`; break;
      default: break;
    }

    const body = hairBack + legs + shoes + arms + top + bottomTop + head + face + hairFront + acc;
    const viewBox = opts.head ? '22 6 76 76' : '0 0 120 152';
    return `<svg viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
  }

  // ===================== Drawing: houses and truck =====================
  function houseSVG(id) {
    const S = 'stroke="#2b2b2b" stroke-width="3" stroke-linejoin="round"';
    const shadow = '<ellipse cx="100" cy="151" rx="88" ry="5" fill="rgba(0,0,0,.12)"/>';
    let g = '';
    switch (id) {
      case 'box':
        g = `<rect x="50" y="86" width="100" height="64" fill="#c99a5b" ${S}/>
          <polygon points="50,86 28,70 78,70 100,86" fill="#b5874c" ${S}/>
          <polygon points="150,86 172,70 122,70 100,86" fill="#b5874c" ${S}/>
          <path d="M86 150 L86 120 Q100 106 114 120 L114 150 Z" fill="#5a3d1e" ${S}/>
          <text x="58" y="104" font-size="9" font-family="sans-serif" font-weight="700" fill="#7a5530">THIS SIDE UP ↑</text>`;
        break;
      case 'tent':
        g = `<line x1="100" y1="42" x2="100" y2="22" stroke="#2b2b2b" stroke-width="3"/>
          <polygon points="100,22 118,28 100,34" fill="#ffd166" ${S}/>
          <polygon points="26,150 100,40 174,150" fill="#5cb85c" ${S}/>
          <polygon points="100,40 80,150 120,150" fill="#3e8e41" ${S}/>
          <polygon points="100,86 86,150 114,150" fill="#2b2b2b" opacity=".85"/>`;
        break;
      case 'igloo':
        g = `<path d="M28 150 A72 72 0 0 1 172 150 Z" fill="#eef8ff" ${S}/>
          <path d="M36 128 H164 M50 106 H150 M72 88 H128" stroke="#9cc9e6" stroke-width="2.5"/>
          <path d="M70 150 V128 M130 150 V128 M90 128 V106 M115 128 V106 M100 106 V88 M62 106 V88 M138 106 V88" stroke="#9cc9e6" stroke-width="2.5"/>
          <path d="M76 150 V126 A24 24 0 0 1 124 126 V150 Z" fill="#dff1ff" ${S}/>
          <path d="M86 150 V130 A14 14 0 0 1 114 130 V150 Z" fill="#2b3a4a"/>`;
        break;
      case 'treehouse':
        g = `<circle cx="56" cy="60" r="34" fill="#4caf50" ${S}/><circle cx="144" cy="60" r="34" fill="#4caf50" ${S}/><circle cx="100" cy="38" r="38" fill="#5cc160" ${S}/>
          <rect x="88" y="80" width="24" height="70" fill="#8b5a2b" ${S}/>
          <rect x="64" y="64" width="72" height="40" fill="#d9a066" ${S}/>
          <polygon points="58,66 100,38 142,66" fill="#a0522d" ${S}/>
          <rect x="76" y="74" width="16" height="14" fill="#bde0fe" ${S}/><rect x="108" y="74" width="16" height="14" fill="#bde0fe" ${S}/>
          <line x1="124" y1="104" x2="124" y2="150" stroke="#6b4226" stroke-width="3"/><line x1="138" y1="104" x2="138" y2="150" stroke="#6b4226" stroke-width="3"/>
          <path d="M124 114 H138 M124 126 H138 M124 138 H138" stroke="#6b4226" stroke-width="3"/>
          <rect x="93" y="124" width="14" height="26" rx="3" fill="#4a2c1a"/>`;
        break;
      case 'beach':
        g = `<path d="M170 150 Q166 110 178 72" fill="none" stroke="#8b5a2b" stroke-width="7"/>
          <path d="M178 72 Q158 60 146 72 M178 72 Q196 58 200 76 M178 72 Q170 50 160 50 M178 72 Q190 50 198 54" fill="none" stroke="#3e8e41" stroke-width="6" stroke-linecap="round"/>
          <rect x="58" y="120" width="8" height="30" fill="#8b5a2b" ${S}/><rect x="134" y="120" width="8" height="30" fill="#8b5a2b" ${S}/>
          <rect x="50" y="80" width="100" height="42" fill="#7ec8e3" ${S}/>
          <path d="M50 94 H150 M50 108 H150" stroke="#fff" stroke-width="4" opacity=".7"/>
          <polygon points="38,82 100,40 162,82" fill="#e9c46a" ${S}/>
          <path d="M60 74 L66 82 M80 62 L86 76 M100 50 L100 70 M120 62 L114 76 M140 74 L134 82" stroke="#c9a227" stroke-width="2.5"/>
          <rect x="89" y="94" width="22" height="28" fill="#f4a261" ${S}/>
          <path d="M88 122 L112 122 L118 150 L82 150 Z" fill="#d9a066" ${S}/>
          <path d="M86 132 H114 M84 141 H116" stroke="#2b2b2b" stroke-width="2"/>`;
        break;
      case 'candy':
        g = `<rect x="45" y="76" width="110" height="74" fill="#c47a43" ${S}/>
          <polygon points="35,79 100,28 165,79" fill="#fff5f8" ${S}/>
          <path d="M42 79 Q48 90 54 79 Q60 90 66 79 Q72 90 78 79 Q84 90 90 79 Q96 90 102 79 Q108 90 114 79 Q120 90 126 79 Q132 90 138 79 Q144 90 150 79 Q156 90 160 79" fill="#fff5f8" stroke="#2b2b2b" stroke-width="2"/>
          <circle cx="68" cy="56" r="6" fill="#ef476f"/><circle cx="100" cy="46" r="6" fill="#06d6a0"/><circle cx="132" cy="56" r="6" fill="#118ab2"/>
          <circle cx="62" cy="104" r="9" fill="#ffd166" ${S}/><circle cx="138" cy="104" r="9" fill="#ff6fa8" ${S}/>
          <path d="M86 150 V116 Q100 102 114 116 V150 Z" fill="#ff6fa8" ${S}/>
          <line x1="22" y1="150" x2="22" y2="108" stroke="#fff" stroke-width="5"/><circle cx="22" cy="100" r="13" fill="#ef476f" ${S}/><path d="M14 100 Q22 90 30 100 Q22 110 16 104" fill="none" stroke="#fff" stroke-width="2.5"/>`;
        break;
      case 'castle':
        g = `<line x1="45" y1="40" x2="45" y2="18" stroke="#2b2b2b" stroke-width="3"/><polygon points="45,18 62,23 45,28" fill="#ef476f" ${S}/>
          <line x1="155" y1="40" x2="155" y2="18" stroke="#2b2b2b" stroke-width="3"/><polygon points="155,18 172,23 155,28" fill="#118ab2" ${S}/>
          <rect x="58" y="70" width="84" height="80" fill="#c3cad5" ${S}/>
          <path d="M58 70 V60 H70 V70 H82 V60 H94 V70 H106 V60 H118 V70 H130 V60 H142 V70" fill="#c3cad5" ${S}/>
          <rect x="28" y="50" width="34" height="100" fill="#b0b8c4" ${S}/><rect x="138" y="50" width="34" height="100" fill="#b0b8c4" ${S}/>
          <path d="M28 50 V40 H36 V50 H45 V40 H53 V50 H62 V40" fill="#b0b8c4" ${S}/><path d="M138 50 V40 H146 V50 H155 V40 H163 V50 H172 V40" fill="#b0b8c4" ${S}/>
          <rect x="40" y="72" width="10" height="20" rx="5" fill="#2b3a4a"/><rect x="150" y="72" width="10" height="20" rx="5" fill="#2b3a4a"/>
          <path d="M84 150 V116 A16 16 0 0 1 116 116 V150 Z" fill="#6b4226" ${S}/>
          <path d="M92 108 V150 M100 101 V150 M108 108 V150 M86 122 H114 M85 136 H115" stroke="#2b2b2b" stroke-width="2"/>`;
        break;
      case 'rocket':
        g = `<path d="M58 150 L70 116 L76 150 Z" fill="#ef476f" ${S}/><path d="M142 150 L130 116 L124 150 Z" fill="#ef476f" ${S}/>
          <path d="M100 10 Q138 48 134 150 L66 150 Q62 48 100 10 Z" fill="#f4f4f4" ${S}/>
          <path d="M100 10 Q116 24 124 42 L76 42 Q84 24 100 10 Z" fill="#ef476f" ${S}/>
          <circle cx="100" cy="72" r="14" fill="#9bd7ff" stroke="#2b2b2b" stroke-width="4"/>
          <circle cx="100" cy="72" r="5" fill="#fff" opacity=".6"/>
          <rect x="88" y="112" width="24" height="38" rx="5" fill="#118ab2" ${S}/>`;
        break;
      case 'mansion':
        g = `<rect x="20" y="62" width="160" height="88" fill="#fdf0d5" ${S}/>
          <polygon points="12,64 100,22 188,64" fill="#577590" ${S}/>
          <polygon points="66,64 100,44 134,64" fill="#fdf0d5" ${S}/>
          <rect x="30" y="74" width="18" height="18" fill="#bde0fe" ${S}/><rect x="152" y="74" width="18" height="18" fill="#bde0fe" ${S}/>
          <rect x="30" y="110" width="18" height="18" fill="#bde0fe" ${S}/><rect x="152" y="110" width="18" height="18" fill="#bde0fe" ${S}/>
          <rect x="62" y="70" width="8" height="78" fill="#fff" ${S}/><rect x="80" y="70" width="8" height="78" fill="#fff" ${S}/>
          <rect x="112" y="70" width="8" height="78" fill="#fff" ${S}/><rect x="130" y="70" width="8" height="78" fill="#fff" ${S}/>
          <rect x="90" y="112" width="20" height="38" fill="#6b4226" ${S}/><line x1="100" y1="112" x2="100" y2="150" stroke="#2b2b2b" stroke-width="2"/>
          <rect x="54" y="146" width="92" height="6" fill="#ddd" ${S}/>`;
        break;
      default: // cottage
        g = `<rect x="124" y="32" width="15" height="28" fill="#8d5a3b" ${S}/>
          <rect x="45" y="72" width="110" height="78" fill="#f6d68c" ${S}/>
          <polygon points="35,76 100,24 165,76" fill="#e4572e" ${S}/>
          <rect x="56" y="90" width="22" height="20" fill="#bde0fe" ${S}/><rect x="122" y="90" width="22" height="20" fill="#bde0fe" ${S}/>
          <path d="M67 90 V110 M56 100 H78 M133 90 V110 M122 100 H144" stroke="#2b2b2b" stroke-width="2"/>
          <rect x="87" y="106" width="26" height="44" rx="3" fill="#8b5a2b" ${S}/>
          <circle cx="107" cy="129" r="2.5" fill="#ffd166"/>
          <circle cx="38" cy="140" r="10" fill="#5cb85c" ${S}/><circle cx="162" cy="140" r="10" fill="#5cb85c" ${S}/>`;
    }
    return `<svg viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${shadow}${g}</svg>`;
  }

  function truckSVG() {
    const S = 'stroke="#2b2b2b" stroke-width="3" stroke-linejoin="round"';
    const wheel = x => `<g class="wheel"><circle cx="${x}" cy="62" r="11" fill="#2b2b2b"/><circle cx="${x}" cy="62" r="4.5" fill="#ddd"/><line x1="${x}" y1="53" x2="${x}" y2="57" stroke="#ddd" stroke-width="2"/></g>`;
    return `<svg viewBox="0 0 150 76" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="3" y="8" width="96" height="50" rx="6" fill="#ffd166" ${S}/>
      <text x="51" y="36" text-anchor="middle" font-weight="800" font-size="15" fill="#2b2b2b" font-family="Fredoka, sans-serif">KMC</text>
      <text x="51" y="49" text-anchor="middle" font-weight="700" font-size="8" fill="#2b2b2b" font-family="Fredoka, sans-serif">DELIVERY</text>
      <path d="M99 22 H124 L145 40 V58 H99 Z" fill="#ef476f" ${S}/>
      <path d="M105 28 H121 L134 40 H105 Z" fill="#bde0fe" stroke="#2b2b2b" stroke-width="2"/>
      <rect x="140" y="46" width="6" height="5" fill="#ffd166"/>
      ${wheel(30)}${wheel(120)}
    </svg>`;
  }

  // ===================== Saving =====================
  let state = null;
  const ui = { screen: 'start', tab: 'market', filter: 'All', draft: null, editing: false };

  function save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) { /* storage may be off; game still works */ }
  }
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (s && s.name && s.avatar && Array.isArray(s.inventory)) return s;
    } catch (e) { /* ignore */ }
    return null;
  }

  function addLog(s, text) {
    s.log.unshift({ text, at: Date.now() });
    s.log = s.log.slice(0, 30);
  }

  function makeListing(at = Date.now()) {
    const it = pick(ITEMS);
    const cond = randInt(0, 2);
    const fair = it.value * CONDITIONS[cond].mult;
    const price = round5(fair * rand(0.75, 1.35));
    const min = Math.min(price, round5(price * rand(0.72, 0.92)));
    return { lid: newId(), itemId: it.id, cond, price, min, seller: randInt(0, BOTS.length - 1), at };
  }

  function newGame(name, avatar) {
    const s = {
      v: 1, name, avatar, coins: START_COINS, inventory: [], selling: [], market: [],
      house: 'cottage', owned: ['cottage'], log: [],
      stats: { bought: 0, sold: 0, earned: 0, spent: 0 }, lastChore: 0, created: Date.now()
    };
    shuffle(ITEMS.map(i => i.id)).slice(0, 6).forEach(id => s.inventory.push({ uid: newId(), itemId: id, cond: randInt(0, 2) }));
    for (let i = 0; i < 12; i++) s.market.push(makeListing(Date.now() - 60000 - i * 1000));
    addLog(s, '🎉 You joined Kids Market Club with 1000 coins!');
    return s;
  }

  // ===================== Screens =====================
  function render() {
    const app = $('#app');
    if (ui.screen === 'create') app.innerHTML = createHTML();
    else if (ui.screen === 'game' && state) app.innerHTML = gameHTML();
    else app.innerHTML = startHTML();
  }

  function startHTML() {
    const inner = state
      ? `<div class="avatar-frame big" style="background:${state.avatar.bg}">${avatarSVG(state.avatar)}</div>
         <p>Welcome back, <b>${esc(state.name)}</b>! You have 🪙 <b>${state.coins}</b> coins.</p>
         <button class="btn primary big" data-act="continue">Keep playing ▶</button>
         <button class="btn ghost" data-act="restart-ask">Start a new game</button>`
      : `<button class="btn primary big" data-act="new">Make my character ▶</button>`;
    return `<div class="start"><div class="start-card card">
      <div class="logo-big">🛍️</div>
      <h1>Kids Market Club</h1>
      <p class="tag-line">Buy, sell and trade with play coins. Build your collection and pick your dream house!</p>
      ${inner}
      <p class="fine">It's just a game: the coins are pretend and the other kids in the market are friendly bots.</p>
    </div></div>`;
  }

  function optSwatches(label, key, vals) {
    const a = ui.draft.avatar;
    return `<div class="opt"><div class="opt-label">${label}</div><div class="swatches" data-group="${key}">
      ${vals.map(v => `<button class="swatch ${a[key] === v ? 'sel' : ''}" style="background:${v}" data-act="set" data-key="${key}" data-val="${v}" aria-label="${label}"></button>`).join('')}
    </div></div>`;
  }
  function optChips(label, key, vals, labels) {
    const a = ui.draft.avatar;
    return `<div class="opt"><div class="opt-label">${label}</div><div class="chips" data-group="${key}">
      ${vals.map(v => `<button class="chip ${a[key] === v ? 'sel' : ''}" data-act="set" data-key="${key}" data-val="${v}">${labels[v]}</button>`).join('')}
    </div></div>`;
  }

  function createHTML() {
    const d = ui.draft;
    return `<div class="create">
      <div class="create-preview card">
        <h2>${ui.editing ? 'Edit your character' : 'Make your character'}</h2>
        <div class="avatar-frame huge" id="preview" style="background:${d.avatar.bg}">${avatarSVG(d.avatar)}</div>
        <button class="btn yellow" data-act="randomize">🎲 Surprise me</button>
        <label class="name-label" for="name-input">Your player name</label>
        <div class="name-row">
          <input id="name-input" maxlength="16" value="${esc(d.name)}" autocomplete="off" spellcheck="false">
          <button class="btn" data-act="random-name" title="Pick a random name" aria-label="Pick a random name">🎲</button>
        </div>
        <p class="hint">Make up a fun name. Don't use your real name!</p>
        <p class="error" id="name-error"></p>
        <button class="btn primary big" data-act="create-done">${ui.editing ? 'Save ✔' : "Let's go! ▶"}</button>
        ${ui.editing ? '<button class="btn ghost" data-act="create-cancel">Cancel</button>' : ''}
      </div>
      <div class="create-options card">
        ${optSwatches('Skin', 'skin', SKINS)}
        ${optChips('Hair style', 'hair', HAIRS, HAIR_LABELS)}
        ${optSwatches('Hair color', 'hairColor', HAIR_COLORS)}
        ${optChips('Eyes', 'eyes', EYES, EYE_LABELS)}
        ${optChips('Top', 'shirt', SHIRTS, SHIRT_LABELS)}
        ${optSwatches('Top color', 'shirtColor', CLOTH_COLORS)}
        ${optChips('Bottoms', 'bottom', BOTTOMS, BOTTOM_LABELS)}
        ${optSwatches('Bottoms color', 'bottomColor', CLOTH_COLORS)}
        ${optSwatches('Shoes', 'shoeColor', CLOTH_COLORS)}
        ${optChips('Accessory', 'acc', ACCS, ACC_LABELS)}
        ${optSwatches('Accessory color', 'accColor', CLOTH_COLORS)}
        ${optSwatches('Background', 'bg', BGS)}
      </div>
    </div>`;
  }

  function choresLeft() { return Math.max(0, CHORE_COOLDOWN - (Date.now() - (state.lastChore || 0))); }
  function choresLabel() {
    const left = choresLeft();
    return left > 0 ? `🧹 Chores in ${Math.ceil(left / 1000)}s` : `🧹 Do chores +${CHORE_REWARD}`;
  }

  function gameHTML() {
    const tabs = [['market', '🛒 Market'], ['stuff', '🎒 My Stuff'], ['house', '🏠 My House']];
    let main = '';
    if (ui.tab === 'market') main = marketHTML();
    else if (ui.tab === 'stuff') main = stuffHTML();
    else main = houseHTML();
    return `
      <header class="topbar">
        <div class="brand">🛍️ <span>Kids Market Club</span></div>
        <div class="top-right">
          <button class="btn" id="chores-btn" data-act="chores" ${choresLeft() > 0 ? 'disabled' : ''}>${choresLabel()}</button>
          <div class="coins" id="coins">🪙 <b>${state.coins}</b></div>
          <button class="player-chip" data-act="edit-char" title="Edit your character">
            <span class="avatar-frame mini" style="background:${state.avatar.bg}">${avatarSVG(state.avatar, { head: true })}</span>
            <span>${esc(state.name)}</span>
          </button>
        </div>
      </header>
      <nav class="tabs">
        ${tabs.map(([k, l]) => `<button class="tab ${ui.tab === k ? 'active' : ''}" data-act="tab" data-tab="${k}">${l}${k === 'stuff' && state.selling.length ? `<span class="badge">${state.selling.length} for sale</span>` : ''}</button>`).join('')}
      </nav>
      <main class="main">${main}</main>
      <footer class="foot"><button class="linkbtn" data-act="restart-ask">Start over</button> · Coins are pretend. The other kids are bots.</footer>`;
  }

  function marketHTML() {
    const cats = ['All', ...new Set(ITEMS.map(i => i.cat))];
    const list = state.market
      .filter(l => ui.filter === 'All' || itemById(l.itemId).cat === ui.filter)
      .sort((a, b) => b.at - a.at);
    return `
      <div class="section-head"><h2>Market</h2><p>Kids are selling their stuff. Look for a great deal, or make an offer!</p></div>
      <div class="chips" style="margin-bottom:16px">
        ${cats.map(c => `<button class="chip ${ui.filter === c ? 'sel' : ''}" data-act="filter" data-cat="${c}">${c}</button>`).join('')}
      </div>
      <div class="grid">${list.map(listingCard).join('') || '<p class="empty">Nothing here right now. New things show up all the time!</p>'}</div>`;
  }

  function listingCard(l) {
    const it = itemById(l.itemId), bot = BOTS[l.seller], fair = fairPrice(l.itemId, l.cond);
    const fresh = Date.now() - l.at < 12000;
    let tags = fresh ? '<span class="tag new">New!</span>' : '';
    if (l.price <= fair * 0.85) tags += '<span class="tag deal">Great deal!</span>';
    else if (l.price >= fair * 1.25) tags += '<span class="tag pricey">Pricey</span>';
    return `<div class="item-card ${fresh ? 'fresh' : ''}">
      <div class="tags">${tags}</div>
      <div class="item-emoji">${it.emoji}</div>
      <div class="item-name">${it.name}</div>
      <div class="item-cond">${CONDITIONS[l.cond].name}</div>
      <div class="seller"><span class="avatar-frame tiny" style="background:${bot.avatar.bg}">${avatarSVG(bot.avatar, { head: true })}</span>${bot.name}</div>
      <div class="price">🪙 ${l.price}</div>
      <div class="card-actions">
        <button class="btn primary" data-act="buy" data-id="${l.lid}" ${state.coins < l.price ? 'disabled' : ''}>Buy</button>
        <button class="btn" data-act="offer" data-id="${l.lid}">Offer</button>
      </div>
    </div>`;
  }

  function stuffHTML() {
    const selling = state.selling.map(s => {
      const it = itemById(s.itemId);
      return `<div class="item-card">
        <div class="tags"><span class="tag new">For sale</span></div>
        <div class="item-emoji">${it.emoji}</div>
        <div class="item-name">${it.name}</div>
        <div class="item-cond">${CONDITIONS[s.cond].name}</div>
        <div class="price">🪙 ${s.price}</div>
        <div class="waiting">Waiting for a buyer</div>
        <div class="card-actions"><button class="btn" data-act="unlist" data-id="${s.uid}">Take it down</button></div>
      </div>`;
    }).join('');
    const inv = state.inventory.map(s => {
      const it = itemById(s.itemId);
      return `<div class="item-card">
        <div class="tags"></div>
        <div class="item-emoji">${it.emoji}</div>
        <div class="item-name">${it.name}</div>
        <div class="item-cond">${CONDITIONS[s.cond].name}</div>
        <div class="worth">Worth about 🪙 ${fairPrice(s.itemId, s.cond)}</div>
        <div class="card-actions"><button class="btn pink" data-act="sell" data-id="${s.uid}">Sell</button></div>
      </div>`;
    }).join('');
    return `
      <div class="section-head"><h2>My Stuff</h2><p>Everything you buy shows up here. Sell things to earn more coins!</p></div>
      ${state.selling.length ? `<h3>For sale (${state.selling.length})</h3><div class="grid">${selling}</div>` : ''}
      <h3>My items (${state.inventory.length})</h3>
      <div class="grid">${inv || '<p class="empty">Your backpack is empty! Visit the Market to buy something, or do chores to earn coins.</p>'}</div>`;
  }

  function houseHTML() {
    const h = houseById(state.house);
    const cards = HOUSES.map(x => {
      const owned = state.owned.includes(x.id), current = state.house === x.id;
      let btn;
      if (current) btn = '<button class="btn" disabled>You live here</button>';
      else if (owned) btn = `<button class="btn primary" data-act="move-in" data-id="${x.id}">Move in</button>`;
      else btn = `<button class="btn yellow" data-act="buy-house" data-id="${x.id}" ${state.coins < x.price ? 'disabled' : ''}>Buy for 🪙 ${x.price}</button>`;
      return `<div class="card house-card ${current ? 'current' : ''}">${houseSVG(x.id)}<b>${x.name}</b>${owned ? '<span class="hint">Owned ✔</span>' : '<span class="hint">&nbsp;</span>'}${btn}</div>`;
    }).join('');
    const log = state.log.slice(0, 15).map(l => `<li>${esc(l.text)}</li>`).join('');
    return `
      <div class="section-head"><h2>My House</h2><p>This is where your deliveries go!</p></div>
      <div class="card house-scene">
        <div class="scene-sky"><div class="sun"></div>
          <div class="scene-house">${houseSVG(h.id)}</div>
          <div class="scene-avatar">${avatarSVG(state.avatar)}</div>
          <div class="scene-ground"></div>
        </div>
        <div class="house-name">${esc(state.name)}'s ${h.name}</div>
      </div>
      <div class="stats">
        <div class="card stat"><b>🪙 ${state.coins}</b>Coins</div>
        <div class="card stat"><b>${state.inventory.length + state.selling.length}</b>Items</div>
        <div class="card stat"><b>${state.stats.bought}</b>Bought</div>
        <div class="card stat"><b>${state.stats.sold}</b>Sold</div>
        <div class="card stat"><b>${state.owned.length}/${HOUSES.length}</b>Houses</div>
      </div>
      <h3>House Shop</h3>
      <p class="hint">Houses are super cheap. Can you collect them all?</p>
      <div class="grid houses">${cards}</div>
      <h3>Recent activity</h3>
      <div class="card"><ul class="log">${log}</ul></div>`;
  }

  function updateHeader() {
    const c = $('#coins');
    if (c) c.innerHTML = `🪙 <b>${state.coins}</b>`;
    updateChores();
  }
  function updateChores() {
    const b = $('#chores-btn');
    if (!b || !state) return;
    b.textContent = choresLabel();
    b.disabled = choresLeft() > 0;
  }
  function coinBump() {
    const c = $('#coins');
    if (c && c.animate) c.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 500 });
  }

  // ===================== Pop-ups =====================
  let modalLocked = false;
  function openModal(html, opts = {}) {
    modalLocked = !!opts.locked;
    $('#modal-root').innerHTML = `<div class="modal-back"><div class="modal card ${opts.wide ? 'wide' : ''}" role="dialog" aria-modal="true">${html}</div></div>`;
  }
  function closeModal() {
    modalLocked = false;
    $('#modal-root').innerHTML = '';
  }

  function toast(html) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = html;
    $('#toasts').appendChild(t);
    setTimeout(() => t.classList.add('out'), 3400);
    setTimeout(() => t.remove(), 3900);
  }

  function priceHint(price, fair) {
    const r = price / fair;
    if (r <= 0.8) return ['fast', '⚡ Super cheap! It will sell really fast.'];
    if (r <= 1.05) return ['fair', '👍 Fair price. It should sell soon.'];
    if (r <= 1.4) return ['slow', '🤔 A bit pricey. It might take a while.'];
    return ['no', '😬 Way too high. Buyers might never bite!'];
  }

  function openSell(uid) {
    const s = state.inventory.find(x => x.uid === uid);
    if (!s) return;
    const it = itemById(s.itemId), fair = fairPrice(s.itemId, s.cond);
    const [cls, txt] = priceHint(fair, fair);
    openModal(`
      <h3>Sell your ${it.name}</h3>
      <div class="modal-item"><div class="item-emoji">${it.emoji}</div><div><b>${it.name}</b> · ${CONDITIONS[s.cond].name}<br>Worth about 🪙 ${fair}</div></div>
      <label for="sell-input"><b>Your price</b></label>
      <div class="price-row">
        <button class="btn" data-act="step" data-target="sell-input" data-step="-5">−</button>
        <input type="number" id="sell-input" value="${fair}" min="1" max="9999" data-fair="${fair}">
        <button class="btn" data-act="step" data-target="sell-input" data-step="5">+</button>
      </div>
      <div class="ph ${cls}" id="sell-hint">${txt}</div>
      <p class="hint">Lower prices sell faster. Higher prices earn more coins, but buyers might wait.</p>
      <div class="modal-actions">
        <button class="btn ghost" data-act="close-modal">Cancel</button>
        <button class="btn pink" data-act="sell-confirm" data-id="${uid}">Put it up for sale</button>
      </div>`);
  }
  function updateSellHint() {
    const inp = $('#sell-input'), box = $('#sell-hint');
    if (!inp || !box) return;
    const price = Math.max(1, parseInt(inp.value, 10) || 0);
    const [cls, txt] = priceHint(price, Number(inp.dataset.fair));
    box.className = 'ph ' + cls;
    box.textContent = txt;
  }

  function openOffer(lid) {
    const l = state.market.find(x => x.lid === lid);
    if (!l) { toast('Sorry, that one was just sold! 😮'); return; }
    const it = itemById(l.itemId), bot = BOTS[l.seller];
    const def = Math.min(state.coins, round5(l.price * 0.8));
    openModal(`
      <h3>Make an offer</h3>
      <div class="modal-item"><div class="item-emoji">${it.emoji}</div><div><b>${it.name}</b> · ${CONDITIONS[l.cond].name}<br>${bot.name} is asking 🪙 ${l.price}</div></div>
      <label for="offer-input"><b>Your offer</b></label>
      <div class="price-row">
        <button class="btn" data-act="step" data-target="offer-input" data-step="-5">−</button>
        <input type="number" id="offer-input" value="${def}" min="1" max="${l.price}">
        <button class="btn" data-act="step" data-target="offer-input" data-step="5">+</button>
      </div>
      <p class="hint">Tip: an offer that's way too low might get turned down!</p>
      <div id="offer-msg"></div>
      <div class="modal-actions">
        <button class="btn ghost" data-act="close-modal">Cancel</button>
        <button class="btn primary" data-act="offer-send" data-id="${lid}">Send offer</button>
      </div>`);
  }
  function sendOffer(lid) {
    const l = state.market.find(x => x.lid === lid);
    const box = $('#offer-msg');
    if (!l) { closeModal(); toast('Sorry, that one was just sold! 😮'); return; }
    const bot = BOTS[l.seller];
    const offer = parseInt($('#offer-input').value, 10) || 0;
    const face = `<span class="avatar-frame mini" style="background:${bot.avatar.bg}">${avatarSVG(bot.avatar, { head: true })}</span>`;
    if (offer < 1) { box.innerHTML = '<p class="error">Type how many coins you want to offer.</p>'; return; }
    if (offer > state.coins) { box.innerHTML = `<p class="error">You only have 🪙 ${state.coins} coins.</p>`; return; }
    if (offer >= l.price) { doBuy(lid, l.price); return; }
    if (offer >= l.min) {
      box.innerHTML = `<div class="speech">${face}<div><b>${bot.name}:</b> Deal! 🤝</div></div>`;
      setTimeout(() => doBuy(lid, offer), 700);
      return;
    }
    if (offer >= l.price * 0.5) {
      const counter = Math.min(l.price, Math.max(l.min, round5((offer + l.price) / 2)));
      box.innerHTML = `<div class="speech">${face}<div><b>${bot.name}:</b> Hmm, that's a little low. How about 🪙 ${counter}?
        <div class="speech-actions"><button class="btn primary" data-act="buy" data-id="${lid}" data-price="${counter}" ${state.coins < counter ? 'disabled' : ''}>OK, deal!</button></div></div></div>`;
      return;
    }
    box.innerHTML = `<div class="speech">${face}<div><b>${bot.name}:</b> No way, that's way too low! 😅</div></div>`;
  }

  // ===================== Buying and selling =====================
  function doBuy(lid, price) {
    const l = state.market.find(x => x.lid === lid);
    if (!l) { closeModal(); toast('Sorry, that one was just sold! 😮'); return; }
    price = price || l.price;
    if (state.coins < price) { toast(`You need 🪙 ${price} but you only have ${state.coins}.`); return; }
    const it = itemById(l.itemId), bot = BOTS[l.seller];
    state.market = state.market.filter(x => x !== l);
    state.coins -= price;
    state.inventory.unshift({ uid: newId(), itemId: l.itemId, cond: l.cond });
    state.stats.bought++;
    state.stats.spent += price;
    addLog(state, `🛒 You bought a ${it.name} from ${bot.name} for ${price} coins`);
    save();
    closeModal();
    render();
    playDelivery({
      emoji: it.emoji, houseId: state.house, title: 'Your order is on the way! 🚚',
      done: `Your <b>${it.name}</b> was delivered to your house! Find it in <b>My Stuff</b>.`
    });
  }

  function confirmSell(uid) {
    const s = state.inventory.find(x => x.uid === uid);
    if (!s) { closeModal(); return; }
    const price = Math.min(9999, Math.max(1, parseInt($('#sell-input').value, 10) || 0));
    state.inventory = state.inventory.filter(x => x !== s);
    state.selling.unshift({ uid: s.uid, itemId: s.itemId, cond: s.cond, price, at: Date.now() });
    addLog(state, `🏷️ You put your ${itemById(s.itemId).name} up for sale for ${price} coins`);
    save();
    closeModal();
    render();
    toast(`🏷️ Your ${itemById(s.itemId).name} is for sale! Buyers will see it soon.`);
  }

  function unlist(uid) {
    const s = state.selling.find(x => x.uid === uid);
    if (!s) return;
    state.selling = state.selling.filter(x => x !== s);
    state.inventory.unshift({ uid: s.uid, itemId: s.itemId, cond: s.cond });
    save();
    render();
  }

  function sellToBot(s) {
    const bot = pick(BOTS), it = itemById(s.itemId);
    state.selling = state.selling.filter(x => x !== s);
    state.coins += s.price;
    state.stats.sold++;
    state.stats.earned += s.price;
    addLog(state, `💰 ${bot.name} bought your ${it.name} for ${s.price} coins`);
    toast(`🎉 <b>${bot.name}</b> bought your ${it.emoji} ${it.name} for 🪙 ${s.price}!`);
  }

  function buyHouse(id) {
    const h = houseById(id);
    if (state.owned.includes(id) || state.coins < h.price) return;
    state.coins -= h.price;
    state.stats.spent += h.price;
    state.owned.push(id);
    state.house = id;
    addLog(state, `🏠 You bought the ${h.name} for ${h.price} coins`);
    save();
    render();
    playDelivery({
      emoji: '🛋️', houseId: id, title: 'Moving day! 🚚',
      done: `Welcome to your new <b>${h.name}</b>! Your couch made it. 🛋️`
    });
  }

  function moveIn(id) {
    if (!state.owned.includes(id)) return;
    state.house = id;
    addLog(state, `🏠 You moved into your ${houseById(id).name}`);
    save();
    render();
    toast(`🏠 You moved into your ${houseById(id).name}!`);
  }

  function doChores() {
    if (choresLeft() > 0) return;
    const chore = pick(CHORES);
    state.coins += CHORE_REWARD;
    state.stats.earned += CHORE_REWARD;
    state.lastChore = Date.now();
    addLog(state, `🧹 ${chore} and earned ${CHORE_REWARD} coins`);
    save();
    render();
    coinBump();
    toast(`${chore}. +${CHORE_REWARD} 🪙`);
  }

  // ===================== Delivery animation =====================
  let delivery = null;

  function confetti(scene) {
    const colors = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#7a5cff', '#ff8c42'];
    const W = scene.clientWidth, H = scene.clientHeight;
    for (let i = 0; i < 36; i++) {
      const c = document.createElement('div');
      c.className = 'confetti';
      c.style.left = rand(0, W) + 'px';
      c.style.background = pick(colors);
      scene.appendChild(c);
      const a = c.animate([
        { transform: 'translateY(0) rotate(0)', opacity: 1 },
        { transform: `translateY(${H + 20}px) translateX(${rand(-40, 40)}px) rotate(${rand(200, 720)}deg)`, opacity: 0.9 }
      ], { duration: rand(1200, 2200), delay: rand(0, 300), easing: 'ease-in' });
      a.onfinish = () => c.remove();
    }
  }

  async function playDelivery(opt) {
    openModal(`
      <h3 class="deliv-title">${opt.title}</h3>
      <div class="scene" id="scene">
        <div class="sun"></div><div class="cloud c1"></div><div class="cloud c2"></div>
        <div class="scene-house-d" id="d-house">${houseSVG(opt.houseId)}</div>
        <div class="road"></div>
        <div class="truck" id="truck">${truckSVG()}</div>
        <div class="parcel" id="parcel">📦</div>
        <div class="reveal" id="reveal">${opt.emoji}</div>
      </div>
      <p class="deliv-msg" id="deliv-msg">The delivery truck is on its way…</p>
      <div class="modal-actions">
        <button class="btn ghost" id="skip-btn" data-act="skip-delivery">Skip</button>
        <button class="btn primary hidden" id="yay-btn" data-act="close-modal">Yay! 🎉</button>
      </div>`, { locked: true, wide: true });

    const scene = $('#scene'), truck = $('#truck'), parcel = $('#parcel'), reveal = $('#reveal'), msg = $('#deliv-msg');
    const me = { anims: [], skip: false };
    delivery = me;
    const run = (el, kf, o) => {
      const a = el.animate(kf, Object.assign({ fill: 'forwards' }, o));
      me.anims.push(a);
      if (me.skip) a.finish();
      return a.finished.catch(() => {});
    };

    const W = scene.clientWidth;
    const sr = scene.getBoundingClientRect(), hr = $('#d-house').getBoundingClientRect();
    const doorX = hr.left - sr.left + hr.width / 2;
    const truckW = truck.offsetWidth;
    const stopX = Math.max(4, doorX - truckW - 30);

    // 1. Truck drives in
    truck.classList.add('driving');
    await run(truck, [{ transform: `translateX(${-truckW - 20}px)` }, { transform: `translateX(${stopX}px)` }], { duration: 1800, easing: 'cubic-bezier(.2,.7,.3,1)' });
    truck.classList.remove('driving');
    if (delivery !== me) return;
    msg.textContent = 'Dropping off your package…';

    // 2. Package hops from the truck to the front door
    const startX = stopX + truckW * 0.3, endX = doorX - 19;
    await run(parcel, [
      { transform: `translate(${startX}px, -20px) scale(.5)`, opacity: 0 },
      { transform: `translate(${startX}px, -60px) scale(1)`, opacity: 1, offset: 0.3 },
      { transform: `translate(${(startX + endX) / 2}px, -90px) scale(1)`, opacity: 1, offset: 0.6 },
      { transform: `translate(${endX}px, 0px) scale(1)`, opacity: 1 }
    ], { duration: 1200, easing: 'ease-in-out' });
    if (delivery !== me) return;

    // 3. Truck drives away, package wiggles
    truck.classList.add('driving');
    run(truck, [{ transform: `translateX(${stopX}px)` }, { transform: `translateX(${W + 40}px)` }], { duration: 1500, easing: 'ease-in' });
    msg.textContent = 'Knock knock! 📦';
    await run(parcel, [
      { transform: `translate(${endX}px, 0) rotate(0deg)`, opacity: 1 },
      { transform: `translate(${endX}px, 0) rotate(-14deg)`, opacity: 1 },
      { transform: `translate(${endX}px, 0) rotate(14deg)`, opacity: 1 },
      { transform: `translate(${endX}px, 0) rotate(-8deg)`, opacity: 1 },
      { transform: `translate(${endX}px, 0) rotate(0deg)`, opacity: 1 }
    ], { duration: 700, delay: 400 });
    if (delivery !== me) return;

    // 4. Surprise! The item pops out
    parcel.style.visibility = 'hidden';
    reveal.style.left = (endX - 8) + 'px';
    await run(reveal, [
      { transform: 'translateY(0) scale(0)', opacity: 0 },
      { transform: 'translateY(-70px) scale(1.4)', opacity: 1 }
    ], { duration: 650, easing: 'cubic-bezier(.3,1.6,.5,1)' });
    if (delivery !== me) return;
    confetti(scene);
    msg.innerHTML = opt.done;
    $('#skip-btn').classList.add('hidden');
    $('#yay-btn').classList.remove('hidden');
    modalLocked = false;
    delivery = null;
  }

  function skipDelivery() {
    if (!delivery) return;
    delivery.skip = true;
    delivery.anims.forEach(a => { try { a.finish(); } catch (e) { /* ignore */ } });
  }

  // ===================== The bots =====================
  function tick() {
    if (!state || ui.screen !== 'game') return;
    const now = Date.now();
    let marketChanged = false, sold = false;

    // Old listings sometimes get bought by other bots
    const old = state.market.filter(l => now - l.at > 90000);
    if (state.market.length > 8 && old.length && Math.random() < 0.25) {
      const gone = pick(old);
      state.market = state.market.filter(l => l !== gone);
      marketChanged = true;
    }
    // New stuff shows up
    if (state.market.length < 14 && Math.random() < 0.35) {
      state.market.push(makeListing());
      marketChanged = true;
    }
    // Bots look at your items for sale
    for (const s of state.selling.slice()) {
      if (now - s.at < 6000) continue;
      const r = s.price / fairPrice(s.itemId, s.cond);
      const chance = r <= 0.8 ? 0.55 : r <= 1.05 ? 0.25 : r <= 1.4 ? 0.08 : r <= 1.8 ? 0.02 : 0;
      if (Math.random() < chance) { sellToBot(s); sold = true; }
    }

    if (sold || marketChanged) save();
    if (sold) { render(); coinBump(); }
    else if (marketChanged && ui.tab === 'market') render();
  }

  // ===================== Clicks =====================
  function startCreate(editing) {
    ui.editing = editing;
    ui.draft = editing
      ? { name: state.name, avatar: Object.assign({}, state.avatar) }
      : { name: randomName(), avatar: randomAvatar() };
    ui.screen = 'create';
    render();
    window.scrollTo(0, 0);
  }

  function finishCreate() {
    const name = ($('#name-input').value || '').trim().replace(/\s+/g, ' ');
    const err = $('#name-error');
    if (name.length < 3) { err.textContent = 'Your name needs at least 3 letters.'; return; }
    if (!/^[A-Za-z0-9 ]+$/.test(name)) { err.textContent = 'Use only letters, numbers and spaces.'; return; }
    if (ui.editing) {
      state.name = name;
      state.avatar = ui.draft.avatar;
      save();
      ui.screen = 'game';
      render();
      toast('Looking good! ✨');
    } else {
      state = newGame(name, ui.draft.avatar);
      save();
      ui.screen = 'game';
      ui.tab = 'market';
      render();
      toast(`Welcome, <b>${esc(name)}</b>! You have 🪙 1000 coins to spend.`);
    }
    window.scrollTo(0, 0);
  }

  function setOption(key, val) {
    ui.draft.avatar[key] = val;
    const p = $('#preview');
    p.innerHTML = avatarSVG(ui.draft.avatar);
    p.style.background = ui.draft.avatar.bg;
    document.querySelectorAll(`[data-group="${key}"] [data-val]`).forEach(b => b.classList.toggle('sel', b.dataset.val === val));
  }

  function askRestart() {
    openModal(`
      <h3>Start a brand new game?</h3>
      <p>Your character, coins, items and houses will be wiped and you'll start over with 1000 coins.</p>
      <div class="modal-actions">
        <button class="btn ghost" data-act="close-modal">Keep my game</button>
        <button class="btn pink" data-act="restart">Yes, start over</button>
      </div>`);
  }

  document.addEventListener('click', e => {
    if (e.target.classList && e.target.classList.contains('modal-back')) {
      if (!modalLocked) closeModal();
      return;
    }
    const el = e.target.closest('[data-act]');
    if (!el || el.disabled) return;
    const d = el.dataset;
    switch (d.act) {
      case 'new': startCreate(false); break;
      case 'continue': ui.screen = 'game'; render(); break;
      case 'set': setOption(d.key, d.val); break;
      case 'randomize': ui.draft.name = $('#name-input').value; ui.draft.avatar = randomAvatar(); render(); break;
      case 'random-name': $('#name-input').value = randomName(); ui.draft.name = $('#name-input').value; $('#name-error').textContent = ''; break;
      case 'create-done': finishCreate(); break;
      case 'create-cancel': ui.screen = 'game'; render(); break;
      case 'edit-char': startCreate(true); break;
      case 'tab': ui.tab = d.tab; render(); break;
      case 'filter': ui.filter = d.cat; render(); break;
      case 'buy': doBuy(d.id, d.price ? Number(d.price) : 0); break;
      case 'offer': openOffer(d.id); break;
      case 'offer-send': sendOffer(d.id); break;
      case 'sell': openSell(d.id); break;
      case 'sell-confirm': confirmSell(d.id); break;
      case 'unlist': unlist(d.id); break;
      case 'buy-house': buyHouse(d.id); break;
      case 'move-in': moveIn(d.id); break;
      case 'chores': doChores(); break;
      case 'skip-delivery': skipDelivery(); break;
      case 'close-modal': closeModal(); break;
      case 'restart-ask': askRestart(); break;
      case 'restart':
        closeModal();
        try { localStorage.removeItem(SAVE_KEY); } catch (err) { /* ignore */ }
        state = null;
        startCreate(false);
        break;
      case 'step': {
        const inp = document.getElementById(d.target);
        if (!inp) break;
        const max = Number(inp.max) || 9999;
        inp.value = Math.min(max, Math.max(1, (parseInt(inp.value, 10) || 0) + Number(d.step)));
        if (d.target === 'sell-input') updateSellHint();
        break;
      }
      default: break;
    }
  });

  document.addEventListener('input', e => {
    if (e.target.id === 'name-input' && ui.draft) { ui.draft.name = e.target.value; $('#name-error').textContent = ''; }
    if (e.target.id === 'sell-input') updateSellHint();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !modalLocked && $('.modal-back')) closeModal();
    if (e.key === 'Enter' && e.target.id === 'name-input') finishCreate();
  });

  // ===================== Start! =====================
  state = load();
  render();
  setInterval(tick, TICK_MS);
  setInterval(updateChores, 1000);
})();
