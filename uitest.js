// node uitest.js: el juego completo (armazón + juego) en el simulador: ganar en todos los mundos, arrastrar (fundir, mover,
// entregar, soltar mal, cancelar), tocar generador y pedido, pista, perder sin toques, sin sitio y por tiempo, diario, medallas.
const load = require('../_base/harness.js');
let fails = 0; const chk = (c, m) => { if (!c) { fails++; console.log('FALLO', m) } };
const H = load(__dirname, load.preset('huerto'));
const svg = () => H.$('board').firstChild, st = () => H.GAME.dbg(), BW = H.eval('BW');
// coordenadas del huerto (en casillas) a píxeles de pantalla, con el viewBox que puso el juego (caja de 360×520)
const px = (x, y) => { const [vx, vy, vw, vh] = svg().getAttribute('viewBox').split(' ').map(Number); return { clientX: (x - vx) / vw * 360, clientY: (y - vy) / vh * 520, pointerId: 1 } };
const ptr = (t, x, y) => svg().dispatch(t, px(x, y));
const cx = i => [i % BW + .5, Math.floor(i / BW) + .5];
const drag = (i, x, y, t = 'pointerup') => { ptr('pointerdown', ...cx(i)); ptr('pointermove', (cx(i)[0] + x) / 2 + .2, (cx(i)[1] + y) / 2); ptr('pointermove', x, y); ptr(t, x, y) };
const tap = i => { ptr('pointerdown', ...cx(i)); ptr('pointerup', ...cx(i)) };
// jugar la partida que el generador demostró ganable, con la misma función de jugada que usa la interfaz
const replay = () => { for (const a of st().solution) { if (H.ended()) break; chk(H.GAME.act(a), 'jugada rechazada ' + a) } return H.ended() && H.endTitle() };
for (const l of [1, 31, 61, 91, 121, 151, 181, 211, 241, 271, 300, 301, 350]) { H.play(l); const t = replay(); chk(t && !/Sin|tiempo/.test(t), `ganar nivel ${l}: ${t}`) }
chk(JSON.parse(H.store['huerto.p.Ana.max']) === 351, 'max avanza');
chk(Object.values(JSON.parse(H.store['huerto.p.Ana.stars'])).every(s => s >= 1 && s <= 3), 'estrellas');

// arrastrar y tocar sobre un tablero preparado
H.play(3); { const s = st(), g = s.gens[0].i;
  for (let i = 0; i < s.b.length; i++) if (s.b[i] && s.b[i].gen == null) s.b[i] = null;
  s.orders = [{ who: 0, need: [{ c: 0, t: 1, n: 1 }], done: false }, { who: 1, need: [{ c: 1, t: 3, n: 1 }], done: false }];
  const free = s.b.map((o, i) => o ? -1 : i).filter(i => i >= 0), [a, b, c, d] = free;
  s.b[a] = { c: 0, t: 0 }; s.b[b] = { c: 0, t: 0 }; s.b[c] = { c: 1, t: 0 };
  const e0 = s.energy; tap(g); chk(s.energy === e0 - 1 && s.b.filter(o => o && o.c >= 0).length === 4, 'tocar el saco suelta una planta');
  const extra = s.b.findIndex((o, i) => o && o.c >= 0 && ![a, b, c].includes(i)); s.b[extra] = null;
  drag(a, ...cx(c)); chk(s.b[a] && s.b[c].c === 1 && s.b[c].t === 0, 'soltar sobre otra distinta no hace nada');
  drag(a, ...cx(b), 'pointercancel'); chk(s.b[a] && s.b[b].t === 0, 'cancelar no funde');
  drag(c, ...cx(d)); chk(!s.b[c] && s.b[d] && s.b[d].c === 1, 'arrastrar a una casilla libre mueve');
  drag(a, ...cx(b)); chk(!s.b[a] && s.b[b].t === 1, 'arrastrar sobre otra igual funde');
  ptr('pointerdown', ...cx(b)); ptr('pointermove', 3, 4); svg().dispatch('pointerup', { ...px(...cx(b)), pointerId: 2 }); chk(s.b[b].t === 1, 'otro dedo no suelta');
  ptr('pointerup', ...cx(b)); // el primer dedo se levanta sin moverse del sitio (ya se movió): no cambia nada
  const k = s.vis === 3 ? 7 / 3 : 3.5; drag(b, k * .5, -1); chk(!s.b[b] && s.orders[0].done, 'arrastrar al pedido entrega');
  // pista: marca una pareja y gasta una; sin parejas no gasta
  s.b[d] = null; s.b[a] = { c: 1, t: 0 }; let h0 = +H.$('hints').textContent; H.click('bAction');
  chk(+H.$('hints').textContent === h0, 'pista sin parejas no gasta');
  s.b[b] = { c: 1, t: 0 }; h0 = +H.$('hints').textContent; H.click('bAction');
  chk(+H.$('hints').textContent === h0 - 1, 'pista gasta una'); chk(/class="mark"/.test(H.$('board').firstChild.children[0].innerHTML), 'pista marca la pareja');
  // tocar el pedido entrega lo que haya
  s.orders[1].need[0].t = 0; s.b[c] = null; tap(a); ptr('pointerdown', k * .5, -1); ptr('pointerup', k * .5, -1); chk(H.ended() && !/Sin/.test(H.endTitle()), 'tocar el pedido entrega y gana') }
// perder sin toques: un solo toque, nada que fundir ni entregar
H.play(5); { const s = st(); for (let i = 0; i < s.b.length; i++) if (s.b[i] && s.b[i].gen == null) s.b[i] = null;
  s.gens = [s.gens[0]]; s.orders = [{ who: 0, need: [{ c: s.gens[0].ch[0], t: 3, n: 1 }], done: false }]; s.energy = 1; tap(s.gens[0].i);
  chk(H.endTitle() === '¡Sin toques!', 'perder sin toques: ' + H.endTitle()) }
// perder sin sitio: piedras por todas partes menos una casilla
H.play(6); { const s = st(), g = s.gens[0].i; s.gens = [s.gens[0]];
  for (let i = 0; i < s.b.length; i++) s.b[i] = i === g ? { gen: 0 } : { rock: 1 };
  s.b[g === 0 ? 1 : g - 1] = null; s.orders = [{ who: 0, need: [{ c: s.gens[0].ch[0], t: 3, n: 1 }], done: false }]; s.energy = 9; tap(g);
  chk(H.endTitle() === '¡Sin sitio!', 'perder sin sitio: ' + H.endTitle()) }
// perder por tiempo (mundo 6)
H.play(151); chk(st().seconds > 0, 'hay reloj'); H.tick(3000); chk(H.endTitle() === '¡Se acabó el tiempo!', 'perder por tiempo: ' + H.endTitle());
// reto diario y medallas
H.play(10, true); replay(); chk(JSON.parse(H.store['huerto.p.Ana.days']).length === 1, 'racha diaria');
chk(JSON.parse(H.store['huerto.p.Ana.medals']).includes('first'), 'medallas');
H.click('iExtras'); chk(H.$('mExtras').classList.contains('open') && /Manos a la tierra/.test(H.$('extrasBody').innerHTML), 'extras');
chk(Object.keys(H.store).every(k => (k.startsWith('huerto.') || k === 'juegos.current')), 'solo claves huerto.*');
console.log(`fallos: ${fails}`); process.exit(fails ? 1 : 0);
