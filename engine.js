// Motor de Semilla a Semilla: reglas, bot y generador, sin DOM (se prueba con node test.js).
// Tablero b[BN] (BW×BH): null libre, {c,t} planta de la cadena c en la fase t, {c,t,ice} congelada, {box,c,t} caja cerrada,
// {weed} maleza, {rock} piedra, {gen:k} generador k. Arrastrar una planta sobre otra igual las funde en la fase siguiente.
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a;
  t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 } }

const BW = 7, BH = 8, BN = BW * BH;
// cadenas: nombre y dibujo (kinds, los pinta game.js) de cada fase; calabaza y manzano (4, 5) solo desde el mundo 4
const CHAINS = [
  { id: 'tomate', names: ['Semillas de tomate', 'Tomatera', 'Flor de tomate', 'Tomate maduro'], kinds: ['seed', 'bush', 'flower', 'fruit'] },
  { id: 'fresa', names: ['Semillas de fresa', 'Mata de fresa', 'Flor de fresa', 'Fresa'], kinds: ['seed', 'bush', 'flower', 'fruit'] },
  { id: 'girasol', names: ['Pipas', 'Brote de girasol', 'Capullo', 'Girasol'], kinds: ['seed', 'sprout', 'bud', 'fruit'] },
  { id: 'zanahoria', names: ['Semillas de zanahoria', 'Brote de zanahoria', 'Hojas de zanahoria', 'Zanahoria pequeña', 'Zanahoria'], kinds: ['seed', 'sprout', 'leaves', 'fruitS', 'fruit'] },
  { id: 'calabaza', names: ['Pepitas de calabaza', 'Brote de calabaza', 'Mata de calabaza', 'Flor de calabaza', 'Calabaza verde', 'Calabaza'], kinds: ['seed', 'sprout', 'bush', 'flower', 'fruitS', 'fruit'] },
  { id: 'manzano', names: ['Pepitas de manzana', 'Brote de manzano', 'Arbolito', 'Manzano', 'Flor de manzano', 'Manzana verde', 'Manzana roja'], kinds: ['seed', 'sprout', 'sapling', 'tree', 'flower', 'fruitS', 'fruit'] },
  { id: 'pimiento', names: ['Semillas de pimiento', 'Brote de pimiento', 'Flor de pimiento', 'Pimiento'], kinds: ['seed', 'sprout', 'flower', 'fruit'] },
  { id: 'berenjena', names: ['Semillas de berenjena', 'Mata de berenjena', 'Flor de berenjena', 'Berenjena'], kinds: ['seed', 'bush', 'flower', 'fruit'] },
];
const chainLen = c => CHAINS[c].names.length;
const NEIGHBORS = ['Rosa', 'Paco', 'Lucía', 'Julián', 'Carmen', 'Mati', 'Andrés', 'Pili', 'Tomás', 'Encarna', 'Nieves', 'Ramón',
  'Maruja', 'Fermín', 'Concha', 'Benito', 'Amparo', 'Félix', 'Rocío', 'Eusebio', 'Lola', 'Jacinto', 'Merche']; // 23: ver makeLevel

const isItem = o => !!o && o.c >= 0 && !o.box;
const canDrag = o => isItem(o) && !o.ice;
const nb = i => { const x = i % BW, y = (i / BW) | 0, out = [];
  if (x > 0) out.push(i - 1); if (x < BW - 1) out.push(i + 1); if (y > 0) out.push(i - BW); if (y < BH - 1) out.push(i + BW); return out };
const freeCount = st => st.b.reduce((n, o) => n + !o, 0);
function rand(st) { st.rs = (st.rs + 0x6D2B79F5) >>> 0; let t = st.rs; // azar guardado en el estado: el bot y la partida ven lo mismo
  t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 }
const clone = st => ({ ...st, b: st.b.map(o => o && { ...o }), orders: st.orders.map(o => ({ ...o, need: o.need.map(x => ({ ...x })) })) });

// pedidos: solo se ven (y se pueden entregar) los primeros st.vis sin terminar
function visible(st) { const out = []; for (let k = 0; k < st.orders.length && out.length < st.vis; k++) if (!st.orders[k].done) out.push(k); return out }
const won = st => st.orders.every(o => o.done);
// mayor fase que aún pide algún vecino de la cadena c (-1 = ninguna)
const maxT = (st, c) => st.orders.reduce((m, o) => o.done ? m : o.need.reduce((m2, x) => x.c === c && x.n > 0 ? Math.max(m2, x.t) : m2, m), -1);
// semillas que faltan de la cadena c (una planta de fase t vale 2^t semillas), descontando lo útil que ya hay en el tablero
function seedsLeft(st, c) {
  const top = maxT(st, c); if (top < 0) return 0;
  let need = 0; for (const o of st.orders) if (!o.done) for (const x of o.need) if (x.c === c) need += x.n << x.t;
  for (const o of st.b) if (o && o.c === c && o.t <= top) need -= 1 << o.t;
  return Math.max(0, need);
}
const orderFor = (st, c, t, k = -1) => visible(st).find(j => (k < 0 || j === k) && st.orders[j].need.some(x => x.c === c && x.t === t && x.n > 0)) ?? -1;
const deliverable = st => st.b.findIndex(o => canDrag(o) && orderFor(st, o.c, o.t) >= 0);

// ---- las acciones (las usan igual la interfaz y el bot) ----
const mergeable = (st, a, b) => a !== b && canDrag(st.b[a]) && isItem(st.b[b]) && st.b[a].c === st.b[b].c && st.b[a].t === st.b[b].t && st.b[b].t < chainLen(st.b[b].c) - 1;
// fundir a sobre b: b sube de fase (y se descongela); al lado de b se quita la maleza, se abren las cajas y se derrite el hielo
function merge(st, a, b) {
  if (!mergeable(st, a, b)) return null;
  const o = st.b[b], r = { c: o.c, t: o.t + 1, weeds: 0, boxes: 0, thaw: o.ice ? 1 : 0 };
  st.b[b] = { c: o.c, t: o.t + 1 }; st.b[a] = null;
  for (const j of nb(b)) { const q = st.b[j]; if (!q) continue;
    if (q.weed) { st.b[j] = null; r.weeds++ } else if (q.box) { st.b[j] = { c: q.c, t: q.t }; r.boxes++ } else if (q.ice) { delete q.ice; r.thaw++ } }
  return r;
}
// mover una planta a una casilla libre
function move(st, a, b) { if (a === b || !canDrag(st.b[a]) || st.b[b] !== null) return false; st.b[b] = st.b[a]; st.b[a] = null; return true }
// entregar la planta de la casilla i al pedido k (o al primero visible que la quiera). Devuelve el pedido o -1.
function deliver(st, i, k = -1) {
  const o = st.b[i]; if (!canDrag(o)) return -1;
  const j = orderFor(st, o.c, o.t, k); if (j < 0) return -1;
  const ord = st.orders[j]; ord.need.find(x => x.c === o.c && x.t === o.t && x.n > 0).n--; st.b[i] = null;
  if (ord.need.every(x => !x.n)) ord.done = true;
  return j;
}
// casilla libre más cercana al generador (empate: la de menor índice)
function nearestFree(st, i) { let best = -1, bd = 99;
  st.b.forEach((o, j) => { if (o) return; const d = Math.abs(j % BW - i % BW) + Math.abs(((j / BW) | 0) - ((i / BW) | 0)); if (d < bd) { bd = d; best = j } }); return best }
// tocar el generador k: gasta un toque y suelta una planta (de la cadena que más falta, con azar) en la casilla libre más cercana.
// Con la regla «la maleza crece», cada st.grow toques brota una mala hierba en una casilla libre.
function tapGen(st, k) {
  const g = st.gens[k]; st.sprout = -1; if (!g || st.energy <= 0) return -1;
  const i = nearestFree(st, g.i); if (i < 0) return -1;
  const ws = g.ch.map(c => seedsLeft(st, c)), tot = ws.reduce((a, b) => a + b, 0); let x = rand(st) * (tot || g.ch.length), q = 0;
  if (tot) { while (q < ws.length - 1 && x >= ws[q]) x -= ws[q++] } else q = Math.floor(x);
  st.b[i] = { c: g.ch[q], t: g.lv }; st.energy--; st.taps = (st.taps || 0) + 1;
  if (st.grow && st.taps % st.grow === 0) { const fr = st.b.map((o, j) => o ? -1 : j).filter(j => j >= 0);
    if (fr.length) { st.sprout = fr[Math.floor(rand(st) * fr.length)]; st.b[st.sprout] = { weed: 1 } } }
  return i;
}
// todas las parejas que se pueden fundir: [la que se arrastra, la que recibe]
function pairs(st) {
  const g = new Map(), out = [];
  st.b.forEach((o, i) => { if (isItem(o) && o.t < chainLen(o.c) - 1) { const key = o.c * 10 + o.t; if (!g.has(key)) g.set(key, []); g.get(key).push(i) } });
  for (const ix of g.values()) for (const a of ix) if (!st.b[a].ice) for (const b of ix) if (a !== b) out.push([a, b]);
  return out;
}
// la mejor pareja: primero las que acercan a un pedido (fase baja antes); las demás solo si any o si falta sitio.
// Mejor aún si junto a la casilla que recibe hay maleza, cajas o hielo.
function bestMerge(st, any = false) {
  const tight = any || freeCount(st) <= 3; let best = null, bs = -1;
  for (const [a, b] of pairs(st)) { const o = st.b[b], useful = o.t < maxT(st, o.c);
    if (!useful && !tight) continue;
    const s = (useful ? 100 - o.t * 4 : 10) + nb(b).reduce((n, j) => n + (st.b[j] && (st.b[j].weed || st.b[j].box || st.b[j].ice) ? 3 : 0), 0) + (o.ice ? 3 : 0);
    if (s > bs) { bs = s; best = [a, b] } }
  return best;
}
const hint = st => bestMerge(st, true);
const canTap = st => st.energy > 0 && st.gens.length > 0 && st.b.includes(null);
// sin nada que hacer: ni parejas, ni entregas, ni toques (sin toques o sin sitio)
const stuck = st => !pairs(st).length && deliverable(st) < 0 && !canTap(st);

// el bot: entrega en cuanto puede, funde lo útil y, si no, toca el generador que más falta hace
function bot(st0, maxSteps = 900) {
  const s = clone(st0), acts = []; s.energy = 1e9; s.taps = 0;
  for (let n = 0; n < maxSteps && !won(s); n++) {
    const i = deliverable(s); if (i >= 0) { deliver(s, i); acts.push(['d', i]); continue }
    let p = bestMerge(s); if (p) { merge(s, ...p); acts.push(['m', ...p]); continue }
    const ks = s.gens.map((g, k) => [k, g.ch.reduce((a, c) => a + seedsLeft(s, c) + (maxT(s, c) >= 0 ? .5 : 0), 0)]).filter(x => x[1] > 0).sort((x, y) => y[1] - x[1]);
    if (ks.length && tapGen(s, ks[0][0]) >= 0) { acts.push(['g', ks[0][0]]); continue }
    p = bestMerge(s, true); if (p) { merge(s, ...p); acts.push(['m', ...p]); continue }
    return null;
  }
  return won(s) ? { acts, taps: s.taps } : null;
}

// p: ver levelSpec. Coloca generadores, pedidos y obstáculos al azar (sin tocar el estado de azar de la partida).
function build(p, seed) {
  const r = rng(seed), pick = a => a.splice(Math.floor(r() * a.length), 1)[0];
  const st = { b: Array(BN).fill(null), gens: [], orders: [], vis: p.queue ? 2 : 3, energy: 0, rs: (seed * 2654435761) >>> 0, grow: p.grow, taps: 0, sprout: -1 };
  const cells = Array.from({ length: BN }, (_, i) => i);
  // cadenas del nivel (si hay cadenas largas, al menos una). Se eligen girando la lista con p.rot (sube 1 por nivel o por día)
  // para que dos niveles seguidos no traigan las mismas plantas; luego se barajan.
  const pool = [0, 1, 2, 6]; if (p.w >= 1) pool.push(3); if (p.w >= 2) pool.push(7);
  const rot = p.rot || 0, longs = p.long ? [4, 5] : [], chains = longs.length ? [longs[rot % 2]] : [];
  const all = [...pool, ...longs.filter(c => c !== chains[0])], k0 = rot % all.length;
  for (const c of [...all.slice(k0), ...all.slice(0, k0)]) if (chains.length < p.chains) chains.push(c);
  for (let k = chains.length - 1, k1 = longs.length ? 1 : 0; k > k1; k--) { const j = k1 + Math.floor(r() * (k + 1 - k1)); [chains[k], chains[j]] = [chains[j], chains[k]] }
  // generadores: saco de semillas (fase 0) para las cortas; para las largas, regadera, que suelta brotes (calabaza) o arbolitos (manzano)
  const lvOf = c => Math.max(0, chainLen(c) - 5);
  for (const lv of [0, 1, 2]) { const cs = chains.filter(c => lvOf(c) === lv); for (let k = 0; k < cs.length; k += 2) st.gens.push({ i: -1, ch: cs.slice(k, k + 2), lv }) }
  st.gens.forEach((g, k) => { g.i = pick(cells); st.b[g.i] = { gen: k } });
  // pedidos: cada uno 1 o 2 cosas; luego se bajan fases hasta que el coste (en toques) quepa en p.cost
  for (let o = 0, ci = 0; o < p.orders; o++) {
    const need = [], m = 1 + (p.d > 10 && r() < .5);
    for (let q = 0; q < m; q++) { const c = chains[ci++ % chains.length], lv = lvOf(c), top = Math.min(chainLen(c) - 1, lv + p.tier), t = Math.max(lv, top - (r() < .4)), n = 1 + (r() < .3);
      const ex = need.find(x => x.c === c && x.t === t); if (ex) ex.n += n; else need.push({ c, t, n }) }
    st.orders.push({ who: Math.floor(r() * NEIGHBORS.length), need, done: false });
  }
  // un pedido de la fase final (tomate maduro, calabaza, manzana roja…) en cuanto el nivel se lo puede permitir
  const x0 = st.orders[0].need[0], tf = chainLen(x0.c) - 1; if ((1 << (tf - lvOf(x0.c))) <= p.cost * .9) Object.assign(x0, { t: tf, n: 1, keep: 1 });
  const cost = () => st.orders.reduce((a, o) => a + o.need.reduce((b, x) => b + (x.n << (x.t - lvOf(x.c))), 0), 0);
  for (let guard = 0; cost() > p.cost && guard < 60; guard++) {
    const xs = st.orders.flatMap(o => o.need).filter(x => !x.keep && (x.t > lvOf(x.c) || x.n > 1)); if (!xs.length) break;
    const x = xs.reduce((a, b) => (b.n << b.t) > (a.n << a.t) ? b : a); if (x.n > 1 && r() < .5) x.n--; else if (x.t > lvOf(x.c)) x.t--; else x.n--;
  }
  for (const o of st.orders) { const m = new Map(); for (const x of o.need) { const k = x.c * 10 + x.t; if (m.has(k)) m.get(k).n += x.n; else m.set(k, x) } o.need = [...m.values()] }
  // obstáculos y plantas sueltas
  const item = () => { const c = chains[Math.floor(r() * chains.length)]; return { c, t: lvOf(c) + (r() < .3) } };
  for (let k = 0; k < p.rocks; k++) st.b[pick(cells)] = { rock: 1 };
  for (let k = 0; k < p.weeds; k++) st.b[pick(cells)] = { weed: 1 };
  for (let k = 0; k < p.boxes; k++) st.b[pick(cells)] = { box: 1, ...item() };
  for (let k = 0; k < p.items + p.ice; k++) st.b[pick(cells)] = { ...item(), ...(k < p.ice ? { ice: 1 } : {}) };
  return st;
}
function generate(p, seed) {
  for (let tries = 0; tries < 25; tries++) {
    const st = build(p, seed * 31 + tries * 7919); if (won(st) || deliverable(st) >= 0) continue;
    const res = bot(st); if (res && res.taps >= Math.min(3, p.cost >> 1)) return { st, res }; // que haga falta usar el generador
  }
  // si no sale, menos estorbos y pedidos más baratos
  return generate({ ...p, weeds: p.weeds >> 1, boxes: p.boxes >> 1, rocks: p.rocks >> 1, ice: p.ice >> 1, cost: Math.max(4, p.cost * .7 | 0), grow: p.grow && p.grow + 4 }, seed + 1);
}

// Curva de dificultad: el mundo decide qué reglas hay; el modo desplaza la dificultad y fija ayudas y márgenes.
const WORLD_LEN = 30;
const MECH_AT = { weeds: 1, boxes: 2, long: 3, ice: 4, timer: 5, rocks: 6, queue: 7, tight: 8, grow: 9 };
const MODE_TUNE = { facil: { off: 0, hints: 5, slack: .5, extra: 3, sec: 3.2 }, medio: { off: 20, hints: 3, slack: .3, extra: 2, sec: 2.6 }, dificil: { off: 45, hints: 1, slack: .15, extra: 1, sec: 2.2 } };
function levelSpec(l, mode = 'facil') {
  const M = MODE_TUNE[mode] || MODE_TUNE.facil, w = Math.floor((l - 1) / WORLD_LEN), boss = (l - 1) % WORLD_LEN === WORLD_LEN - 1, d = Math.min(l + M.off, 360), has = m => w >= MECH_AT[m];
  const queue = has('queue');
  return { w, boss, d, chains: Math.min(4, 1 + Math.floor(d / 20) + boss), orders: Math.min(3, 1 + Math.floor(d / 30) + boss) + (queue ? 2 : 0),
    tier: Math.min(5, 1 + Math.floor(d / 12)), cost: Math.min(boss ? 50 : 38, Math.round((4 + d * .15) * (boss ? 1.3 : 1))),
    weeds: has('weeds') ? Math.min(12, 4 + Math.floor(d / 40) + 2 * boss) : 0, boxes: has('boxes') ? Math.min(6, 2 + Math.floor(d / 80) + boss) : 0,
    ice: has('ice') ? Math.min(5, 2 + Math.floor(d / 100) + boss) : 0, rocks: has('rocks') ? 3 + l % 3 : 0, items: 2 + l % 2,
    long: has('long'), timer: has('timer'), queue, grow: has('grow') ? 6 : 0,
    slack: M.slack * (has('tight') ? .5 : 1), extra: M.extra, hints: Math.max(1, M.hints - Math.floor(w / 5)), sec: M.sec };
}
function makeLevel(l, mode, seed) {
  // n sube de 1 en 1 entre niveles seguidos (la historia usa semilla l·7919) y entre días seguidos (el diario usa la fecha AAAAMMDD)
  const n = seed === l * 7919 ? l : seed, p = { ...levelSpec(l, mode), rot: n }, { st, res } = generate(p, seed);
  // vecinos: distintos dentro del nivel y sin repetir del nivel (o día) anterior: el inicio salta 5 de 23 y hay ≤ 5 pedidos
  const v0 = n * 5 % NEIGHBORS.length; st.orders.forEach((o, k) => { o.who = (v0 + k) % NEIGHBORS.length });
  st.spec = p; st.solution = res.acts; st.botTaps = res.taps;
  st.energy = st.energy0 = Math.ceil(res.taps * (1 + p.slack)) + p.extra;
  st.seconds = p.timer ? Math.ceil(res.acts.length * p.sec) + 20 : 0;
  return st;
}
if (typeof module !== 'undefined') module.exports = { rng, BW, BH, BN, CHAINS, NEIGHBORS, chainLen, isItem, canDrag, clone, visible, won, maxT, seedsLeft, orderFor, deliverable,
  mergeable, merge, move, deliver, tapGen, pairs, bestMerge, hint, canTap, stuck, bot, build, generate, levelSpec, makeLevel, WORLD_LEN, MECH_AT, MODE_TUNE };
