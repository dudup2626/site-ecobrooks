/* Comportamento comum das páginas de serviço: entradas, demonstração passo a passo, galeria com ampliação. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // entradas
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
  $$('.rv').forEach(el => reduce ? el.classList.add('in') : io.observe(el));

  // aba atual visível na barra
  const cur = $('.tabs [aria-current="page"]'); if (cur) cur.scrollIntoView({ block: 'nearest', inline: 'center' });

  // desenhos animados: rodam só quando aparecem
  window.whenVisible = function (el, api) {
    new IntersectionObserver(es => es.forEach(e => e.isIntersecting && !reduce ? api.start() : api.stop()), { threshold: .1 }).observe(el);
    if (reduce && api.still) api.still();
  };

  // demonstração
  const player = $('.player');
  if (player) {
    const frames = $$('.frame', player), btns = $$('.steps button', player), bars = $$('.bars i', player);
    const DUR = 5200; let i = 0, t = 0, last = 0, playing = !reduce, visible = false, hover = false;
    const go = n => { i = (n + frames.length) % frames.length; t = 0; frames.forEach((f, k) => f.classList.toggle('on', k === i)); btns.forEach((b, k) => b.setAttribute('aria-selected', k === i)); bars.forEach((b, k) => b.style.setProperty('--k', k < i ? 1 : 0)); const li = btns[i].parentElement; if (innerWidth < 900) li.parentElement.scrollTo({ left: li.offsetLeft - 8, behavior: 'smooth' }); };
    btns.forEach((b, k) => b.addEventListener('click', () => { go(k); }));
    $('.pprev', player)?.addEventListener('click', () => go(i - 1));
    $('.pnext', player)?.addEventListener('click', () => go(i + 1));
    const pp = $('.pplay', player);
    pp?.addEventListener('click', () => { playing = !playing; pp.textContent = playing ? '❚❚' : '▶'; pp.setAttribute('aria-label', playing ? 'Pausar' : 'Reproduzir'); });
    player.addEventListener('mouseenter', () => hover = true); player.addEventListener('mouseleave', () => hover = false);
    player.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1); });
    new IntersectionObserver(es => es.forEach(e => visible = e.isIntersecting), { threshold: .3 }).observe(player);
    const tick = now => { const dt = Math.min(64, now - last); last = now; if (playing && visible && !hover) { t += dt; if (t >= DUR) go(i + 1); } bars[i]?.style.setProperty('--k', (t / DUR).toFixed(3)); requestAnimationFrame(tick); };
    go(0); requestAnimationFrame(n => { last = n; tick(n); });
  }

  // galeria
  const dlg = $('dialog.lb');
  if (dlg) {
    const items = $$('.gal button'), im = $('img', dlg), cap = $('.lbcap', dlg); let k = 0;
    const show = n => { k = (n + items.length) % items.length; const s = items[k].querySelector('img'); im.src = s.src; im.alt = s.alt; cap.textContent = s.alt; };
    items.forEach((b, n) => b.addEventListener('click', () => { show(n); dlg.showModal(); }));
    $('.lbprev', dlg).addEventListener('click', () => show(k - 1));
    $('.lbnext', dlg).addEventListener('click', () => show(k + 1));
    $('.lbclose', dlg).addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(k + 1); if (e.key === 'ArrowLeft') show(k - 1); });
  }
})();
