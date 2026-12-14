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
  const LEADERBOARD_URL = '/api/leaderboard';
  const SYNC_EVERY = 15000;      // send your coins to the leaderboard at most this often

  // ===================== Game data =====================
  // Each item's picture comes from item-art.js (matched by id). A new item without a picture shows its emoji.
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

  // ===================== Pictures =====================
  // The character, houses and truck are drawn in art.js. The item pictures are in item-art.js.
  const { avatarSVG, houseSVG, truckSVG, backdropSVG } = window.KMCArt;
  const ART = window.KMC_ITEM_ART || {};
  // Picture for an item. If an item has no picture yet, its emoji is used instead.
  const itemArt = it => ART[it.id] || `<span class="emoji-art">${it.emoji}</span>`;
  const icon = name => `<span class="ico">${ART[name] || ''}</span>`;
  const COIN = icon('coin');

  // ===================== Name check =====================
  // The same word check the leaderboard uses (functions/api/leaderboard.js). Keep the two lists matching.
  const BLOCKED = ['fuck', 'fuk', 'shit', 'bitch', 'btch', 'cunt', 'dick', 'cock', 'pussy', 'penis', 'vagina', 'boob', 'tits',
    'sex', 'porn', 'nude', 'naked', 'slut', 'whore', 'bastard', 'asshole', 'butthole', 'piss', 'fag', 'nigg', 'retard', 'spaz',
    'nazi', 'hitler', 'kkk', 'murder', 'suicide', 'weed', 'cocaine', 'stupid', 'idiot', 'loser', 'ugly', 'fatso', 'wtf', 'stfu',
    'poop', 'damn'];
  const ALLOWED_WORDS = ['peacock', 'cockatoo', 'cockatiel', 'dickens', 'scunthorpe', 'essex', 'sussex'];
  function nameIsKind(name) {
    let lower = name.toLowerCase().replace(/\s+/g, '');
    for (const w of ALLOWED_WORDS) lower = lower.split(w).join('_');
    const flat = lower.replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's').replace(/7/g, 't').replace(/8/g, 'b');
    const plain = lower.replace(/[0-9]/g, '');
    return !BLOCKED.some(w => flat.includes(w) || plain.includes(w));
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
      if (s && s.name && s.avatar && Array.isArray(s.inventory)) {
        if (!s.pid) s.pid = playerId(); // games saved before the leaderboard existed
        return s;
      }
    } catch (e) { /* ignore */ }
    return null;
  }

  // A secret random id so the leaderboard knows which score is yours
  function playerId() {
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    const bytes = new Uint8Array(28);
    (window.crypto || {}).getRandomValues ? crypto.getRandomValues(bytes) : bytes.forEach((_, i) => { bytes[i] = Math.random() * 256; });
    return Array.from(bytes, b => chars[b % chars.length]).join('');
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
      v: 1, pid: playerId(), name, avatar, coins: START_COINS, inventory: [], selling: [], market: [],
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
         <p>Welcome back, <b>${esc(state.name)}</b>! You have ${COIN} <b>${state.coins}</b> coins.</p>
         <button class="btn primary big" data-act="continue">Keep playing ▶</button>
         <button class="btn ghost" data-act="restart-ask">Start a new game</button>`
      : `<button class="btn primary big" data-act="new">Make my character ▶</button>`;
    return `<div class="start"><div class="start-card card">
      <div class="logo-big">${ART.logo || '🛍️'}</div>
      <h1>Kids Market Club</h1>
      <p class="tag-line">Buy, sell and trade with play coins. Build your collection and pick your dream house!</p>
      ${inner}
      <p class="fine">It's just a game: the coins are pretend and the kids selling in the Market are friendly bots. The leaderboard shows real players by their made-up names.</p>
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
        <p class="hint">Make up a fun name. Don't use your real name! Your player name shows on the leaderboard.</p>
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
    return left > 0 ? `${icon('broom')} Chores in ${Math.ceil(left / 1000)}s` : `${icon('broom')} Do chores +${CHORE_REWARD}`;
  }

  function gameHTML() {
    const tabs = [['market', `${icon('cart')} Market`], ['stuff', `${icon('backpack')} My Stuff`], ['house', `${icon('house')} My House`], ['leaders', `${icon('trophy')} Leaders`]];
    let main = '';
    if (ui.tab === 'market') main = marketHTML();
    else if (ui.tab === 'stuff') main = stuffHTML();
    else if (ui.tab === 'leaders') main = leadersHTML();
    else main = houseHTML();
    return `
      <header class="topbar">
        <div class="brand">${icon('logo')} <span>Kids Market Club</span></div>
        <div class="top-right">
          <button class="btn" id="chores-btn" data-act="chores" ${choresLeft() > 0 ? 'disabled' : ''}>${choresLabel()}</button>
          <div class="coins" id="coins">${COIN} <b>${state.coins}</b></div>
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
      <footer class="foot"><button class="linkbtn" data-act="restart-ask">Start over</button> · Coins are pretend. The kids in the Market are bots. · Item pictures by <a href="https://github.com/jdecked/twemoji" target="_blank" rel="noopener">Twemoji</a> (CC-BY 4.0)</footer>`;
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
      <div class="item-art">${itemArt(it)}</div>
      <div class="item-name">${it.name}</div>
      <div class="item-cond">${CONDITIONS[l.cond].name}</div>
      <div class="seller"><span class="avatar-frame tiny" style="background:${bot.avatar.bg}">${avatarSVG(bot.avatar, { head: true })}</span>${bot.name}</div>
      <div class="price">${COIN} ${l.price}</div>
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
        <div class="item-art">${itemArt(it)}</div>
        <div class="item-name">${it.name}</div>
        <div class="item-cond">${CONDITIONS[s.cond].name}</div>
        <div class="price">${COIN} ${s.price}</div>
        <div class="waiting">Waiting for a buyer</div>
        <div class="card-actions"><button class="btn" data-act="unlist" data-id="${s.uid}">Take it down</button></div>
      </div>`;
    }).join('');
    const inv = state.inventory.map(s => {
      const it = itemById(s.itemId);
      return `<div class="item-card">
        <div class="tags"></div>
        <div class="item-art">${itemArt(it)}</div>
        <div class="item-name">${it.name}</div>
        <div class="item-cond">${CONDITIONS[s.cond].name}</div>
        <div class="worth">Worth about ${COIN} ${fairPrice(s.itemId, s.cond)}</div>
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
      else btn = `<button class="btn yellow" data-act="buy-house" data-id="${x.id}" ${state.coins < x.price ? 'disabled' : ''}>Buy for ${COIN} ${x.price}</button>`;
      return `<div class="card house-card ${current ? 'current' : ''}">${houseSVG(x.id)}<b>${x.name}</b>${owned ? '<span class="hint">Owned ✔</span>' : '<span class="hint">&nbsp;</span>'}${btn}</div>`;
    }).join('');
    const log = state.log.slice(0, 15).map(l => `<li>${esc(l.text)}</li>`).join('');
    return `
      <div class="section-head"><h2>My House</h2><p>This is where your deliveries go!</p></div>
      <div class="card house-scene">
        <div class="scene-sky">${backdropSVG()}<div class="cloud c1"></div><div class="cloud c2"></div>
          <div class="scene-house">${houseSVG(h.id)}</div>
          <div class="scene-avatar">${avatarSVG(state.avatar)}</div>
          <div class="scene-ground"></div>
        </div>
        <div class="house-name">${esc(state.name)}'s ${h.name}</div>
      </div>
      <div class="stats">
        <div class="card stat"><b>${COIN} ${state.coins}</b>Coins</div>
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
    if (c) c.innerHTML = `${COIN} <b>${state.coins}</b>`;
    updateChores();
  }
  function updateChores() {
    const b = $('#chores-btn');
    if (!b || !state) return;
    const label = choresLabel();
    if (b.innerHTML !== label) b.innerHTML = label;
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
      <div class="modal-item"><div class="item-art">${itemArt(it)}</div><div><b>${it.name}</b> · ${CONDITIONS[s.cond].name}<br>Worth about ${COIN} ${fair}</div></div>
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
      <div class="modal-item"><div class="item-art">${itemArt(it)}</div><div><b>${it.name}</b> · ${CONDITIONS[l.cond].name}<br>${bot.name} is asking ${COIN} ${l.price}</div></div>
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
    if (offer > state.coins) { box.innerHTML = `<p class="error">You only have ${COIN} ${state.coins} coins.</p>`; return; }
    if (offer >= l.price) { doBuy(lid, l.price); return; }
    if (offer >= l.min) {
      box.innerHTML = `<div class="speech">${face}<div><b>${bot.name}:</b> Deal! 🤝</div></div>`;
      setTimeout(() => doBuy(lid, offer), 700);
      return;
    }
    if (offer >= l.price * 0.5) {
      const counter = Math.min(l.price, Math.max(l.min, round5((offer + l.price) / 2)));
      box.innerHTML = `<div class="speech">${face}<div><b>${bot.name}:</b> Hmm, that's a little low. How about ${COIN} ${counter}?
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
    if (state.coins < price) { toast(`You need ${COIN} ${price} but you only have ${state.coins}.`); return; }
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
      art: itemArt(it), houseId: state.house, title: 'Your order is on the way! 🚚',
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
    toast(`🎉 <b>${bot.name}</b> bought your ${it.name} for ${COIN} ${s.price}!`);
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
      art: ART.couch || '🛋️', houseId: id, title: 'Moving day! 🚚',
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
    toast(`${chore}. +${CHORE_REWARD} ${COIN}`);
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
        ${backdropSVG()}<div class="cloud c1"></div><div class="cloud c2"></div>
        <div class="scene-house-d" id="d-house">${houseSVG(opt.houseId)}</div>
        <div class="road"></div>
        <div class="truck" id="truck">${truckSVG()}</div>
        <div class="parcel" id="parcel">${ART.package || '📦'}</div>
        <div class="reveal" id="reveal">${opt.art}</div>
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
    reveal.style.left = (endX - 17) + 'px';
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
    sendScore(false);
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

  // ===================== Leaderboard =====================
  // Your player name, character, coins and number of houses are sent to the leaderboard.
  // Nothing else about you is sent.
  const board = { status: 'idle', data: null, lastSent: 0, lastSig: '', sending: false, nameRefused: false };
  const ALLOWED_AVATAR = {
    skin: SKINS, hair: HAIRS, hairColor: HAIR_COLORS, eyes: EYES, shirt: SHIRTS, shirtColor: CLOTH_COLORS,
    bottom: BOTTOMS, bottomColor: CLOTH_COLORS, shoeColor: CLOTH_COLORS, acc: ACCS, accColor: CLOTH_COLORS, bg: BGS
  };
  // Only draw characters made from the game's own options
  function safeAvatar(a) {
    if (!a || typeof a !== 'object') return null;
    for (const k of Object.keys(ALLOWED_AVATAR)) if (!ALLOWED_AVATAR[k].includes(a[k])) return null;
    return a;
  }
  const online = () => location.protocol.startsWith('http');
  const scoreSig = () => [state.name, state.coins, state.owned.length, JSON.stringify(state.avatar)].join('|');

  async function sendScore(force) {
    if (!state || !online() || board.sending) return null;
    const sig = scoreSig();
    if (!force && (sig === board.lastSig || Date.now() - board.lastSent < SYNC_EVERY)) return null;
    board.sending = true;
    try {
      const res = await fetch(LEADERBOARD_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id: state.pid, name: state.name, coins: state.coins, houses: state.owned.length, avatar: state.avatar })
      });
      board.lastSent = Date.now();
      const data = await res.json().catch(() => null);
      if (res.ok && data && data.top) {
        board.lastSig = sig;
        board.nameRefused = false;
        return data;
      }
      if (data && data.error === 'name') board.nameRefused = true;
      board.lastSig = sig; // don't keep re-sending a score that was refused
      return null;
    } catch (e) {
      return null;
    } finally {
      board.sending = false;
    }
  }

  async function loadBoard() {
    board.status = 'loading';
    if (ui.tab === 'leaders') render();
    let data = await sendScore(true);
    if (!data && online()) {
      try {
        const res = await fetch(LEADERBOARD_URL);
        if (res.ok) data = await res.json();
      } catch (e) { /* offline */ }
    }
    board.data = data;
    board.status = data && data.top ? 'ready' : 'error';
    if (ui.tab === 'leaders' && ui.screen === 'game') render();
  }

  function removeFromBoard(pid) {
    if (!pid || !online()) return;
    fetch(LEADERBOARD_URL, { method: 'DELETE', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: pid }) }).catch(() => {});
  }

  function leadersHTML() {
    const head = `<div class="section-head"><h2>Leaderboard</h2><p>Who has the most coins? Everyone playing Kids Market Club is on here.</p></div>`;
    if (board.status === 'loading' && !board.data) return head + '<div class="card lb-empty">Loading the leaderboard…</div>';
    if (board.status === 'error' || !board.data) {
      return head + `<div class="card lb-empty">The leaderboard can't load right now.<br><button class="btn" data-act="lb-refresh" style="margin-top:12px">Try again</button></div>`;
    }
    const d = board.data, you = d.you;
    const medal = r => r === 1 ? icon('gold') : r === 2 ? icon('silver') : r === 3 ? icon('bronze') : `<span class="lb-num">${r}</span>`;
    let youShown = false;
    const rows = d.top.map((p, i) => {
      const rank = i + 1;
      const isYou = you && rank === you.rank && p.name === you.name && p.coins === you.coins;
      if (isYou) youShown = true;
      const av = safeAvatar(p.avatar);
      return `<li class="lb-row ${isYou ? 'me' : ''} ${rank <= 3 ? 'podium' : ''}">
        <span class="lb-rank">${medal(rank)}</span>
        <span class="avatar-frame mini" style="background:${av ? av.bg : '#f1f1f1'}">${av ? avatarSVG(av, { head: true }) : ''}</span>
        <span class="lb-name">${esc(p.name)}${isYou ? ' <span class="lb-you">You!</span>' : ''}</span>
        <span class="lb-houses" title="Houses">${icon('house')} ${Number(p.houses) || 1}</span>
        <span class="lb-coins">${COIN} ${Number(p.coins) || 0}</span>
      </li>`;
    }).join('');
    let yourRow = '';
    if (you && !youShown) {
      yourRow = `<li class="lb-gap">⋯</li><li class="lb-row me">
        <span class="lb-rank"><span class="lb-num">${you.rank}</span></span>
        <span class="avatar-frame mini" style="background:${state.avatar.bg}">${avatarSVG(state.avatar, { head: true })}</span>
        <span class="lb-name">${esc(state.name)} <span class="lb-you">You!</span></span>
        <span class="lb-houses">${icon('house')} ${state.owned.length}</span>
        <span class="lb-coins">${COIN} ${you.coins}</span></li>`;
    }
    let note = '';
    if (board.nameRefused) note = `<p class="ph no">Your player name can't go on the leaderboard. <button class="linkbtn" data-act="edit-char">Pick a new name</button> to join in!</p>`;
    else if (!you) note = `<p class="hint">Your score couldn't be added just now. It'll try again in a moment.</p>`;
    return head + note + `
      <div class="card lb-card"><ol class="lb-list">${rows || '<li class="lb-empty">Nobody is on the leaderboard yet. You could be first!</li>'}${yourRow}</ol></div>
      <p class="hint lb-foot">${d.total} player${d.total === 1 ? '' : 's'} so far · <button class="linkbtn" data-act="lb-refresh">Refresh</button> · Only player names, characters and coins are shown.</p>`;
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
    if (!nameIsKind(name)) { err.textContent = "That name isn't allowed. Try a different one!"; return; }
    if (ui.editing) {
      state.name = name;
      state.avatar = ui.draft.avatar;
      save();
      ui.screen = 'game';
      render();
      toast('Looking good! ✨');
      sendScore(true).then(data => { if (data) { board.data = data; board.status = 'ready'; if (ui.tab === 'leaders') render(); } });
    } else {
      state = newGame(name, ui.draft.avatar);
      save();
      sendScore(true);
      ui.screen = 'game';
      ui.tab = 'market';
      render();
      toast(`Welcome, <b>${esc(name)}</b>! You have ${COIN} 1000 coins to spend.`);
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
      case 'tab': ui.tab = d.tab; render(); if (d.tab === 'leaders') loadBoard(); window.scrollTo(0, 0); break;
      case 'lb-refresh': loadBoard(); break;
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
        if (state) removeFromBoard(state.pid);
        board.data = null; board.lastSig = ''; board.status = 'idle';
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
