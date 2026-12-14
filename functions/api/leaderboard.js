/* Kids Market Club: leaderboard.
   Runs on Cloudflare (Pages Functions) and stores scores in the D1 database bound as DB.

   GET  /api/leaderboard          -> the top players
   POST /api/leaderboard          -> save my score, then get the top players and my rank
   DELETE /api/leaderboard        -> remove my score (used when a player starts a new game)

   Each player has a secret random id that only their own browser knows, so nobody can
   change someone else's score. The id is never sent back out. */

const TOP = 25;
const MAX_COINS = 1000000;
const NEW_PLAYER_MAX = 5000;     // a brand-new entry can't start with a huge number of coins
const GAIN_PER_MINUTE = 3000;    // coins can only go up this fast between saves
const GAIN_ALLOWANCE = 2000;
const FORGET_AFTER_DAYS = 90;    // players who haven't played in this long drop off

// The only character options the game has. Anything else is refused.
const SKINS = ['#ffe0c7', '#f9cfa6', '#eab48b', '#d39a6a', '#b57a4f', '#8d5a3b', '#6b4226', '#4a2c1a'];
const HAIR_COLORS = ['#2b1b12', '#5a3825', '#8b5a2b', '#c68642', '#e8c07a', '#d9532b', '#f2f2f2', '#7a5cff', '#ff6fa8', '#3fb6a8'];
const CLOTH_COLORS = ['#ef476f', '#ff8c42', '#ffd166', '#06d6a0', '#118ab2', '#7a5cff', '#2b2d42', '#f2f2f2', '#ff6fa8', '#8d99ae'];
const BGS = ['#ffe5ec', '#fff1c1', '#d8f3dc', '#d6ecff', '#e9e0ff', '#ffe0c2', '#e0f7f4', '#f1f1f1'];
const ALLOWED = {
  skin: SKINS, hair: ['short', 'spiky', 'long', 'curly', 'ponytail', 'buns', 'afro', 'none'], hairColor: HAIR_COLORS,
  eyes: ['normal', 'happy', 'wink'], shirt: ['tee', 'stripes', 'hoodie', 'jacket'], shirtColor: CLOTH_COLORS,
  bottom: ['pants', 'shorts', 'skirt'], bottomColor: CLOTH_COLORS, shoeColor: CLOTH_COLORS,
  acc: ['none', 'glasses', 'sunglasses', 'cap', 'beanie', 'crown', 'headphones', 'bow'], accColor: CLOTH_COLORS, bg: BGS
};

// Words that can't be part of a name on the leaderboard. Checked after removing spaces
// and swapping look-alike numbers (0 -> o, 1 -> i, 3 -> e, 4 -> a, 5 -> s, 7 -> t, 8 -> b).
const BLOCKED = ['fuck', 'fuk', 'shit', 'bitch', 'btch', 'cunt', 'dick', 'cock', 'pussy', 'penis', 'vagina', 'boob', 'tits',
  'sex', 'porn', 'nude', 'naked', 'slut', 'whore', 'bastard', 'asshole', 'butthole', 'piss', 'fag', 'nigg', 'retard', 'spaz',
  'nazi', 'hitler', 'kkk', 'murder', 'suicide', 'weed', 'cocaine', 'stupid', 'idiot', 'loser', 'ugly', 'fatso', 'wtf', 'stfu',
  'poop', 'damn'];
// Real words that happen to contain a blocked word
const ALLOWED_WORDS = ['peacock', 'cockatoo', 'cockatiel', 'dickens', 'scunthorpe', 'essex', 'sussex'];

export function nameAllowed(name) {
  if (typeof name !== 'string') return false;
  const clean = name.trim().replace(/\s+/g, ' ');
  if (clean !== name || name.length < 3 || name.length > 16 || !/^[A-Za-z0-9 ]+$/.test(name)) return false;
  let lower = name.toLowerCase().replace(/\s+/g, '');
  for (const w of ALLOWED_WORDS) lower = lower.split(w).join('_');
  const flat = lower
    .replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's').replace(/7/g, 't').replace(/8/g, 'b');
  const plain = lower.replace(/[0-9]/g, '');
  return !BLOCKED.some(w => flat.includes(w) || plain.includes(w));
}

function cleanAvatar(a) {
  if (!a || typeof a !== 'object' || Array.isArray(a)) return null;
  const out = {};
  for (const key of Object.keys(ALLOWED)) {
    if (!ALLOWED[key].includes(a[key])) return null;
    out[key] = a[key];
  }
  return out;
}

const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }
});

async function topPlayers(db) {
  const { results } = await db.prepare(
    'SELECT name, coins, houses, avatar FROM players ORDER BY coins DESC, updated ASC LIMIT ?'
  ).bind(TOP).all();
  const total = await db.prepare('SELECT COUNT(*) AS n FROM players').first();
  return {
    total: total ? total.n : 0,
    top: results.map(r => ({ name: r.name, coins: r.coins, houses: r.houses, avatar: JSON.parse(r.avatar) }))
  };
}

async function readBody(request) {
  const text = await request.text();
  if (text.length > 2000) return null;
  try { return JSON.parse(text); } catch (e) { return null; }
}

const goodId = id => typeof id === 'string' && /^[a-z0-9]{24,40}$/.test(id);

export async function onRequestGet({ env }) {
  if (!env.DB) return json({ error: 'not-ready' }, 503);
  return json(await topPlayers(env.DB));
}

export async function onRequestPost({ request, env }) {
  const db = env.DB;
  if (!db) return json({ error: 'not-ready' }, 503);
  const b = await readBody(request);
  if (!b || !goodId(b.id)) return json({ error: 'bad-request' }, 400);
  if (!nameAllowed(b.name)) return json({ error: 'name' }, 400);
  const avatar = cleanAvatar(b.avatar);
  if (!avatar) return json({ error: 'bad-request' }, 400);
  const coins = Number(b.coins), houses = Number(b.houses);
  if (!Number.isInteger(coins) || coins < 0 || coins > MAX_COINS) return json({ error: 'bad-request' }, 400);
  if (!Number.isInteger(houses) || houses < 1 || houses > 10) return json({ error: 'bad-request' }, 400);

  const now = Date.now();
  const old = await db.prepare('SELECT coins, updated FROM players WHERE id = ?').bind(b.id).first();
  // Coins can only grow as fast as the game allows, so a typed-in giant number is refused.
  const limit = old
    ? old.coins + GAIN_ALLOWANCE + GAIN_PER_MINUTE * Math.max(0, now - old.updated) / 60000
    : NEW_PLAYER_MAX;
  if (coins > limit) return json({ error: 'too-fast' }, 400);

  await db.prepare(
    `INSERT INTO players (id, name, coins, houses, avatar, updated) VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET name = excluded.name, coins = excluded.coins, houses = excluded.houses,
       avatar = excluded.avatar, updated = excluded.updated`
  ).bind(b.id, b.name, coins, houses, JSON.stringify(avatar), now).run();

  // Now and then, tidy away players who stopped playing long ago
  if (Math.random() < 0.02) {
    await db.prepare('DELETE FROM players WHERE updated < ?').bind(now - FORGET_AFTER_DAYS * 86400000).run();
  }

  const board = await topPlayers(db);
  const ahead = await db.prepare(
    'SELECT COUNT(*) AS n FROM players WHERE coins > ? OR (coins = ? AND updated < ?)'
  ).bind(coins, coins, now).first();
  return json({ ...board, you: { rank: (ahead ? ahead.n : 0) + 1, name: b.name, coins } });
}

export async function onRequestDelete({ request, env }) {
  if (!env.DB) return json({ error: 'not-ready' }, 503);
  const b = await readBody(request);
  if (!b || !goodId(b.id)) return json({ error: 'bad-request' }, 400);
  await env.DB.prepare('DELETE FROM players WHERE id = ?').bind(b.id).run();
  return json({ ok: true });
}
