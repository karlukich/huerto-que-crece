// node test.js: todos los niveles muestreados se ganan repitiendo la partida del bot con las funciones reales,
// caben en los toques y el tiempo dados, y cada regla de mundo existe de verdad.
const E = require('./engine.js');
let fails = 0, worst = 0, worstAt = ''; const chk = (c, m) => { if (!c) { fails++; console.log('FALLO', m) } };
function replay(st) {
  const s = E.clone(st);
  for (const [t, x, y] of st.solution) {
    const ok = t === 'g' ? E.tapGen(s, x) >= 0 : t === 'm' ? !!E.merge(s, x, y) : t === 'd' ? E.deliver(s, x) >= 0 : false;
    if (!ok) return null;
  }
  return s;
}
const seen = {}, tops = E.CHAINS.map(() => -1);
for (const mode of ['facil', 'medio', 'dificil'])
  for (const [l, seed] of [...Array.from({ length: 400 }, (_, i) => [i + 1, (i + 1) * 7919]), [450, 450 * 7919], [999, 999 * 7919],
    ...(mode === 'medio' ? Array.from({ length: 400 }, (_, k) => [140, 20261209 + k]) : [])]) { // todos los niveles 1-400 y 400 retos diarios
    const t = Date.now(), st = E.makeLevel(l, mode, seed), ms = Date.now() - t;
    if (ms > worst) { worst = ms; worstAt = `${mode} nivel ${l}` }
    const s = replay(st);
    chk(s && E.won(s), `ganar ${mode} ${l}`);
    chk(s && s.energy >= 0 && st.botTaps <= st.energy, `toques ${mode} ${l}`);
    chk(!E.won(st) && E.deliverable(st) < 0, `empieza sin hacer ${mode} ${l}`);
    const w = Math.floor((l - 1) / 30), b = st.b;
    seen[w] = seen[w] || { weed: 0, box: 0, long: 0, ice: 0, timer: 0, rock: 0, queue: 0, grow: 0 };
    const z = seen[w];
    z.weed += b.some(o => o && o.weed); z.box += b.some(o => o && o.box); z.ice += b.some(o => o && o.ice); z.rock += b.some(o => o && o.rock);
    z.long += st.gens.some(g => g.lv > 0); for (const o of st.orders) for (const x of o.need) tops[x.c] = Math.max(tops[x.c], x.t); z.timer += st.seconds > 0; z.queue += st.orders.length > st.vis; z.grow += !!st.grow;
  }
chk(worst < 300, 'generación < 300 ms');
// variedad: vecinos distintos en cada nivel y ninguno repetido del nivel (o día) anterior
for (const [mode, ls] of [['facil', 300], ['medio', 300], ['dificil', 300], ['medio', 60]]) { let prev = [];
  for (let k = 1; k <= ls; k++) { const daily = ls === 60, st = E.makeLevel(daily ? 140 : k, mode, daily ? 20261100 + k : k * 7919), who = st.orders.map(o => o.who);
    chk(new Set(who).size === who.length && !who.some(w => prev.includes(w)), `vecinos repetidos ${daily ? 'día' : mode} ${k}`); prev = who } }
E.CHAINS.forEach((c, i) => chk(tops[i] === E.chainLen(i) - 1, `algún vecino pide ${c.names[c.names.length - 1]}`));
// cada regla aparece desde su mundo (y no antes)
const at = { weed: 1, box: 2, long: 3, ice: 4, timer: 5, rock: 6, queue: 7, grow: 9 };
for (const [k, w] of Object.entries(at)) { chk(seen[w][k] > 0, `regla ${k} en el mundo ${w + 1}`); chk(!seen[w - 1][k], `regla ${k} antes del mundo ${w + 1}`) }
chk(E.levelSpec(241, 'medio').slack < E.levelSpec(211, 'medio').slack, 'toques justos en el mundo 9');
chk(E.levelSpec(50, 'facil').cost < E.levelSpec(50, 'dificil').cost && E.levelSpec(50, 'facil').hints > E.levelSpec(50, 'dificil').hints, 'los modos cambian la dificultad');
chk(E.levelSpec(30).orders > E.levelSpec(29).orders || E.levelSpec(30).cost > E.levelSpec(29).cost, 'jefe más grande');

// reglas sueltas, en un tablero hecho a mano
const empty = () => ({ b: Array(E.BN).fill(null), gens: [{ i: 0, ch: [0], lv: 0 }], orders: [{ who: 0, need: [{ c: 0, t: 2, n: 1 }], done: false }], vis: 3, energy: 5, rs: 1, grow: 0, taps: 0 });
{ const s = empty(); s.b[0] = { gen: 0 }; s.b[10] = { c: 0, t: 0 }; s.b[11] = { c: 0, t: 0 }; s.b[12] = { weed: 1 }; s.b[18] = { box: 1, c: 1, t: 0 }; s.b[40] = { c: 0, t: 0, ice: 1 }; s.b[41] = { c: 0, t: 0 };
  chk(!E.move(s, 40, 33), 'la congelada no se mueve'); chk(!E.merge(s, 40, 41), 'la congelada no se arrastra');
  const r = E.merge(s, 10, 11); chk(r && s.b[11].t === 1 && !s.b[10], 'fundir sube de fase');
  chk(!s.b[12] && r.weeds === 1, 'fundir al lado quita la maleza'); chk(s.b[18] && !s.b[18].box && s.b[18].c === 1, 'fundir al lado abre la caja');
  chk(E.merge(s, 41, 40) && !s.b[40].ice && s.b[40].t === 1, 'soltar encima de la congelada la funde y la descongela');
  chk(E.merge(s, 40, 11) && s.b[11].t === 2 && E.deliver(s, 11) === 0 && E.won(s), 'entregar el pedido');
  const s2 = empty(); s2.b[0] = { gen: 0 }; s2.b[15] = { c: 0, t: 0, ice: 1 }; s2.b[16] = { c: 1, t: 0 }; s2.b[17] = { c: 1, t: 0 }; E.merge(s2, 17, 16); chk(!s2.b[15].ice, 'fundir al lado derrite el hielo');
  chk(!E.merge(s2, 16, 16) && E.move(s2, 16, 30) && s2.b[30], 'mover a una casilla libre') }
{ const s = empty(); s.b[0] = { gen: 0 }; const i = E.tapGen(s, 0); chk(i === 1 || i === 7, 'el generador suelta al lado'); chk(s.energy === 4 && s.b[i].c === 0 && s.b[i].t === 0, 'gasta un toque');
  s.energy = 0; chk(E.tapGen(s, 0) < 0, 'sin toques no suelta') }
{ const s = empty(); s.b[0] = { gen: 0 }; s.grow = 2; E.tapGen(s, 0); chk(!s.b.some(o => o && o.weed), 'aún no brota'); E.tapGen(s, 0); chk(s.b.some(o => o && o.weed), 'la maleza crece cada pocos toques') }
{ const s = empty(); s.b.fill({ rock: 1 }); s.b[0] = { gen: 0 }; s.b[1] = null; s.b = s.b.map(o => o && { ...o }); chk(E.tapGen(s, 0) === 1 && E.stuck(s), 'sin sitio = atasco') }
{ const s = empty(); s.orders = [0, 1, 2, 3].map(k => ({ who: k, need: [{ c: 0, t: 0, n: 1 }], done: false })); s.vis = 2; s.b[5] = { c: 0, t: 0 }; s.b[6] = { c: 0, t: 0 }; s.b[7] = { c: 0, t: 0 };
  chk(E.deliver(s, 5, 3) < 0, 'pedido en cola no se entrega'); chk(E.deliver(s, 5) === 0 && E.deliver(s, 6, 2) === 2, 'al terminar uno llega el siguiente') }
for (let w = 0; w < 10; w++) { const p = E.levelSpec(w * 30 + 1); console.log(`mundo ${w + 1}: ${p.chains} cadenas, ${p.orders} pedidos, coste ${p.cost}`, p.weeds ? 'maleza' : '', p.boxes ? 'cajas' : '', p.long ? 'largas' : '', p.ice ? 'hielo' : '', p.timer ? 'reloj' : '', p.rocks ? 'piedras' : '', p.queue ? 'cola' : '', p.slack < .5 ? 'justos' : '', p.grow ? 'crece' : '') }
console.log(`fallos: ${fails} · generación más lenta: ${worst}ms (${worstAt})`);
process.exit(fails ? 1 : 0);
