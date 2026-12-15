/* Cena do aterro: o caminhão descarrega, o trator de esteira espalha, compacta em três passadas e cobre com solo.
   Tudo é guiado pelo progresso p (0..1) vindo da rolagem. */
window.Cena = function (svg) {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, at, parent) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); (parent || svg).appendChild(e); return e; };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const sm = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const lerp = (a, b, t) => a + (b - a) * t;
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const INK = '#1e2a46', Y = 400;
  const defs = el('defs', {});
  defs.innerHTML =
    '<linearGradient id="zSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d7e6f0"/><stop offset="1" stop-color="#f4f0e7"/></linearGradient>' +
    '<linearGradient id="zYel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc928"/><stop offset="1" stop-color="#e3a300"/></linearGradient>' +
    '<linearGradient id="zYelD" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d99400"/><stop offset="1" stop-color="#f5b301"/></linearGradient>' +
    '<linearGradient id="zGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d6e9f5"/><stop offset="1" stop-color="#6f97b8"/></linearGradient>' +
    '<linearGradient id="zBlue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a7fbb"/><stop offset="1" stop-color="#2d5687"/></linearGradient>' +
    '<linearGradient id="zCab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e4e0d6"/></linearGradient>' +
    '<pattern id="zOld" width="44" height="30" patternUnits="userSpaceOnUse"><rect width="44" height="30" fill="#ddd5c4"/><path d="M2 6 q5 -5 10 0 q2 6 -5 7 q-6 0 -5 -7z" fill="#9db3cc"/><rect x="17" y="4" width="11" height="6" rx="2" fill="#ece6d8"/><path d="M31 4 q6 -2 9 3 q-1 6 -7 5 q-5 -2 -2 -8z" fill="#a9c2ae"/><path d="M6 17 q6 -4 11 1 q0 6 -6 6 q-6 -1 -5 -7z" fill="#d4a399"/><rect x="21" y="16" width="12" height="6" rx="2" fill="#b4b9c1"/><path d="M35 18 q5 -3 8 2 q-1 5 -6 4 q-4 -2 -2 -6z" fill="#e8d9a8"/></pattern>' +
    '<pattern id="zSoil" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#c29561"/><circle cx="3" cy="3" r="1.2" fill="rgba(90,55,20,.35)"/><circle cx="9" cy="8" r="1" fill="rgba(255,240,210,.35)"/></pattern>' +
    '<pattern id="zGrass" width="18" height="10" patternUnits="userSpaceOnUse"><rect width="18" height="10" fill="#8fb86a"/><path d="M2 10 l2 -7 l2 7 M9 10 l3 -9 l2 9 M14 10 l2 -6 l1 6" fill="#6a9a4c"/></pattern>';
  el('rect', { width: 1200, height: 520, fill: 'url(#zSky)' });
  el('circle', { cx: 1040, cy: 86, r: 40, fill: '#fff6dc', opacity: .7 });
  el('path', { d: 'M0 300 C140 262 250 280 380 256 C520 232 610 270 760 252 C900 236 1000 214 1200 246 L1200 400 L0 400 Z', fill: '#c9d6c4', opacity: .6 });
  el('path', { d: 'M0 334 C160 312 300 326 460 306 C620 288 760 318 900 302 C1020 290 1110 304 1200 296 L1200 400 L0 400 Z', fill: '#b9cbb0', opacity: .7 });
  for (let i = 0; i < 14; i++) { const x = 20 + i * 90; el('path', { d: `M${x} 352 v-22 M${x - 1} 334 h${90}`, stroke: 'rgba(30,42,70,.22)', 'stroke-width': 1.2, fill: 'none' }); }
  // corte do terreno: camadas já executadas
  el('rect', { x: 0, y: Y, width: 1200, height: 120, fill: '#b98a5e' });
  el('rect', { x: 0, y: Y, width: 1200, height: 40, fill: 'url(#zOld)' });
  el('rect', { x: 0, y: Y + 40, width: 1200, height: 10, fill: 'url(#zSoil)' });
  el('rect', { x: 0, y: Y + 50, width: 1200, height: 40, fill: 'url(#zOld)' });
  el('rect', { x: 0, y: Y + 90, width: 1200, height: 10, fill: 'url(#zSoil)' });
  el('rect', { x: 0, y: Y + 102, width: 1200, height: 4, fill: '#1b1f27' });
  for (let x = 120; x < 1200; x += 240) el('circle', { cx: x, cy: Y + 96, r: 5, fill: '#e7eef6', stroke: '#2f6fbf', 'stroke-width': 1.6 });
  el('line', { x1: 0, y1: Y, x2: 1200, y2: Y, stroke: INK, 'stroke-width': 1.6 });

  // monte de solo de cobertura (esquerda)
  const soilPile = el('path', { fill: 'url(#zSoil)', stroke: INK, 'stroke-width': 1.4 });
  const soilGrass = el('path', { fill: 'url(#zGrass)' });

  // resíduos
  const COLS = ['#4f86c6', '#5a9d6e', '#efeadf', '#d9493f', '#8a8f99', '#2b3a5c', '#e2c86e', '#7fb0dd', '#ffffff', '#7a5a43', '#c9d3dc'];
  const N = 170, P = [];
  const gW = el('g', {});
  for (let i = 0; i < N; i++) {
    let u = rnd(), v = rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const px = 560 + u * 320 + v * 160, py = Y - 3 - v * 150;
    const s = 8 + rnd() * 12, r = rnd() * 360, c = COLS[Math.floor(rnd() * COLS.length)];
    const g = el('g', { opacity: 0 }, gW);
    const sh = rnd();
    if (sh < .5) { // saco
      el('path', { d: `M${-s} ${-s * .3} Q${-s * .9} ${-s} 0 ${-s * .85} Q${s} ${-s} ${s} ${-s * .2} Q${s * 1.1} ${s * .7} 0 ${s * .72} Q${-s * 1.1} ${s * .7} ${-s} ${-s * .3} Z`, fill: c, stroke: INK, 'stroke-width': 1 }, g);
      el('path', { d: `M${-s * .2} ${-s * .85} l${-s * .2} ${-s * .35} M${s * .1} ${-s * .85} l${s * .25} ${-s * .3}`, stroke: INK, 'stroke-width': 1, fill: 'none' }, g);
    } else if (sh < .78) { // caixa
      el('rect', { x: -s * .8, y: -s * .55, width: s * 1.6, height: s * 1.1, rx: 1.5, fill: c === '#ffffff' ? '#d8b98a' : c, stroke: INK, 'stroke-width': 1 }, g);
      el('path', { d: `M${-s * .8} ${-s * .15} H${s * .8}`, stroke: 'rgba(30,42,70,.45)', 'stroke-width': 1 }, g);
    } else { // garrafa / pedaço
      el('rect', { x: -s * .9, y: -s * .32, width: s * 1.8, height: s * .64, rx: s * .3, fill: c, stroke: INK, 'stroke-width': 1 }, g);
      el('rect', { x: s * .85, y: -s * .16, width: s * .3, height: s * .32, fill: INK }, g);
    }
    P.push({ g, px, py, s, r, d: rnd(), vis: false });
  }
  P.slice().sort((a, b) => a.px - b.px).forEach((q, k) => { q.lx = 262 + (k / N) * 816 + (rnd() - .5) * 12; q.lh = rnd(); });

  // camada de cobertura (por cima dos resíduos)
  const cover = el('path', { d: '', fill: 'url(#zSoil)', stroke: 'rgba(30,42,70,.55)', 'stroke-width': 1.2, 'stroke-linejoin': 'round' });

  // ---------- caminhão basculante (de ré: caçamba à esquerda, cabine à direita) ----------
  const tk = el('g', {});
  const cyl = el('line', { stroke: '#c9ccd3', 'stroke-width': 6, 'stroke-linecap': 'round' }, tk);
  const cylD = el('line', { stroke: '#4b5563', 'stroke-width': 9, 'stroke-linecap': 'round' }, tk);
  const box = el('g', {}, tk);
  el('path', { d: 'M0 -54 L-6 -140 L190 -140 L196 -54 Z', fill: 'url(#zBlue)', stroke: INK, 'stroke-width': 2 }, box);
  [34, 74, 114, 154].forEach(x => el('path', { d: `M${x} -56 L${x - 2} -138`, stroke: 'rgba(16,30,60,.45)', 'stroke-width': 3 }, box));
  el('rect', { x: -8, y: -146, width: 202, height: 8, rx: 2, fill: '#2d5687', stroke: INK, 'stroke-width': 1.6 }, box);
  el('path', { d: 'M190 -146 L212 -150 L212 -140 L192 -138 Z', fill: '#2d5687', stroke: INK, 'stroke-width': 1.4 }, box);
  const bt = el('text', { x: 95, y: -88, 'text-anchor': 'middle', 'font-family': 'Archivo,sans-serif', 'font-weight': 800, 'font-size': 22, fill: '#fff' }, box); bt.textContent = 'EcoBrooks';
  el('rect', { x: 40, y: -80, width: 110, height: 4, fill: '#e2231a' }, box);
  const gate = el('g', {}, box);
  el('rect', { x: -14, y: -140, width: 8, height: 86, fill: '#2d5687', stroke: INK, 'stroke-width': 1.6 }, gate);
  el('rect', { x: 4, y: -60, width: 196, height: 8, fill: '#2b2f36' }, tk);
  // cabine
  el('rect', { x: 200, y: -156, width: 6, height: 104, fill: '#4b5563' }, tk);
  el('path', { d: 'M210 -52 L210 -146 Q210 -152 216 -152 L270 -152 Q276 -152 279 -146 L304 -104 L306 -52 Z', fill: 'url(#zCab)', stroke: INK, 'stroke-width': 2 }, tk);
  el('path', { d: 'M220 -142 L264 -142 L290 -106 L220 -106 Z', fill: 'url(#zGlass)', stroke: INK, 'stroke-width': 1.4 }, tk);
  el('path', { d: 'M226 -138 L242 -138 L230 -110 L226 -110 Z', fill: '#fff', opacity: .35 }, tk);
  el('rect', { x: 210, y: -88, width: 96, height: 9, fill: '#e2231a' }, tk);
  el('path', { d: 'M246 -100 V-56', stroke: 'rgba(30,42,70,.35)', 'stroke-width': 1.2 }, tk);
  el('rect', { x: 300, y: -64, width: 12, height: 14, rx: 2, fill: '#2b2f36' }, tk);
  el('rect', { x: 302, y: -78, width: 6, height: 7, rx: 1, fill: '#ffd46b' }, tk);
  el('path', { d: 'M306 -130 l8 -2 v18 h-6', stroke: INK, 'stroke-width': 1.6, fill: '#2b2f36' }, tk);
  [42, 92, 262].forEach(x => {
    el('path', { d: `M${x - 28} -46 a28 28 0 0 1 56 0`, fill: '#2b2f36' }, tk);
    el('circle', { cx: x, cy: -22, r: 22, fill: '#23272e', stroke: INK, 'stroke-width': 1.6 }, tk);
    el('circle', { cx: x, cy: -22, r: 10, fill: '#c9ccd3', stroke: '#8a8f99' }, tk);
    el('circle', { cx: x, cy: -22, r: 3, fill: '#4b5563' }, tk);
  });

  // ---------- trator de esteira (virado para a direita) ----------
  const dz = el('g', {});
  const dzBody = el('g', {}, dz);
  // ripper
  el('path', { d: 'M10 -52 L-16 -50 L-24 -12 L-14 -10 L-6 -40 L10 -40 Z', fill: '#2b2f36', stroke: INK, 'stroke-width': 1.4 }, dzBody);
  // esteira
  el('rect', { x: 0, y: -46, width: 214, height: 46, rx: 23, fill: '#23272e', stroke: INK, 'stroke-width': 2 }, dz);
  const shoes = el('rect', { x: 2.5, y: -43.5, width: 209, height: 41, rx: 20.5, fill: 'none', stroke: '#5b626e', 'stroke-width': 5, 'stroke-dasharray': '7 5' }, dz);
  el('rect', { x: 26, y: -38, width: 160, height: 22, rx: 6, fill: '#3a404b' }, dz);
  const rollers = [52, 84, 116, 148].map(x => { el('circle', { cx: x, cy: -12, r: 8, fill: '#4b525e', stroke: INK, 'stroke-width': 1 }, dz); return x; });
  const idler = el('g', {}, dz); el('circle', { cx: 0, cy: 0, r: 17, fill: '#4b525e', stroke: INK, 'stroke-width': 1.4 }, idler); el('path', { d: 'M-12 0 H12 M0 -12 V12', stroke: '#2b2f36', 'stroke-width': 3 }, idler);
  const spr = el('g', {}, dz); el('circle', { cx: 0, cy: 0, r: 18, fill: '#4b525e', stroke: INK, 'stroke-width': 1.4 }, spr); el('circle', { cx: 0, cy: 0, r: 21, fill: 'none', stroke: '#2b2f36', 'stroke-width': 4, 'stroke-dasharray': '4 4' }, spr); el('circle', { cx: 0, cy: 0, r: 6, fill: '#2b2f36' }, spr);
  // corpo
  el('path', { d: 'M12 -46 L12 -94 L120 -94 L120 -46 Z', fill: 'url(#zYel)', stroke: INK, 'stroke-width': 2 }, dzBody);
  el('path', { d: 'M118 -46 L118 -110 Q118 -114 122 -114 L200 -114 L214 -94 L214 -46 Z', fill: 'url(#zYel)', stroke: INK, 'stroke-width': 2 }, dzBody);
  [-104, -96, -88, -80].forEach(y => el('rect', { x: 144, y, width: 50, height: 4, rx: 2, fill: '#2b2f36' }, dzBody));
  el('path', { d: 'M206 -110 L214 -96 L214 -50', stroke: '#b98600', 'stroke-width': 3, fill: 'none' }, dzBody);
  el('rect', { x: 6, y: -50, width: 214, height: 6, fill: '#2b2f36' }, dzBody);
  // cabine com proteção (ROPS)
  el('path', { d: 'M22 -94 L26 -168 L108 -168 L112 -94 Z', fill: '#e3a300', stroke: INK, 'stroke-width': 2 }, dzBody);
  el('path', { d: 'M32 -100 L35 -160 L64 -160 L64 -100 Z', fill: 'url(#zGlass)', stroke: INK, 'stroke-width': 1.4 }, dzBody);
  el('path', { d: 'M70 -100 L70 -160 L100 -160 L104 -100 Z', fill: 'url(#zGlass)', stroke: INK, 'stroke-width': 1.4 }, dzBody);
  el('path', { d: 'M38 -156 L50 -156 L40 -128 Z', fill: '#fff', opacity: .4 }, dzBody);
  el('rect', { x: 18, y: -176, width: 98, height: 10, rx: 3, fill: '#2b2f36' }, dzBody);
  const dl = el('text', { x: 24, y: -60, 'font-family': 'Archivo,sans-serif', 'font-weight': 800, 'font-size': 12, fill: INK }, dzBody); dl.textContent = 'EcoBrooks';
  el('rect', { x: 180, y: -148, width: 9, height: 36, rx: 2, fill: '#2b2f36' }, dzBody);
  el('rect', { x: 178, y: -152, width: 13, height: 6, rx: 2, fill: '#2b2f36' }, dzBody);
  el('rect', { x: 154, y: -128, width: 12, height: 16, rx: 3, fill: '#3a404b' }, dzBody);
  // braço, cilindro e lâmina
  el('path', { d: 'M96 -30 L232 -24', stroke: INK, 'stroke-width': 10, 'stroke-linecap': 'round' }, dz);
  el('path', { d: 'M96 -30 L232 -24', stroke: '#e3a300', 'stroke-width': 7, 'stroke-linecap': 'round' }, dz);
  el('path', { d: 'M160 -104 L238 -70', stroke: '#2b2f36', 'stroke-width': 9, 'stroke-linecap': 'round' }, dz);
  el('path', { d: 'M196 -88 L238 -70', stroke: '#d9dde3', 'stroke-width': 4, 'stroke-linecap': 'round' }, dz);
  const blade = el('g', {}, dz);
  el('path', { d: 'M230 -2 L254 -4 C266 -42 266 -84 252 -122 L232 -116 C244 -80 244 -40 230 -2 Z', fill: 'url(#zYelD)', stroke: INK, 'stroke-width': 2 }, blade);
  el('path', { d: 'M230 -2 L254 -4', stroke: '#2b2f36', 'stroke-width': 5, 'stroke-linecap': 'round' }, blade);
  el('path', { d: 'M236 -40 L246 -42 M238 -78 L250 -80', stroke: '#b98600', 'stroke-width': 2 }, blade);
  const puffs = [0, 1, 2, 3].map(() => el('circle', { cx: 184, cy: -156, r: 6, fill: 'rgba(60,64,72,.22)' }, dz));
  const dust = [0, 1, 2, 3, 4, 5].map(() => el('circle', { r: 4, fill: 'rgba(170,130,80,.35)' }));

  // rótulos finais
  const lb = el('g', { opacity: 0, 'font-family': 'Archivo,sans-serif', 'font-size': 16, 'font-weight': 600, fill: INK });
  lb.innerHTML = '<g><rect x="14" y="340" width="180" height="28" rx="14" fill="#fff" opacity=".9"/><text x="28" y="359">Resíduo compactado</text><path d="M194 354 L268 384" stroke="#e2231a" stroke-width="1.6" fill="none"/></g>' +
    '<g><rect x="990" y="312" width="176" height="28" rx="14" fill="#fff" opacity=".9"/><text x="1006" y="331">Cobertura de solo</text><path d="M1060 340 L1030 372" stroke="#e2231a" stroke-width="1.6" fill="none"/></g>' +
    '<g><rect x="430" y="470" width="260" height="28" rx="14" fill="#fff" opacity=".9"/><text x="446" y="489">Camadas anteriores e base</text></g>';

  // linha do tempo
  const T = { tIn: [0, .08], tip: [.09, .2], fall: [.11, .26], down: [.25, .31], tOut: [.29, .37], dIn: [.34, .42] };
  const stops = [[.42, 360], [.54, 860], [.59, 300], [.67, 850], [.71, 300], [.78, 840], [.82, 30], [.94, 856], [.99, 540]];
  const comps = [[.59, .67, 1, .8], [.71, .78, .8, .66]];

  let last = -1;
  function draw(p) {
    if (Math.abs(p - last) < .0003) return; last = p;
    // caminhão
    const tin = sm(seg(p, ...T.tIn)), tip = sm(seg(p, ...T.tip)) * (1 - sm(seg(p, ...T.down))), tout = sm(seg(p, ...T.tOut));
    const tx = lerp(1290, 880, tin) + tout * 420, tb = Math.sin(tin * Math.PI * 6) * (1 - tin) * 1.2;
    tk.setAttribute('transform', `translate(${tx.toFixed(1)} ${(Y + tb).toFixed(1)})`);
    const ang = -40 * tip;
    box.setAttribute('transform', `rotate(${ang.toFixed(2)} 4 -54)`);
    gate.setAttribute('transform', `rotate(${(-ang * .9).toFixed(2)} -10 -140)`);
    const a = ang * Math.PI / 180, bx = 4 + (150 - 4) * Math.cos(a) - (-60 + 54) * Math.sin(a), by = -54 + (150 - 4) * Math.sin(a) + (-60 + 54) * Math.cos(a);
    cylD.setAttribute('x1', 170); cylD.setAttribute('y1', -58); cylD.setAttribute('x2', (170 + (bx - 170) * .5).toFixed(1)); cylD.setAttribute('y2', (-58 + (by + 58) * .5).toFixed(1));
    cyl.setAttribute('x1', 170); cyl.setAttribute('y1', -58); cyl.setAttribute('x2', bx.toFixed(1)); cyl.setAttribute('y2', by.toFixed(1));
    cyl.setAttribute('opacity', tip > .02 ? 1 : 0); cylD.setAttribute('opacity', tip > .02 ? 1 : 0);

    // trator: posição pela sequência de paradas
    const enter = sm(seg(p, ...T.dIn));
    let dx = lerp(-300, 360, enter);
    if (p >= stops[0][0]) for (let i = 0; i < stops.length - 1; i++) { const [s0, x0] = stops[i], [s1, x1] = stops[i + 1]; if (p >= s0) dx = lerp(x0, x1, sm(seg(p, s0, s1))); }
    const front = dx + 254;
    let k = 1; for (const [s0, s1, k0, k1] of comps) if (p >= s0) k = lerp(k0, k1, sm(seg(p, s0, s1)));
    const thick = 42 * k;
    const ride = sm(seg(p, .44, .5)) * clamp((dx + 110 - 262) / 50) * clamp((1078 - dx - 110) / 50);
    const covH = 14 * sm(seg(p, .84, .88));
    const bob = Math.sin(dx * .09) * 1.1 * (p > .34 && p < .99 ? 1 : 0);
    const dy = -(thick * .9 + covH) * ride + bob;
    dz.setAttribute('transform', `translate(${dx.toFixed(1)} ${(Y + dy).toFixed(1)})`);
    shoes.setAttribute('stroke-dashoffset', (-dx).toFixed(1));
    idler.setAttribute('transform', `translate(196 -23) rotate(${(dx * 3.4).toFixed(0)})`);
    spr.setAttribute('transform', `translate(22 -24) rotate(${(dx * 3.2).toFixed(0)})`);
    const pushing = (p > .43 && p < .54) || (p > .6 && p < .67) || (p > .72 && p < .78) || (p > .83 && p < .94);
    blade.setAttribute('transform', `translate(0 ${pushing ? 0 : -6})`);
    const on = p > .33 && p < .99;
    puffs.forEach((c, i) => { const q = ((dx * .015 + i / 4) % 1 + 1) % 1; c.setAttribute('cy', (-156 - q * 46).toFixed(1)); c.setAttribute('cx', (184 - q * 22).toFixed(1)); c.setAttribute('r', (5 + q * 11).toFixed(1)); c.setAttribute('opacity', (on ? (1 - q) * .9 : 0).toFixed(2)); });

    // resíduos
    const maxFront = p < .54 ? front : 2000;
    for (const q of P) {
      const t0 = T.fall[0] + q.d * .1, fall = seg(p, t0, t0 + .05);
      const show = p >= t0;
      if (show !== q.vis) { q.g.setAttribute('opacity', show ? 1 : 0); q.vis = show; }
      if (!show) continue;
      const sx = tx - 10 - q.d * 20, sy = Y - 96 + q.d * 20;
      let x = lerp(sx, q.px, sm(fall)), y = lerp(sy, q.py, fall * fall);
      const sp = p >= .42 ? sm(clamp((maxFront - q.px + 20) / 110)) : 0;
      const ly = Y - 5 - q.lh * Math.max(thick - 12, 6);
      x = lerp(x, q.lx, sp); y = lerp(y, ly, sp);
      const scy = lerp(1, .55 + .45 * (k - .66) / .34, sp);
      q.g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(q.r * (1 - sp * .75)).toFixed(0)}) scale(1 ${scy.toFixed(2)})`);
    }
    // poeira na lâmina
    dust.forEach((c, i) => { const q = ((dx * .025 + i / 6) % 1 + 1) % 1; c.setAttribute('cx', (front + 6 + q * 34).toFixed(1)); c.setAttribute('cy', (Y + dy - 8 - q * 34).toFixed(1)); c.setAttribute('r', (3 + q * 10).toFixed(1)); c.setAttribute('opacity', pushing ? ((1 - q) * .9).toFixed(2) : 0); });
    // cobertura de solo
    const cv = seg(p, .83, .94);
    const covW = cv >= 1 ? 828 : cv > 0 ? clamp(front - 250, 0, 828) : 0;
    if (covW > 2 && covH > .5) {
      const top = Y - thick - covH + 3; let d = `M250 ${Y} L250 ${top}`;
      for (let x = 262; x < 250 + covW; x += 22) d += ` L${x} ${(top + Math.sin(x * .13) * 1.6).toFixed(1)}`;
      const ex = 250 + covW; d += ` L${ex} ${top} Q${ex + 14} ${top + 2} ${ex + 22} ${Y} Z`;
      cover.setAttribute('d', d);
    } else cover.setAttribute('d', '');
    const ph = 70 * (1 - sm(cv) * .85);
    soilPile.setAttribute('d', `M20 ${Y} Q64 ${Y - ph * 1.1} 136 ${Y - ph} Q206 ${Y - ph * .9} 246 ${Y} Z`);
    soilGrass.setAttribute('d', `M60 ${Y - ph * .72} Q110 ${Y - ph * 1.02} 150 ${Y - ph * .98} Q170 ${Y - ph * .9} 180 ${Y - ph * .8} Q120 ${Y - ph * .86} 60 ${Y - ph * .72} Z`);
    lb.setAttribute('opacity', sm(seg(p, .95, .99)).toFixed(2));
    const passes = p < .54 ? (p > .43 ? 1 : 0) : p < .67 ? 2 : p < .78 ? 3 : 3;
    const focus = p < .33 ? Math.min(tx + 90, 1010) : p < .4 ? lerp(820, dx + 130, sm(seg(p, .33, .4))) : dx + 130;
    return { step: p < .37 ? 0 : p < .55 ? 1 : p < .8 ? 2 : 3, passes, focus };
  }
  return { draw };
};
