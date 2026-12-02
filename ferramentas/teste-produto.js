/* Teste da página do produto: rode no console com o site aberto:
   eval(await (await fetch("ferramentas/teste-produto.js")).text())
   Abre os produtos de nome mais longo e os kits e confere se algo fica coberto, cortado ou fora da tela. */
(async () => {
  const W = innerWidth, H = innerHeight, out = { size: `${W}x${H}`, testados: 0, problems: [] };
  const P = m => out.problems.push(m);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const inter = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2;
  const prods = window.PRODUCTS.filter(p => !p.off);
  const pick = [...prods].sort((a, b) => b.nome.length - a.nome.length).slice(0, 6).concat(prods.filter(p => p.kit).slice(0, 3));
  const ids = [...new Set(pick.map(p => p.id))];
  const pdp = document.getElementById('pdp');
  for (const id of ids) {
    location.hash = 'produto-' + id; await sleep(pdp.classList.contains('is-open') ? 2800 : 2200);
    out.testados++;
    const q = s => pdp.querySelector(s), r = s => q(s)?.getBoundingClientRect();
    const name = q('#pdpName');
    if (name.scrollWidth > name.clientWidth + 2) P(`${id}: nome cortado`);
    const mobile = W <= 900;
    const targets = ['#pdpAdd', '#pdpFav', '#qtyPlus', '#qtyMinus', '#pdpClose', '#pdpNext', '#pdpPrev', '.pdp__sizes button'];
    if (mobile) { pdp.scrollTop = pdp.scrollHeight; q('.pdp__inner') && (q('.pdp__inner').scrollTop = 1e6); await sleep(300); }
    for (const s of targets) {
      const el = q(s); if (!el) { P(`${id}: não achei ${s}`); continue; }
      const b = el.getBoundingClientRect(); if (b.width < 2) continue;
      if (b.right > W + 1 || b.left < -1) P(`${id}: ${s} fora da tela na horizontal`);
      if (b.bottom < 0 || b.top > H) { if (!mobile) P(`${id}: ${s} fora da tela na vertical`); continue; }
      const hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
      if (hit && hit !== el && !el.contains(hit) && !hit.closest('#cursor')) P(`${id}: ${s} coberto por ${hit.className || hit.tagName}`);
    }
    if (!mobile) {
      const info = r('.pdp__info'), nav = r('.pdp__nav'), vis = r('.pdp__visual');
      if (inter(info, nav)) P(`${id}: informações encostam no trilho`);
      const inf = q('.pdp__info'); if (inf.scrollHeight > inf.clientHeight + 4) P(`${id}: informações precisam de rolagem (${inf.scrollHeight - inf.clientHeight}px)`);
      if (vis.bottom > nav.top + 2) P(`${id}: produto desce sobre o trilho`);
    }
    if (document.documentElement.scrollWidth > W + 1 || pdp.scrollWidth > W + 1) P(`${id}: rolagem lateral`);
  }
  history.replaceState(null, '', location.pathname + location.search);
  document.getElementById('pdpClose').click(); await sleep(1400);
  return out;
})()
