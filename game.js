// Semilla a Semilla: tablero, arrastre fino y dibujos. Las reglas están en engine.js; el armazón (shell.js) pone el resto.
const GAME = (() => {
const NS = 'http://www.w3.org/2000/svg';
const TOP = -1.75; // fila de pedidos encima del tablero, en casillas
let st, svgEl, gBoard, gAim, gFloat, colors = [], vb = [0, TOP, BW, BH - TOP], drag = null, hints = 0, mark = null, fresh = [];

function fitView() {
  const box = svgEl.getBoundingClientRect(), A = box.height / box.width || 1.4, Hh = BH - TOP, vbW = Math.max(BW, Hh / A), vbH = vbW * A;
  vb = [-(vbW - BW) / 2, TOP - (vbH - Hh) / 2, vbW, vbH]; svgEl.setAttribute('viewBox', vb.join(' '));
}
// con «meet»: si la caja cambió de forma (girar el móvil), el dibujo queda centrado; se mide desde el centro
const toSvg = e => { const b = svgEl.getBoundingClientRect(), s = Math.min(b.width / vb[2], b.height / vb[3]);
  return [vb[0] + vb[2] / 2 + (e.clientX - b.left - b.width / 2) / s, vb[1] + vb[3] / 2 + (e.clientY - b.top - b.height / 2) / s] };
const cellAt = (x, y) => x >= 0 && x < BW && y >= 0 && y < BH ? Math.floor(y) * BW + Math.floor(x) : -1;
const cardW = () => BW / st.vis;
const cardAt = (x, y) => { if (y < TOP || y > -.05 || x < 0 || x >= BW) return -1; return visible(st)[Math.floor(x / cardW())] ?? -1 };

// ---- dibujos (centrados en 0,0, caben en un círculo de radio ~.42) ----
const FRUIT = ['#E03131', '#E8366B', '#FAB005', '#FF8C1A', '#FD7E14', '#E03131', '#F03E3E', '#6741D9'];
const FLOWER = ['#FCC419', '#FFFFFF', '#FAB005', '#FFFFFF', '#FAB005', '#FFC9DE', '#FFFFFF', '#B197FC'];
const SEED = ['#F3E3B5', '#F59F00', '#343A40', '#8D6E63', '#FFF3BF', '#5D4037', '#FFE8A3', '#D8C69A'];
const leaf = (x, y, rot, s = 1) => `<path class="lf" transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" d="M0 0Q.11 -.1 0 -.24Q-.11 -.1 0 0z"/>`;
const SOIL = '<ellipse class="mound" cy=".3" rx=".3" ry=".07"/>';
const stem = (h, y = .3) => `<path class="stem" d="M0 ${y}V${y - h}"/>`;
const petals = (cx, cy, rr, r, col, k = 5) => Array.from({ length: k }, (_, i) => `<circle cx="${(cx + Math.cos(i * 6.283 / k) * rr).toFixed(3)}" cy="${(cy + Math.sin(i * 6.283 / k) * rr).toFixed(3)}" r="${r}" fill="${col}" stroke="rgba(0,0,0,.15)" stroke-width=".015"/>`).join('');
function fruit(c, ripe) {
  switch (c) {
    case 0: return `<circle cy=".05" r=".27" fill="${FRUIT[0]}"/><path d="M-.13 -.19L0 -.13L.13 -.19L.05 -.22L0 -.3L-.05 -.22z" fill="#2F9E44"/><circle cx="-.1" cy="-.04" r=".06" fill="#fff" opacity=".5"/>`;
    case 1: return `<path d="M-.25 -.1Q0 -.22 .25 -.1Q.24 .16 0 .33Q-.24 .16 -.25 -.1z" fill="${FRUIT[1]}"/>${[[-.1, 0], [.08, -.02], [0, .12], [-.06, .2], [.1, .14]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".022" fill="#FFE066"/>`).join('')}<path d="M-.16 -.14L0 -.24L.16 -.14L0 -.18z" fill="#2F9E44"/>`;
    case 2: return `${Array.from({ length: 12 }, (_, i) => `<ellipse rx=".07" ry=".16" fill="${FRUIT[2]}" transform="rotate(${i * 30}) translate(0 -.2)"/>`).join('')}<circle r=".15" fill="#7A4A1E"/><circle r=".09" fill="#5C3A1A"/>`;
    case 3: return `<g transform="scale(${ripe ? 1 : .72})"><path d="M-.13 -.12Q0 -.16 .13 -.12L0 .36z" fill="${FRUIT[3]}"/><path d="M-.07 0h.07M-.03 .12h.05" stroke="#C2410C" stroke-width=".025"/>${leaf(0, -.12, -25, 1.1)}${leaf(0, -.12, 0, 1.3)}${leaf(0, -.12, 25, 1.1)}</g>`;
    case 4: { const a = ripe ? FRUIT[4] : '#82C91E', b = ripe ? '#E8590C' : '#5C940D';
      return `<g transform="scale(${ripe ? 1 : .8})"><ellipse cx="-.14" cy=".06" rx=".16" ry=".22" fill="${b}"/><ellipse cx=".14" cy=".06" rx=".16" ry=".22" fill="${b}"/><ellipse cy=".06" rx=".15" ry=".24" fill="${a}"/><rect x="-.03" y="-.24" width=".06" height=".1" rx=".02" fill="#5C940D"/></g>` }
    case 5: return `<g transform="scale(${ripe ? 1 : .85})"><path d="M0 -.12C.16 -.26 .3 -.06 .25 .1C.2 .28 .05 .28 0 .24C-.05 .28 -.2 .28 -.25 .1C-.3 -.06 -.16 -.26 0 -.12z" fill="${ripe ? FRUIT[5] : '#82C91E'}"/><path d="M0 -.12V-.24" stroke="#6B4430" stroke-width=".04"/>${leaf(.02, -.2, 60, .9)}</g>`;
    case 6: return `<path d="M-.22 -.14Q-.26 .2 -.12 .3Q-.04 .26 0 .32Q.04 .26 .12 .3Q.26 .2 .22 -.14Q0 -.22 -.22 -.14z" fill="${FRUIT[6]}"/><path d="M-.12 -.16Q0 -.1 .12 -.16L.1 -.2H-.1z" fill="#2F9E44"/><path d="M0 -.19Q.02 -.28 .08 -.32" stroke="#2F9E44" stroke-width=".05" fill="none" stroke-linecap="round"/><path d="M-.13 -.06Q-.15 .1 -.09 .18" stroke="#fff" stroke-width=".04" opacity=".45" fill="none" stroke-linecap="round"/>`;
    case 7: return `<g transform="rotate(-30)"><ellipse cy=".08" rx=".15" ry=".27" fill="${FRUIT[7]}"/><path d="M-.13 -.12Q0 -.06 .13 -.12L.08 -.2H-.08z" fill="#5C940D"/><path d="M0 -.2V-.3" stroke="#5C940D" stroke-width=".05" stroke-linecap="round"/><ellipse cx="-.06" cy=".04" rx=".03" ry=".1" fill="#fff" opacity=".35"/></g>`;
  }
  return '';
}
function art(c, t) {
  const k = CHAINS[c].kinds[t], fl = FLOWER[c];
  switch (k) {
    case 'seed': return SOIL + (c === 2 ? `<ellipse cx="-.08" cy=".1" rx=".07" ry=".13" fill="#343A40" stroke="#fff" stroke-width=".025" transform="rotate(-20 -.08 .1)"/><ellipse cx=".09" cy=".12" rx=".07" ry=".13" fill="#343A40" stroke="#fff" stroke-width=".025" transform="rotate(25 .09 .12)"/>`
      : `<ellipse cx="-.08" cy=".14" rx=".08" ry=".11" fill="${SEED[c]}" stroke="rgba(0,0,0,.3)" stroke-width=".02"/><ellipse cx=".08" cy=".1" rx=".08" ry=".11" fill="${SEED[c]}" stroke="rgba(0,0,0,.3)" stroke-width=".02"/><ellipse cy="-.06" rx=".07" ry=".1" fill="${SEED[c]}" stroke="rgba(0,0,0,.3)" stroke-width=".02"/>`);
    case 'sprout': return SOIL + stem(.2) + leaf(0, .12, -55, 1) + leaf(0, .12, 55, 1);
    case 'bush': return SOIL + leaf(0, .28, -70, 1.3) + leaf(0, .28, -30, 1.5) + leaf(0, .28, 0, 1.6) + leaf(0, .28, 30, 1.5) + leaf(0, .28, 70, 1.3);
    case 'leaves': return SOIL + leaf(0, .28, -30, 2) + leaf(0, .28, -10, 2.3) + leaf(0, .28, 12, 2.3) + leaf(0, .28, 32, 2) + `<path d="M-.08 .3Q0 .2 .08 .3" fill="#FF8C1A"/>`;
    case 'bud': return SOIL + stem(.5) + leaf(0, .15, -60, 1.1) + leaf(0, .1, 60, 1.1) + `<ellipse cy="-.22" rx=".1" ry=".13" fill="#5C940D"/><path d="M-.05 -.32L0 -.38L.05 -.32z" fill="#FAB005"/>`;
    case 'sapling': return SOIL + `<path d="M0 .3V-.02" stroke="#8B5A2B" stroke-width=".06"/><circle cy="-.12" r=".17" class="crown"/>`;
    case 'tree': return SOIL + `<path d="M0 .3V0" stroke="#8B5A2B" stroke-width=".1"/><circle cx="-.14" cy="-.08" r=".16" class="crown"/><circle cx=".14" cy="-.08" r=".16" class="crown"/><circle cy="-.2" r=".2" class="crown"/>`;
    case 'flower': return (c === 5 ? SOIL + `<path d="M0 .3V0" stroke="#8B5A2B" stroke-width=".1"/><circle cy="-.12" r=".26" class="crown"/>` + petals(0, -.12, .14, .06, fl) + petals(0, -.12, 0, .04, '#FFE066', 1)
      : SOIL + stem(.36) + leaf(0, .18, -60, 1.1) + leaf(0, .14, 60, 1.1) + petals(0, -.12, .11, .08, fl) + `<circle cy="-.12" r=".06" fill="#FAB005"/>`);
    case 'fruitS': return fruit(c, false);
    case 'fruit': return fruit(c, true);
  }
  return '';
}
// una planta: baldosa del color de su cadena, el dibujo y puntitos con la fase (para no depender solo del color)
function itemSVG(c, t, cls = '') {
  const L = chainLen(c), w = (L - 1) * .1;
  return `<g class="it ${cls}" style="--k:${colors[c % colors.length]}"><rect class="tile" x="-.45" y="-.45" width=".9" height=".9" rx=".2"/><g transform="translate(0 -.04)">${art(c, t)}</g>` +
    Array.from({ length: L }, (_, q) => `<circle class="pip${q <= t ? ' on' : ''}" cx="${(q * .1 - w / 2).toFixed(2)}" cy=".36" r=".035"/>`).join('') + '</g>';
}
const GEN = lv => lv ? `<rect x="-.24" y="-.1" width=".38" height=".36" rx=".08" fill="#4C8DFF"/><path d="M.14 0L.34 -.18" stroke="#4C8DFF" stroke-width=".08" stroke-linecap="round"/><circle cx=".36" cy="-.2" r=".05" fill="#74C0FC"/><path d="M-.24 0q-.16 .1 0 .2" stroke="#364FC7" stroke-width=".05" fill="none"/>`
  : `<path d="M-.26 .32Q-.32 0 -.14 -.18L.14 -.18Q.32 0 .26 .32z" fill="#C8A26B" stroke="#8B5A2B" stroke-width=".03"/><path d="M-.16 -.18Q0 -.3 .16 -.18" stroke="#8B5A2B" stroke-width=".06" fill="none"/>`;
function cell(i) {
  const o = st.b[i], x = i % BW, y = (i / BW) | 0, alt = (x + y) % 2;
  let s = `<rect class="soil${alt ? ' alt' : ''}" x="${x + .03}" y="${y + .03}" width=".94" height=".94" rx=".14"/>`;
  if (!o) return s;
  const pos = `transform="translate(${x + .5} ${y + .5})"`, cls = fresh.includes(i) ? 'pop' : '';
  if (o.weed) s += `<g ${pos}><g class="${cls}"><path class="weed" d="M-.22 .34Q-.3 0 -.36 -.14M0 .34Q-.04 -.1 .04 -.34M.22 .34Q.3 .02 .34 -.16M-.1 .34Q-.16 .1 -.06 -.1M.1 .34Q.16 .08 .14 -.02"/></g></g>`;
  else if (o.rock) s += `<g ${pos}><path class="rock" d="M-.36 .32L-.3 -.08L-.08 -.3L.24 -.24L.38 .1L.32 .32z"/><path class="rockl" d="M-.1 -.12L.08 -.02M.12 .1L.2 .2"/></g>`;
  else if (o.box) s += `<g ${pos}><rect class="box" x="-.38" y="-.34" width=".76" height=".7" rx=".06"/><path class="boxl" d="M-.38 -.1H.38M-.38 .14H.38M-.3 -.34L.3 .36"/></g>`;
  else if (o.gen != null) { const g = st.gens[o.gen];
    s += `<g ${pos} class="gen${st.energy > 0 ? ' on' : ''}"><rect class="genbg" x="-.45" y="-.45" width=".9" height=".9" rx=".2"/>${GEN(g.lv)}` +
      g.ch.map((c, q) => `<g transform="translate(${(q - (g.ch.length - 1) / 2) * .32} -.3) scale(.32)">${fruit(c, true)}</g>`).join('') + '</g>' }
  else { const lifted = drag && drag.moved && drag.i === i, hm = mark && mark.includes(i);
    s += `<g ${pos}><g class="${cls}${lifted ? ' lifted' : ''}">${itemSVG(o.c, o.t)}</g>${o.ice ? '<rect class="ice" x="-.45" y="-.45" width=".9" height=".9" rx=".2"/><path class="flake" d="M0 -.2V.2M-.17 -.1L.17 .1M-.17 .1L.17 -.1"/>' : ''}` +
      (hm ? '<rect class="mark" x="-.47" y="-.47" width=".94" height=".94" rx=".22"/>' : '') + '</g>' }
  return s;
}
function cards() {
  const w = cardW(), ready = new Set(st.b.flatMap(o => canDrag(o) ? [o.c * 10 + o.t] : []));
  return visible(st).map((k, q) => { const o = st.orders[k], x = q * w + .06, cw = w - .12, m = o.need.length, can = o.need.some(n => n.n && ready.has(n.c * 10 + n.t));
    return `<g class="card${can ? ' can' : ''}"><rect x="${x}" y="${TOP + .05}" width="${cw}" height="1.6" rx=".22"/>` +
      `<text class="who" x="${x + cw / 2}" y="${TOP + .42}">${NEIGHBORS[o.who]}</text>` +
      o.need.map((n, j) => { const cx = x + cw / 2 + (j - (m - 1) / 2) * Math.min(.85, cw / m), cy = TOP + 1.08, ok = n.n && ready.has(n.c * 10 + n.t);
        return `<g transform="translate(${cx} ${cy}) scale(.62)" class="${n.n ? '' : 'got'}">${itemSVG(n.c, n.t)}</g>` +
          (n.n ? `<text class="cnt${ok ? ' ok' : ''}" x="${cx + .3}" y="${cy + .4}">${ok ? '✓' : ''}${n.n > 1 ? '×' + n.n : ok ? '' : '·'}</text>` : `<path class="tick" d="M${cx - .14} ${cy} l.1 .1 l.2 -.2"/>`) }).join('') + '</g>' }).join('') +
    (st.orders.filter(o => !o.done).length > st.vis ? `<text class="queue" x="${BW - .1}" y="${TOP - .04}">+${st.orders.filter(o => !o.done).length - st.vis} en cola</text>` : '');
}
function render() { gBoard.innerHTML = cards() + Array.from({ length: BN }, (_, i) => cell(i)).join('') }
function hud() {
  const done = st.orders.filter(o => o.done).length, n = st.orders.length;
  S.hud({ progress: done / n, count: `${done}/${n}`, badge: hints, actionOff: !hints,
    meter: `<span aria-label="Toques que quedan"><svg viewBox="0 0 24 24"><path d="M12 3C16 9 18 12 18 15a6 6 0 0 1-12 0c0-3 2-6 6-12z"/></svg>${st.energy}</span>`, low: st.energy <= 3 });
}
function lose(why) {
  const t = { out: ['¡Sin toques!', 'Se acabaron los toques antes de cumplir los pedidos. Prueba otra vez: antes de tocar el saco, funde y entrega todo lo que puedas.'], full: ['¡Sin sitio!', 'El huerto se ha llenado y no queda nada que fundir. Prueba otra vez: funde a menudo y no saques semillas de más.'] }[why];
  S.end(false, { why, title: t[0], sub: t[1] });
}
function checkEnd() {
  if (won(st)) { const margin = st.energy0 - st.botTaps, l = st.energy, stars = l >= margin * .66 ? 3 : l >= margin * .33 ? 2 : 1;
    return S.end(true, { stars, sub: l ? `Te ${l === 1 ? 'ha sobrado 1 toque' : `han sobrado ${l} toques`}.` : '¡Justo con el último toque!' }) }
  if (stuck(st)) lose(st.energy <= 0 ? 'out' : 'full');
  else if (!pairs(st).length && deliverable(st) < 0 && st.energy <= 3) S.tip(`Te ${st.energy === 1 ? 'queda 1 toque' : `quedan ${st.energy} toques`}: úsalos bien.`);
}
// una jugada: ['g', generador] tocar, ['m', a, b] fundir a sobre b, ['d', casilla, pedido?] entregar, ['v', a, b] mover.
// La usan el arrastre, los toques y uitest.js (que repite la partida del bot con ella).
function act(a) {
  if (S.done || !st) return false;
  const [type, x, y] = a;
  if (type === 'g') {
    const i = tapGen(st, x);
    if (i < 0) { S.sfx('bump'); S.buzz(30); S.shake(); S.tip(st.energy <= 0 ? 'No te quedan toques.' : 'No hay sitio libre: funde algo primero.'); return false }
    fresh = [i]; S.stat('taps'); S.sfx('pop'); S.buzz(6);
    if (st.sprout >= 0) { fresh.push(st.sprout); S.sfx('crack'); S.tip('¡Ha brotado maleza nueva!') }
  } else if (type === 'm') {
    const r = merge(st, x, y); if (!r) return false;
    fresh = [y]; S.stat('merges'); S.sfx(r.t === chainLen(r.c) - 1 ? 'clear' : 'drop'); S.buzz(10);
    if (r.t === chainLen(r.c) - 1) { S.stat('crops'); S.tip(`¡${CHAINS[r.c].names[r.t]}!`) }
    else if (r.weeds) S.tip('¡Maleza fuera!'); else if (r.boxes) S.tip('¡Has abierto una caja!'); else if (r.thaw) { S.sfx('crack'); S.tip('¡El hielo se ha derretido!') }
  } else if (type === 'd') {
    const k = deliver(st, x, y ?? -1); if (k < 0) return false;
    fresh = []; S.sfx('pick'); S.buzz(8);
    if (st.orders[k].done) { S.stat('orders'); S.sfx('win'); S.tip(`¡Pedido completo! ${NEIGHBORS[st.orders[k].who]} se lo lleva a casa.`) }
  } else if (type === 'v') { if (!move(st, x, y)) return false; fresh = []; S.sfx('soft') }
  else return false;
  mark = null; render(); hud(); checkEnd(); return true;
}
// tocar un pedido: entrega todo lo que ya tengas de él; si no hay nada, dice qué quiere
function tapOrder(k) {
  let n = 0; for (let i = 0; i < BN && !S.done && !st.orders[k].done; i++) { const o = st.b[i]; if (canDrag(o) && orderFor(st, o.c, o.t, k) === k && act(['d', i, k])) n++ }
  if (!n) { S.sfx('tap'); S.tip(`${NEIGHBORS[st.orders[k].who]} quiere: ${st.orders[k].need.filter(x => x.n).map(x => `${x.n} × ${CHAINS[x.c].names[x.t]}`).join(' y ')}.`) }
}
function tapCell(i) {
  const o = st.b[i]; if (!o) return;
  if (o.gen != null) return act(['g', o.gen]);
  S.sfx('tap');
  if (o.weed) S.tip('Maleza: funde dos plantas justo al lado para quitarla.');
  else if (o.rock) S.tip('Una piedra: no se mueve.');
  else if (o.box) S.tip('Caja cerrada: se abre al fundir algo justo al lado.');
  else S.tip(`${CHAINS[o.c].names[o.t]} · fase ${o.t + 1} de ${chainLen(o.c)}${o.ice ? ' · congelada' : ''}`);
}
// arrastre: la planta sigue al dedo (un poco por encima para verla) y se suelta en la casilla bajo el dedo
function floatAt(x, y) {
  gFloat.setAttribute('transform', `translate(${x} ${y - .35})`);
  const j = cellAt(x, y); if (j === drag.aim) return; drag.aim = j; // la casilla de destino solo se redibuja al cambiar
  gAim.innerHTML = j >= 0 && j !== drag.i ? `<rect class="aim${st.b[j] === null || mergeable(st, drag.i, j) ? ' ok' : ''}" x="${j % BW + .04}" y="${(j / BW | 0) + .04}" width=".92" height=".92" rx=".16"/>` : '';
}
function down(e) {
  if (S.done || drag) return; // un solo dedo a la vez
  const [x, y] = toSvg(e), i = cellAt(x, y);
  if (i < 0) { const k = cardAt(x, y); if (k >= 0) tapOrder(k); return }
  if (!st.b[i]) return;
  drag = { i, x, y, x0: x, y0: y, moved: false, id: e.pointerId, aim: -1 }; svgEl.setPointerCapture?.(e.pointerId);
}
function move_(e) {
  if (!drag || e.pointerId !== drag.id) return; [drag.x, drag.y] = toSvg(e);
  if (!drag.moved) { if (Math.hypot(drag.x - drag.x0, drag.y - drag.y0) < .25 || !canDrag(st.b[drag.i])) return;
    const o = st.b[drag.i]; drag.moved = true; gFloat.innerHTML = `<g transform="scale(1.15)">${itemSVG(o.c, o.t)}</g>`; gFloat.setAttribute('class', 'float'); S.sfx('pick'); S.buzz(5); render() }
  floatAt(drag.x, drag.y);
}
function up(e, cancel = false) {
  if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; gFloat.innerHTML = ''; gAim.innerHTML = ''; gFloat.setAttribute('class', 'float off');
  if (cancel) return render();
  if (!d.moved) return tapCell(d.i);
  const [x, y] = toSvg(e), j = cellAt(x, y);
  let ok = false;
  if (j < 0) { const k = cardAt(x, y); if (k >= 0) ok = act(['d', d.i, k]); if (!ok && k >= 0) S.tip('Ese vecino no ha pedido eso.') }
  else if (j !== d.i) ok = st.b[j] === null ? act(['v', d.i, j]) : act(['m', d.i, j]);
  if (!ok) { if (j !== d.i) { S.sfx('soft'); S.buzz(15) } render() }
}
function hintNow() {
  if (!hints || S.done) return;
  const p = hint(st);
  if (!p) { const i = deliverable(st); S.tip(i >= 0 ? 'Ya tienes algo que entregar: toca el pedido.' : canTap(st) ? 'No hay parejas: toca el saco o la regadera.' : 'No hay ninguna pareja.'); return }
  hints--; mark = p; S.sfx('spin'); S.tip('Arrastra una de las plantas marcadas sobre la otra.'); render(); hud();
}
const PAL = (id, name, c, need) => ({ id, name, colors: c, need });

return {
  key: 'huerto', title: 'Semilla a Semilla', logo: 'Semilla<br>a Semilla', tagline: 'Funde, cultiva y llena la cesta de los vecinos',
  worldLen: WORLD_LEN, dailyLevel: 140, firstTip: 'Toca el saco para sacar semillas, arrastra una planta sobre otra igual y toca el pedido para entregarlo.',
  modeInfo: { facil: '5 pistas, toques de sobra', medio: '3 pistas', dificil: '1 pista, toques justos' },
  actionLabel: 'Pista', actionIcon: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  stats: [{ key: 'merges', label: 'fusiones' }, { key: 'orders', label: 'pedidos entregados' }, { key: 'crops', label: 'cosechas completas' }, { key: 'taps', label: 'toques al saco' }],
  medals: [
    { id: 'm1k', name: 'Manos a la tierra', desc: 'Haz 1.000 fusiones', ok: s => s.merges >= 1000 },
    { id: 'm10k', name: 'Hortelana mayor', desc: 'Haz 10.000 fusiones', ok: s => s.merges >= 10000 },
    { id: 'o100', name: 'Buena vecina', desc: 'Entrega 100 pedidos', ok: s => s.orders >= 100 },
    { id: 'c500', name: 'Cosecha de oro', desc: 'Completa 500 cosechas', ok: s => s.crops >= 500 },
  ],
  skins: [
    PAL('huerta', 'Huerta', ['#FFA8A8', '#FCC2D7', '#FFEC99', '#FFD8A8', '#FFC078', '#B2F2BB', '#C0EB75', '#D0BFFF'], null),
    PAL('menta', 'Menta', ['#C3FAE8', '#D3F9D8', '#E9FAC8', '#C5F6FA', '#D0EBFF', '#E5DBFF', '#FFE3E3', '#F3D9FA'], { stars: 30 }),
    PAL('mantel', 'Mantel', ['#FF8787', '#F783AC', '#FFD43B', '#FFA94D', '#FF922B', '#8CE99A', '#FF6B6B', '#9775FA'], { stars: 100 }),
    PAL('lavanda', 'Lavanda', ['#E5DBFF', '#F3D9FA', '#FFF3BF', '#FFE8CC', '#FFDEEB', '#D0BFFF', '#FFC9C9', '#E9FAC8'], { medal: 'd7' }),
    PAL('otono', 'Otoño', ['#E8B96A', '#D9A066', '#F2D06B', '#E89B5C', '#C98B4E', '#A9C46C', '#D9774B', '#9C7BB5'], { medal: 'w5' }),
    PAL('cielo', 'Cielo', ['#A5D8FF', '#BAC8FF', '#FFF3BF', '#99E9F2', '#D0BFFF', '#B2F2BB', '#FFC9C9', '#FCC2D7'], { medal: 'w10' }),
  ],
  introSprite: (c, i) => `<svg viewBox="0 0 40 40"><g transform="translate(20 21) scale(42)">${fruit([0, 1, 3, 5, 2][i % 5], true)}</g></svg>`,
  build(ctx) {
    st = makeLevel(ctx.level, ctx.mode, ctx.seed); drag = null; mark = null; fresh = [];
    hints = ctx.daily ? 3 : st.spec.hints;
    ctx.el.innerHTML = '<svg role="img" aria-label="Huerto"></svg>'; svgEl = ctx.el.firstChild;
    [gBoard, gAim, gFloat] = [0, 1, 2].map(() => svgEl.appendChild(document.createElementNS(NS, 'g')));
    gFloat.setAttribute('class', 'float off'); gAim.setAttribute('class', 'aimlayer');
    svgEl.addEventListener('pointerdown', down); svgEl.addEventListener('pointermove', move_);
    svgEl.addEventListener('pointerup', up); svgEl.addEventListener('pointercancel', e => up(e, true));
    colors = S.skin().colors; fitView(); render(); hud();
    return { seconds: st.seconds };
  },
  action: hintNow, act, dbg: () => st,
  skin(k) { colors = k.colors; if (st && svgEl) render() },
  leave() { drag = null },
};
})();
