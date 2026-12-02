/* Teste de layout: rode no console do navegador com o site aberto:
   eval(await (await fetch("ferramentas/teste-layout.js")).text())
   Percorre a página e lista botões cobertos, textos cortados, objetos 3D encostando e rolagem lateral. */
(async () => {
  const W = innerWidth, H = innerHeight, out = { size: `${W}x${H}`, problems: [] };
  const P = m => out.problems.push(m);
  const vis = el => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    return r.width > 2 && r.height > 2 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > .05; };
  const inter = (a, b) => { const x = Math.min(a.right, b.right) - Math.max(a.left, b.left), y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); return x > 2 && y > 2 ? x * y : 0; };
  const name = el => (el.id ? '#' + el.id : '') + '.' + [...el.classList].join('.') + (el.getAttribute('aria-label') ? `[${el.getAttribute('aria-label').slice(0, 30)}]` : '');
  if (document.documentElement.scrollWidth > W + 1) P(`overflow horizontal: ${document.documentElement.scrollWidth}`);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  // percorre a página em passos e testa os clicáveis visíveis
  const sh = document.documentElement.scrollHeight; const seen = new Set();
  for (let y = 0; y < sh; y += Math.round(H * .8)) {
    (window.__lenis || window.lenis)?.scrollTo?.(y, { immediate: true }); scrollTo(0, y); await sleep(750);
    document.querySelectorAll('a[href],button,input,[role=tab]').forEach(el => {
      if (el.closest('#pdp,#cart,#search,#mmenu,#mobileMenu,.fpsm') || !vis(el)) return;
      const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > H || r.right < 0 || r.left > W) return;
      const cx = Math.min(Math.max(r.left + r.width / 2, 1), W - 1), cy = Math.min(Math.max(r.top + r.height / 2, 1), H - 1);
      const hit = document.elementFromPoint(cx, cy);
      if (hit && hit !== el && !el.contains(hit) && !hit.closest('#cursor,.header,.secbar')) { /* header e barra fixa: o conteúdo passa por baixo ao rolar, é esperado */
        const k = name(el) + '<' + name(hit); if (!seen.has(k)) { seen.add(k); P(`coberto: ${name(el)} por ${name(hit)} (y=${y})`); }
      }
      if (el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflow !== 'visible') P(`texto cortado: ${name(el)}`);
    });
    // objetos 3D x textos/clicáveis no hero
    if (y === 0) {
      const objs = [...document.querySelectorAll('.obj3d')].filter(vis).map(o => [o, o.getBoundingClientRect()]);
      const others = [...document.querySelectorAll('.hero__label,.hero__title .line,.hero__bar,.hero__lead,.hero__ctas a,.header a,.header button')].filter(vis);
      objs.forEach(([o, ro]) => others.forEach(t => { const a = inter(ro, t.getBoundingClientRect()); if (a > ro.width * ro.height * .08) P(`3D ${o.dataset['3d'] || name(o)} encosta em ${name(t)} (${Math.round(a / (ro.width * ro.height) * 100)}%)`); }));
      document.querySelectorAll('.hero__title .line').forEach(l => { const r = l.getBoundingClientRect(); const hb = document.querySelector('.header').getBoundingClientRect(); if (r.top < hb.bottom - 4) P('título encosta no header'); if (r.right > W) P('título sai da tela'); });
    }
  }
  // títulos/nomes cortados
  document.querySelectorAll('h1,h2,h3,.card__name,.vsec__title').forEach(h => { if (h.closest('[aria-hidden=true]')) return; const r = h.getBoundingClientRect(); if ((getComputedStyle(h).overflow !== 'visible' && h.scrollWidth > h.clientWidth + 2) || r.left + h.scrollWidth > W + 1) P(`título largo demais: ${name(h)} "${h.textContent.trim().slice(0, 30)}"`); });
  scrollTo(0, 0); (window.__lenis || window.lenis)?.scrollTo?.(0, { immediate: true });
  return out;
})()
