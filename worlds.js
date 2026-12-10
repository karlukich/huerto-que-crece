// Historia de Semilla a Semilla: 10 mundos y un final sin fin. Una sola lista para que nada se desalinee.
// news = la regla nueva del mundo (debe existir en engine.js: MECH_AT), tip = cómo se juega esa regla.
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const TOMATO = `<circle cy="2" r="9" fill="#E03131"/><path d="M-5 -6 L0 -4 L5 -6 L2 -8 L0 -11 L-2 -8z" fill="#2F9E44"/><circle cx="-3" cy="-1" r="2" fill="#fff" opacity=".5"/>`;
const SUN = `${range(10, i => `<ellipse rx="3" ry="8" fill="#FAB005" transform="rotate(${i * 36}) translate(0 -8)"/>`)}<circle r="6" fill="#7A4A1E"/>`;
const CARROT = `<path d="M-5 -6 Q0 -8 5 -6 L0 14z" fill="#FF8C1A"/><path d="M0 -6 l-4 -8 M0 -6 l0 -9 M0 -6 l4 -8" stroke="#2F9E44" stroke-width="2.2" stroke-linecap="round"/>`;
const PUMPKIN = `<ellipse cx="-6" cy="3" rx="7" ry="9" fill="#E8590C"/><ellipse cx="6" cy="3" rx="7" ry="9" fill="#E8590C"/><ellipse cy="3" rx="7" ry="10" fill="#FD7E14"/><rect x="-1.5" y="-10" width="3" height="5" rx="1" fill="#5C940D"/>`;
const APPLE = c => `<path d="M0 -6 C7 -12 13 -2 10 5 C8 12 2 12 0 10 C-2 12 -8 12 -10 5 C-13 -2 -7 -12 0 -6z" fill="${c}"/><path d="M0 -6 V-11" stroke="#6B4430" stroke-width="2"/><path d="M1 -10 q5 -4 8 0 q-4 3 -8 0z" fill="#2F9E44"/>`;
const SPROUT = `<path d="M0 10 V0" stroke="#2F9E44" stroke-width="2.5"/><path d="M0 2 Q-9 -2 -9 -8 Q-2 -7 0 2z M0 0 Q9 -4 9 -10 Q2 -9 0 0z" fill="#51CF66"/><ellipse cy="11" rx="9" ry="3" fill="#8B5A2B"/>`;
const SACK = `<path d="M-10 14 Q-13 0 -6 -8 L6 -8 Q13 0 10 14z" fill="#C8A26B"/><path d="M-7 -8 Q0 -13 7 -8" stroke="#8B5A2B" stroke-width="2.5" fill="none"/><circle cy="4" r="3" fill="#8B5A2B"/>`;
const CAN = `<rect x="-9" y="-6" width="16" height="16" rx="4" fill="#4C8DFF"/><path d="M7 -2 L16 -9" stroke="#4C8DFF" stroke-width="3.5" stroke-linecap="round"/><path d="M-9 -2 q-7 4 0 9" stroke="#364FC7" stroke-width="2.5" fill="none"/>`;
const FENCE = range(10, i => `<rect x="${i * 42}" y="112" width="8" height="30" rx="2" fill="#C8A26B"/>`) + `<rect x="0" y="120" width="400" height="5" fill="#B08850"/><rect x="0" y="133" width="400" height="5" fill="#B08850"/>`;
const hills = (a, b) => `<path d="M0 118 Q100 82 200 110 T400 100 V160 H0Z" fill="${a}"/><path d="M0 138 Q120 112 260 134 T400 128 V160 H0Z" fill="${b}"/>`;
const rows = c => range(5, i => `<path d="M${-20 + i * 95} 160 Q${30 + i * 85} 138 ${70 + i * 80} 160" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`);
const at = (x, y, s, g) => `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;

const WORLD_DATA = [
  { name: 'El Huerto de la Abuela', c: '#51CF66', theme: ['#51CF66', '#FFD43B', '#E03131'], news: 'lo básico',
    intro: 'La abuela Remedios te ha dejado su huerto, pero lleva años abandonado. Rabanita, un rábano muy charlatán, sale de la tierra a saludarte: «¡Los vecinos echan de menos sus verduras!». Toca el saco para sacar semillas y arrastra una sobre otra igual para que crezca. Cuando tengas lo que pide un vecino, arrástralo a su pedido (o toca el pedido).',
    mid: 'Rosa, la vecina de enfrente, se asoma a la valla: «¡Hacía años que no veía una tomatera tan hermosa!».',
    outro: 'El huerto vuelve a estar verde. Detrás del cobertizo asoma un rincón lleno de hierbajos…',
    scene: () => hills('var(--t1)', 'color-mix(in srgb, var(--t1) 70%, #1b4d1b)') + FENCE + range(4, i => at(60 + i * 95, 104, 2, [TOMATO, SUN, CARROT, SPROUT][i])),
    decos: [TOMATO, SPROUT, SACK, SUN],
    landmark: ['La casa de la abuela', `<rect x="-18" y="-4" width="36" height="22" fill="#FFF3E0"/><path d="M-22 -2 L0 -20 L22 -2z" fill="#E03131"/><rect x="-4" y="6" width="8" height="12" fill="#8B5A2B"/><rect x="8" y="2" width="6" height="6" fill="#74C0FC"/>`] },
  { name: 'El Rincón de la Maleza', c: '#5C940D', theme: ['#82C91E', '#FFD43B', '#6B4430'], news: 'maleza',
    intro: 'Aquí la maleza lo ha invadido todo. Las casillas con hierbajos no se pueden usar, pero se limpian solas si fundes dos plantas justo al lado.',
    mid: 'Rabanita estornuda entre los hierbajos: «¡Achís! Funde al lado de la maleza y verás cómo desaparece».',
    outro: 'Bajo la última mata de hierbas aparece una llave vieja: la del cobertizo de la abuela.',
    tip: 'Funde dos plantas junto a la maleza para limpiarla.',
    scene: () => `<path d="M0 120 Q200 100 400 120 V160 H0Z" fill="var(--t1)"/>` + range(16, i => { const x = 10 + i * 25, h = 18 + (i * 7 % 14); return `<path d="M${x} 150 q-4 -${h} -10 -${h + 6} M${x} 150 q2 -${h + 4} 6 -${h + 10} M${x} 150 q6 -${h - 4} 12 -${h}" stroke="color-mix(in srgb, var(--t1) 60%, #1b3d0b)" stroke-width="3" fill="none" stroke-linecap="round"/>` }),
    decos: [`<path d="M0 12 q-4 -14 -10 -18 M0 12 q1 -16 5 -22 M0 12 q5 -10 11 -12" stroke="#5C940D" stroke-width="3" fill="none" stroke-linecap="round"/>`, SPROUT, `<circle r="6" fill="#FFD43B"/><circle r="2.5" fill="#fff"/>`, CARROT],
    landmark: ['La llave', `<circle cx="-8" r="7" fill="none" stroke="#FAB005" stroke-width="4"/><path d="M-1 0 H18 M12 0 V6 M17 0 V5" stroke="#FAB005" stroke-width="4" stroke-linecap="round"/>`] },
  { name: 'El Cobertizo', c: '#A0522D', theme: ['#C8A26B', '#FFA94D', '#6B4430'], news: 'cajas cerradas',
    intro: 'El cobertizo está lleno de cajas cerradas. Cada una guarda una planta: se abre cuando fundes algo justo a su lado.',
    mid: 'En una caja aparece el cuaderno de la abuela, con dibujos de calabazas enormes y un manzano. «¡Hay que plantarlos!», chilla Rabanita.',
    outro: 'Con el cuaderno en la mano, salís hacia el valle donde la abuela tenía sus frutales.',
    tip: 'Las cajas se abren al fundir algo justo a su lado.',
    scene: () => hills('var(--t1)', 'color-mix(in srgb, var(--t1) 70%, #5a3a1a)') + `<rect x="130" y="40" width="140" height="90" fill="#B08850"/><path d="M118 44 L200 6 L282 44z" fill="#6B4430"/><rect x="180" y="80" width="40" height="50" fill="#6B4430"/>` + range(3, i => `<rect x="${40 + i * 300 / 2}" y="112" width="26" height="22" fill="#C8A26B" stroke="#6B4430" stroke-width="3"/>`),
    decos: [`<rect x="-10" y="-9" width="20" height="18" rx="2" fill="#C8A26B" stroke="#6B4430" stroke-width="2.5"/><path d="M-10 0 H10" stroke="#6B4430" stroke-width="2"/>`, SACK, `<path d="M-8 10 L8 -10 M4 -12 l6 6" stroke="#868E96" stroke-width="3" stroke-linecap="round"/>`, TOMATO],
    landmark: ['El cobertizo', `<rect x="-16" y="-4" width="32" height="22" fill="#B08850"/><path d="M-20 -2 L0 -18 L20 -2z" fill="#6B4430"/><rect x="-5" y="6" width="10" height="12" fill="#6B4430"/>`] },
  { name: 'El Valle de los Frutales', c: '#2F9E44', theme: ['#69DB7C', '#FD7E14', '#C92A2A'], news: 'cadenas más largas',
    intro: 'En el valle crecen las plantas más grandes: calabazas y manzanos, con más fases que nunca. Para ellas tienes la regadera: suelta brotes de calabaza o arbolitos de manzano, ya un poco crecidos.',
    mid: 'Paco, el del bar, se relame: «Si me traes una calabaza, haré la crema de la abuela Remedios».',
    outro: 'Los manzanos dan su primera flor. Esa noche, el termómetro baja de golpe…',
    tip: 'La regadera suelta brotes y arbolitos. Calabazas y manzanos tienen más fases: mira los puntitos de cada planta.',
    scene: () => hills('var(--t1)', 'color-mix(in srgb, var(--t1) 65%, #1b4d1b)') + range(4, i => `<g transform="translate(${60 + i * 95} ${84 + (i % 2) * 8})"><rect x="-4" y="0" width="8" height="30" fill="#6B4430"/><circle cy="-8" r="22" fill="color-mix(in srgb, var(--t1) 70%, #0b3d14)"/>${range(3, k => `<circle cx="${-10 + k * 10}" cy="${-8 + (k % 2) * 8}" r="4" fill="var(--t3)"/>`)}</g>`) + at(200, 146, 1.6, PUMPKIN),
    decos: [APPLE('#C92A2A'), PUMPKIN, CAN, APPLE('#82C91E')],
    landmark: ['El manzano viejo', `<rect x="-4" y="0" width="8" height="18" fill="#6B4430"/><circle cy="-8" r="16" fill="#2F9E44"/><circle cx="-6" cy="-10" r="3.5" fill="#C92A2A"/><circle cx="6" cy="-4" r="3.5" fill="#C92A2A"/>`] },
  { name: 'La Helada', c: '#15AABF', theme: ['#99E9F2', '#15AABF', '#FFFFFF'], news: 'plantas congeladas',
    intro: 'La helada ha congelado algunas plantas: no se pueden mover ni entregar. Se descongelan si fundes algo justo a su lado, o si sueltas encima otra igual.',
    mid: 'Rabanita tirita bajo una hoja: «Con el calor de cada fusión, el hielo se derrite. ¡Sigue así!».',
    outro: 'Sale el sol y todo se deshiela. Es sábado: ¡día de mercado en la plaza!',
    tip: 'El hielo se derrite al fundir al lado o al soltar encima una planta igual.',
    scene: () => `<path d="M0 118 Q200 96 400 118 V160 H0Z" fill="#fff"/>` + range(5, i => `<path d="M${30 + i * 85} 120 l18 -46 l18 46z" fill="var(--t1)"/>`) + range(14, i => `<circle cx="${(i * 71) % 400}" cy="${(i * 37) % 80 + 8}" r="2.5" fill="#fff"/>`),
    decos: [`<path d="M0 -9 V9 M-8 -4.5 L8 4.5 M-8 4.5 L8 -4.5" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`, `<rect x="-9" y="-9" width="18" height="18" rx="4" fill="#99E9F2" opacity=".8"/>`, SPROUT, CARROT],
    landmark: ['El muñeco de nieve', `<circle cy="8" r="10" fill="#fff"/><circle cy="-8" r="7" fill="#fff"/><path d="M0 -8 l7 2 l-7 1z" fill="#FD7E14"/><circle cx="-2.5" cy="-10" r="1.2" fill="#333"/><circle cx="2.5" cy="-10" r="1.2" fill="#333"/>`] },
  { name: 'El Mercado del Sábado', c: '#E64980', theme: ['#FF8FAB', '#FFD43B', '#4C8DFF'], news: 'pedidos con reloj',
    intro: 'En el mercado los vecinos tienen prisa: cada nivel tiene una cuenta atrás. Entrega todos los pedidos antes de que llegue a cero.',
    mid: 'Lucía, la de los quesos, te guiña un ojo: «Aquí todo el mundo corre. Tú funde rápido y no mires el reloj».',
    outro: 'Vendes todo antes del mediodía. Un señor te pide verduras para la ladera de las piedras, donde vive.',
    tip: 'Hay cuenta atrás: entrega todo antes de que llegue a cero.',
    scene: () => `<path d="M0 130 H400 V160 H0z" fill="color-mix(in srgb, var(--t1) 40%, #8B5A2B)"/>` + range(3, i => `<g transform="translate(${70 + i * 130} 70)"><path d="M-50 0 H50 L40 -24 H-40z" fill="${['var(--t1)', 'var(--t2)', 'var(--t3)'][i]}"/><rect x="-44" y="0" width="88" height="54" fill="#FFF3E0"/><rect x="-44" y="22" width="88" height="10" fill="#C8A26B"/></g>`),
    decos: [`<circle r="11" fill="#fff"/><circle r="9" fill="none" stroke="#333" stroke-width="1.5"/><path d="M0 0 V-6 M0 0 L4 2" stroke="#333" stroke-width="2" stroke-linecap="round"/>`, TOMATO, SUN, APPLE('#C92A2A')],
    landmark: ['El puesto', `<path d="M-22 -4 H22 L18 -16 H-18z" fill="#FF8FAB"/><rect x="-20" y="-4" width="40" height="20" fill="#FFF3E0"/>`] },
  { name: 'La Ladera de Piedra', c: '#868E96', theme: ['#CED4DA', '#82C91E', '#495057'], news: 'piedras',
    intro: 'En la ladera hay piedras grandes que no se mueven nunca. Ocupan sitio, así que cada hueco cuenta.',
    mid: 'Andrés, el pastor, se sienta en una roca: «Estas piedras llevan aquí desde antes que mi abuelo. Mejor plantar alrededor».',
    outro: 'Desde lo alto de la ladera se ve una cola larguísima de vecinos esperando ante tu puerta.',
    tip: 'Las piedras no se mueven: planta a su alrededor.',
    scene: () => hills('var(--t2)', 'color-mix(in srgb, var(--t2) 70%, #2b3d0b)') + range(6, i => `<path d="M${30 + i * 65} 140 l10 -${22 + i % 3 * 8} l22 -6 l14 ${28 + i % 3 * 8}z" fill="${i % 2 ? 'var(--t1)' : 'var(--t3)'}"/>`),
    decos: [`<path d="M-10 8 L-7 -4 L2 -9 L10 -2 L10 8z" fill="#ADB5BD"/>`, SPROUT, SUN, `<path d="M-9 8 L-5 -2 L4 -6 L9 8z" fill="#868E96"/>`],
    landmark: ['La roca grande', `<path d="M-20 16 L-14 -6 L0 -14 L16 -6 L20 16z" fill="#ADB5BD"/><path d="M-6 -2 l6 -4" stroke="#868E96" stroke-width="2"/>`] },
  { name: 'La Cola de Vecinos', c: '#7950F2', theme: ['#B197FC', '#FFD43B', '#FFFFFF'], news: 'pedidos en cola',
    intro: 'Todo el pueblo quiere verduras de tu huerto. Ahora solo ves dos pedidos a la vez: cuando terminas uno, llega el siguiente de la cola.',
    mid: 'Pili, la cartera, lleva una lista larguísima: «Tranquila, que nadie se va sin lo suyo».',
    outro: 'Has servido a todo el pueblo. Pero no llueve desde hace semanas y el pozo está casi seco.',
    tip: 'Solo ves dos pedidos: al terminar uno llega el siguiente.',
    scene: () => hills('var(--t1)', 'color-mix(in srgb, var(--t1) 60%, #2a1a5a)') + range(7, i => `<g transform="translate(${40 + i * 52} 118)"><rect x="-7" y="-4" width="14" height="22" rx="5" fill="${['#FF8787', '#74C0FC', '#FFD43B', '#69DB7C', '#F783AC', '#FFA94D', '#B197FC'][i]}"/><circle cy="-12" r="7" fill="#FFE0C2"/></g>`),
    decos: [`<rect x="-8" y="-10" width="16" height="20" rx="2" fill="#fff"/><path d="M-5 -5 H5 M-5 0 H5 M-5 5 H2" stroke="#868E96" stroke-width="1.6"/>`, TOMATO, CARROT, `<circle cy="-4" r="6" fill="#FFE0C2"/><rect x="-6" y="2" width="12" height="12" rx="4" fill="var(--t1)"/>`],
    landmark: ['La plaza', `<path d="M-20 16 V-2 L0 -16 L20 -2 V16z" fill="#fff"/><circle cy="0" r="6" fill="none" stroke="#333" stroke-width="1.6"/><rect x="-4" y="8" width="8" height="8" fill="#6B4430"/>`] },
  { name: 'La Gran Sequía', c: '#F59F00', theme: ['#FFD43B', '#E8590C', '#8B5A2B'], news: 'toques justos',
    intro: 'Con la sequía hay que ahorrar agua: los toques al saco y a la regadera vienen mucho más justos. No toques sin pensar.',
    mid: 'Rabanita se abanica con una hoja: «Funde todo lo que puedas antes de volver a tocar la regadera».',
    outro: 'Por fin llegan las nubes y llueve sobre el huerto. ¡Es el momento de preparar la Feria de la Cosecha!',
    tip: 'Los toques vienen justos: funde todo lo que puedas antes de tocar otra vez.',
    scene: () => `<circle cx="300" cy="48" r="28" fill="var(--t1)"/>` + hills('color-mix(in srgb, var(--t1) 60%, #C8A26B)', 'color-mix(in srgb, var(--t3) 60%, #C8A26B)') + range(6, i => `<path d="M${30 + i * 66} 150 l8 -6 l6 5 l8 -4" stroke="#6B4430" stroke-width="2" fill="none"/>`),
    decos: [CAN, `<circle r="8" fill="#FFD43B"/>`, `<path d="M0 -12 C6 -4 9 0 9 4 a9 9 0 0 1 -18 0 C-9 0 -6 -4 0 -12z" fill="#74C0FC"/>`, SPROUT],
    landmark: ['El pozo', `<rect x="-14" y="0" width="28" height="16" fill="#ADB5BD"/><path d="M-16 -14 H16 M-12 -14 V0 M12 -14 V0" stroke="#6B4430" stroke-width="3"/><rect x="-3" y="-8" width="6" height="6" fill="#4C8DFF"/>`] },
  { name: 'La Feria de la Cosecha', c: '#E03131', theme: ['#FF6B6B', '#FFD43B', '#51CF66'], news: 'la maleza vuelve a crecer',
    intro: 'Gran final: la Feria de la Cosecha. Con tanto trajín, la maleza vuelve a crecer: cada 6 toques al saco o a la regadera brota un hierbajo nuevo. ¡Demuestra todo lo que has aprendido!',
    mid: 'La abuela Remedios llega en autobús para la feria: «Sabía que el huerto estaría en buenas manos».',
    outro: 'Tu calabaza gana el primer premio. Todo el pueblo baila entre guirnaldas, y Rabanita, con una medalla al cuello, no para de saltar. ¡Fin de la historia!',
    tip: 'Cada 6 toques brota maleza nueva: límpiala fundiendo al lado.',
    scene: () => hills('var(--t3)', 'color-mix(in srgb, var(--t3) 70%, #1b4d1b)') + `<path d="M0 20 Q100 50 200 20 T400 20" fill="none" stroke="#fff" stroke-width="2"/>` + range(12, i => `<path d="M${16 + i * 33} ${26 + Math.round(Math.sin(i * .9) * 8)} l8 14 l8 -14z" fill="${['#FF6B6B', '#FFD43B', '#4C8DFF', '#51CF66'][i % 4]}"/>`) + at(120, 120, 1.8, PUMPKIN) + at(280, 118, 1.6, APPLE('#C92A2A')),
    decos: [`<path d="M-8 -10 l8 14 l8 -14z" fill="var(--t1)"/>`, PUMPKIN, `<circle r="9" fill="#FAB005"/><path d="M-4 9 l-3 10 M4 9 l3 10" stroke="#E03131" stroke-width="3"/>`, TOMATO],
    landmark: ['El escenario', `<rect x="-22" y="4" width="44" height="14" fill="#8B5A2B"/><path d="M-22 4 V-16 H22 V4" fill="none" stroke="var(--t1)" stroke-width="4"/><circle cy="-6" r="6" fill="var(--t2)"/>`] },
  { name: 'Huerto sin Fin', c: '#2F9E44', theme: ['#51CF66', '#FAB005', '#E9F5DB'],
    intro: 'El huerto ya es el más bonito de la comarca… y los vecinos siguen con hambre. Niveles sin fin con todas las reglas mezcladas.',
    scene: () => hills('var(--t1)', 'color-mix(in srgb, var(--t1) 70%, #1b4d1b)') + rows('color-mix(in srgb, var(--t1) 50%, #6B4430)') + range(5, i => at(40 + i * 80, 110 - (i % 2) * 8, 1.6, [TOMATO, SUN, PUMPKIN, CARROT, APPLE('#C92A2A')][i])),
    decos: [TOMATO, SUN, CARROT, APPLE('#C92A2A')], landmark: ['', ''] },
];
const sceneSVG = (w, extra = '') => `<svg viewBox="0 0 400 160" preserveAspectRatio="xMidYMax slice">${WORLD_DATA[w].scene()}${extra}</svg>`;
// Rabanita: la mascota (misma estructura que usan las animaciones del armazón: <g class="gust"><g>…</g></g>)
const MASCOT = away => `<g class="gust${away ? ' away' : ''}"><g>` +
  `<path d="M-2 -14 Q-12 -30 -4 -34 Q2 -26 -1 -14z M2 -14 Q6 -32 14 -30 Q12 -20 3 -13z M0 -14 Q-2 -36 4 -38 Q8 -28 1 -14z" fill="#40C057" stroke="#fff" stroke-width="2"/>` +
  `<path d="M0 -16 C16 -16 20 0 16 10 C12 18 4 20 0 28 C-4 20 -12 18 -16 10 C-20 0 -16 -16 0 -16z" fill="#F0567E" stroke="#fff" stroke-width="3"/>` +
  `<ellipse cx="-8" cy="-6" rx="3" ry="5" fill="#fff" opacity=".4"/><circle cx="-5" cy="2" r="2.8" fill="#1B1F3B"/><circle cx="6" cy="2" r="2.8" fill="#1B1F3B"/>` +
  `<path d="M-4 9 q4 4 8 0" stroke="#1B1F3B" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="-11" cy="7" r="2.6" fill="#FFC9DE" opacity=".8"/><circle cx="11" cy="7" r="2.6" fill="#FFC9DE" opacity=".8"/></g></g>`;
if (typeof module !== 'undefined') module.exports = { WORLD_DATA, sceneSVG, MASCOT };
