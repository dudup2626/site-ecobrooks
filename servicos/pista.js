/* Pista: o caminhão entra pela direita, freia no centro, mostra os detalhes e sai pela esquerda, tudo guiado pela rolagem. */
window.Pista = function (sec) {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const truck = sec.querySelector('.truck'), hubs = [...sec.querySelectorAll('.hub')], word = sec.querySelector('.bigword');
  const heads = [...sec.querySelectorAll('.hl > div')], cos = [...sec.querySelectorAll('.co')], bar = sec.querySelector('#pbar');
  const dust = [...sec.querySelectorAll('.dust i')], road = sec.querySelector('.road');
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const eOut = x => 1 - Math.pow(1 - x, 3), eIn = x => x * x * x;
  if (reduce) { cos.forEach(c => c.classList.add('on')); heads.forEach((h, i) => h.classList.toggle('on', i === 1)); return; }

  let vis = false, raf = 0, p = 0, pT = 0, lastX = 0, head = -1, coOn = null;
  new IntersectionObserver(es => es.forEach(e => { vis = e.isIntersecting; if (vis && !raf) raf = requestAnimationFrame(tick); }), { rootMargin: '10% 0px' }).observe(sec);

  function tick(now) {
    raf = 0; if (!vis) return;
    const r = sec.getBoundingClientRect(), vh = innerHeight, vw = innerWidth;
    pT = clamp(-r.top / (r.height - vh));
    p += (pT - p) * .12; if (Math.abs(pT - p) < .0004) p = pT;
    const w = truck.offsetWidth, left = (vw - w) / 2;
    const inX = vw - left + 40, outX = -(left + w + 60);
    let x, k;
    if (p < .38) { k = eOut(seg(p, 0, .38)); x = inX * (1 - k); }
    else if (p < .62) x = 0;
    else { k = eIn(seg(p, .62, 1)); x = outX * k; }
    const v = x - lastX; lastX = x;
    const speed = clamp(Math.abs(v) / 18);
    const idle = p >= .38 && p < .62 ? Math.sin(now / 70) * .6 : 0;            // motor ligado, parado
    const bob = Math.sin(x * .045) * 1.4 * clamp(Math.abs(v) / 4) + idle;
    const pitch = p < .38 ? -(1 - seg(p, .25, .38)) * seg(p, .2, .3) * .9 : p > .62 ? seg(p, .62, .7) * (1 - seg(p, .7, .8)) * .6 : 0;   // freia e arranca
    truck.style.transform = `translate3d(${x.toFixed(1)}px, ${bob.toFixed(2)}px, 0) rotate(${pitch.toFixed(2)}deg)`;
    const R = w * .066 * .8;                                                     // raio do pneu na tela
    const ang = (x / R) * 57.2958;
    hubs.forEach(h => h.style.transform = `rotate(${ang.toFixed(1)}deg)`);
    truck.style.setProperty('--sp', (speed * .9).toFixed(2));
    truck.style.setProperty('--beam', (p > .38 && p < .62 ? .25 : .5).toString());
    dust.forEach((d, i) => { const q = ((now / 600 + i / dust.length) % 1); d.style.transform = `translate(${(q * 160).toFixed(0)}px, ${(-q * 50 - i * 4).toFixed(0)}px) scale(${(1 + q * 2.2).toFixed(2)})`; d.style.opacity = (speed * (1 - q) * .9).toFixed(2); });
    road.style.setProperty('--lx', (-p * vw * .6).toFixed(0) + 'px');
    word.style.transform = `translate3d(${(vw * .25 - p * vw * 1.2).toFixed(0)}px,0,0)`;
    const h = p < .33 ? 0 : p < .66 ? 1 : 2;
    if (h !== head) { head = h; heads.forEach((el, i) => el.classList.toggle('on', i === h)); }
    const on = p > .4 && p < .62;
    if (on !== coOn) { coOn = on; cos.forEach((c, i) => { c.style.transitionDelay = on ? (i * .12) + 's' : '0s'; c.classList.toggle('on', on); }); }
    bar.style.setProperty('--k', p.toFixed(3));
    raf = requestAnimationFrame(tick);
  }
  addEventListener('scroll', () => { if (vis && !raf) raf = requestAnimationFrame(tick); }, { passive: true });
};
