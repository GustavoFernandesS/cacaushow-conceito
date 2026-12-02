/* =====================================================================
   CACAU SHOW · CONCEITO — main.js
   Etapa 2: estrutura e funcionalidades (loader, header, hero, vitrine,
   página do produto com #produto-<id>, sacola, busca, newsletter).
   ===================================================================== */
(() => {
  'use strict';

  /* ---------- utilidades ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const params = new URLSearchParams(location.search);
  const REF = params.has('ref');                       // pré-visualização com fotos de referência
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const brl = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const em = t => t.replace(/\*(.+?)\*/g, '<em>$1</em>');
  const body = document.body;

  const SECS = window.SECTIONS.filter(s => window.PRODUCTS.some(p => p.secao === s.id && !p.off));  // seção sem produto some
  const PRODS = window.PRODUCTS.filter(p => !p.off);
  const ORDER = SECS.flatMap(s => PRODS.filter(p => p.secao === s.id));   // ordem de navegação
  const BY_ID = Object.fromEntries(ORDER.map(p => [p.id, p]));
  const SEC_BY_ID = Object.fromEntries(SECS.map(s => [s.id, s]));

  /* ---------- slots de imagem ---------- */
  const ASSETS = new Set(window.ASSETS || []);
  const dims = el => (el.dataset.size || '').match(/(\d+)\s*×\s*(\d+)/)?.slice(1).map(Number) || [1000, 1500];

  function resolveSrc(el) {
    const src = el.dataset.img;
    if (src) {
      const webp = src.replace(/\.(png|jpe?g)$/i, '.webp');
      if (webp !== src && ASSETS.has(webp)) return webp;
      if (ASSETS.has(src)) return src;
    }
    if (REF && el.dataset.ref) {
      const r = `referencias/${el.dataset.ref}/original.png`;
      if (ASSETS.has(r)) return r;
    }
    return null;
  }

  function fillSlot(el) {
    const key = (el.dataset.img || '') + (REF ? '|ref' : '');
    if (el.dataset.filled === key) return;
    el.dataset.filled = key;
    const src = resolveSrc(el);
    el.replaceChildren();
    if (src) {
      const img = new Image();
      const [w, h] = dims(el);
      img.width = w; img.height = h;
      img.alt = el.dataset.alt || '';
      img.decoding = 'async';
      if (!el.hasAttribute('data-eager')) img.loading = 'lazy';
      img.src = src;
      el.appendChild(img);
      el.classList.add('has-img');
    } else {
      el.classList.remove('has-img');
      const name = (el.dataset.img || '').split('/').pop();
      el.insertAdjacentHTML('beforeend', `<span class="slot__ph"><b>${name}</b>${el.dataset.size || ''}</span>`);
    }
  }

  function fill3d(el) {
    const base = el.dataset['3d'];
    el.replaceChildren();
    if (ASSETS.has(base + '.webm')) {
      const v = document.createElement('video');
      Object.assign(v, { muted: true, loop: true, autoplay: true, playsInline: true });
      v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
      v.src = base + '.webm';
      el.appendChild(v);
    } else if (ASSETS.has(base + '.png')) {
      const [w, h] = dims(el);
      el.insertAdjacentHTML('beforeend', `<img src="${base}.png" width="${w}" height="${h}" alt="" decoding="async">`);
    } else {
      el.insertAdjacentHTML('beforeend', `<span class="slot__ph"><b>${base.split('/').pop()}</b>${el.dataset.size || ''}</span>`);
    }
  }

  /* ---------- rolagem suave (Lenis) ---------- */
  gsap.registerPlugin(ScrollTrigger, Flip);
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  let locks = 0;
  const lock = () => { if (locks++ === 0) { lenis?.stop(); document.documentElement.style.overflow = 'hidden'; } };
  const unlock = () => { if (locks > 0 && --locks === 0) { lenis?.start(); document.documentElement.style.overflow = ''; } };

  const secbarH = () => $('#secbar').offsetHeight;
  function scrollToTarget(target) {
    const el = typeof target === 'string' ? $(target) : target;
    if (!el) return;
    const offset = el.classList.contains('vsec') ? -secbarH() + 1 : 0;
    if (lenis) lenis.scrollTo(el, { offset, duration: 1.4, easing: t => 1 - Math.pow(1 - t, 4) });
    else window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + offset, behavior: reduce ? 'auto' : 'smooth' });
  }

  /* ---------- montagem: menus ---------- */
  $('#headerNav').innerHTML = SECS.map(s => `<a href="#sec-${s.id}" data-scroll data-sec="${s.id}">${s.nome}</a>`).join('');
  $('#mobileNav').innerHTML = SECS.map((s, i) =>
    `<a href="#sec-${s.id}" data-scroll data-menu-link><span>${s.nome}<em>0${i + 1}</em></span></a>`).join('');
  $('#footerCols').innerHTML = SECS.map(s => `<li><a href="#sec-${s.id}" data-scroll>${s.nome}</a></li>`).join('');

  /* ---------- montagem: efeitos de fundo ---------- */
  function rand(seed) { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }
  function wavePath(amp, y) {
    let d = `M0 ${y}`;
    for (let x = 0; x < 2880; x += 360) d += ` Q${x + 180} ${y + (x / 360 % 2 ? amp : -amp)} ${x + 360} ${y}`;
    return d + ' V180 H0 Z';
  }
  const FX = {
    neve: () => '',
    ondas: () => `
      <svg class="w1" viewBox="0 0 2880 180" preserveAspectRatio="none" aria-hidden="true"><path d="${wavePath(34, 96)}" fill="rgba(138,67,42,.10)"/></svg>
      <svg class="w2" viewBox="0 0 2880 180" preserveAspectRatio="none" aria-hidden="true"><path d="${wavePath(26, 110)}" fill="rgba(138,67,42,.08)"/></svg>
      <svg class="w3" viewBox="0 0 2880 180" preserveAspectRatio="none" aria-hidden="true"><path d="${wavePath(22, 120)}" fill="rgba(58,24,12,.06)"/></svg>`,
    orbes: () => [
      ['8%', '12%', '300px', 'rgba(252,222,198,.10)', '22s', '70px', '50px'],
      ['62%', '4%', '260px', 'rgba(201,164,92,.13)', '26s', '-80px', '60px'],
      ['78%', '58%', '320px', 'rgba(252,222,198,.08)', '30s', '-50px', '-70px'],
      ['24%', '66%', '240px', 'rgba(201,164,92,.10)', '24s', '60px', '-40px']
    ].map(([l, t, s, o, d, tx, ty]) =>
      `<i style="left:${l};top:${t};--s:${s};--o:${o};--d:${d};--tx:${tx};--ty:${ty}"></i>`).join(''),
    pinceladas: () => `
      <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" fill="none" stroke-linecap="round">
        <path d="M-40 160 C 220 60, 420 260, 700 150 S 1180 60, 1500 170" stroke="#e9b019" stroke-width="54" opacity=".20"/>
        <path d="M-60 520 C 260 430, 520 640, 860 540 S 1280 430, 1520 560" stroke="#855532" stroke-width="38" opacity=".12"/>
        <path d="M120 820 C 420 720, 640 880, 980 790 S 1300 700, 1480 760" stroke="#c8af8a" stroke-width="70" opacity=".22"/>
        <path d="M980 40 C 1100 140, 1220 120, 1400 240" stroke="#fcd53a" stroke-width="28" opacity=".22"/>
        <path d="M40 330 C 140 300, 220 380, 340 350" stroke="#b77b08" stroke-width="18" opacity=".18"/>
      </svg>`,
    linhas: () => '<span class="sweep"></span><span class="sweep s2"></span>',
    bolhas: () => {
      const r = rand(7);
      return Array.from({ length: 16 }, () => {
        const s = 6 + r() * 26, d = 14 + r() * 16, dl = -r() * 30, l = r() * 100, dx = (r() - .5) * 120;
        return `<i style="left:${l.toFixed(1)}%;--s:${s.toFixed(0)}px;--d:${d.toFixed(1)}s;--dl:${dl.toFixed(1)}s;--dx:${dx.toFixed(0)}px"></i>`;
      }).join('');
    },
    ripple: () => [['18%', '30%'], ['82%', '72%']]
      .map(([l, t]) => `<span class="rp" style="left:${l};top:${t}"><i></i><i></i><i></i></span>`).join('')
  };

  /* ---------- montagem: vitrine ---------- */
  const cardHTML = (p, i) => `
    <article class="card" data-id="${p.id}" style="--c1:${p.c1};--c2:${p.c2}">
      <div class="card__media" data-cursor="ver">
        <a class="card__hit" href="#produto-${p.id}" data-open="${p.id}" aria-label="Ver detalhes: ${p.nome}"></a>
        <span class="card__halo" aria-hidden="true"></span>
        <div class="card__img slot" data-img="${p.img}" data-ref="${p.id}" data-alt="${p.nome}" data-size="${p.kit ? '1200×1600' : '1000×1500'} PNG"></div>
        <span class="card__shine" aria-hidden="true"></span>
        <span class="card__tag ui" aria-hidden="true">${p.linha}</span>
        <span class="card__num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
        <div class="card__actions">
          <a class="card__more" href="#produto-${p.id}" data-open="${p.id}" tabindex="-1">Ver detalhes</a>
          <button class="card__add" type="button" data-add="${p.id}" aria-label="Adicionar ${p.nome} à sacola"><svg aria-hidden="true"><use href="#i-plus"/></svg></button>
        </div>
      </div>
      <a class="card__body" href="#produto-${p.id}" data-open="${p.id}" tabindex="-1">
        <span class="card__line ui">${p.tamanhos.map(t => t.t).join(' · ')}</span>
        <h3 class="card__name">${p.nome}</h3>
        <span class="card__price">${brl(p.preco)}</span>
      </a>
    </article>`;

  $('#vitrine').innerHTML = SECS.map((s, i) => {
    const ps = PRODS.filter(p => p.secao === s.id);
    if (!ps.length) return '';
    return `
    <section class="vsec vsec--${s.tema} vsec--${s.lado}" id="sec-${s.id}" data-sec="${s.id}" style="--bg:${s.bg}" aria-labelledby="t-${s.id}">
      <div class="vsec__bg"></div>
      <div class="vsec__fx fx-${s.efeito}" aria-hidden="true">${FX[s.efeito]()}</div>
      <span class="vsec__bignum" aria-hidden="true">${i + 1}</span>
      <div class="vsec__head">
        <div class="vsec__banner slot slot--cover" data-img="${s.banner}" data-alt="${s.nome}" data-size="2000×1375 JPG"></div>
        <div class="vsec__text">
          <div class="vsec__index"><span class="num">0${i + 1}</span><span class="ui">${s.kicker}</span></div>
          <h2 class="vsec__title reveal-words" id="t-${s.id}">${em(s.titulo)}</h2>
          <p class="vsec__desc">${s.texto}</p>
          <span class="vsec__count ui">${ps.length} criações</span>
        </div>
      </div>
      <div class="grid${ps.length === 3 ? ' grid--3' : ''}">${ps.map(cardHTML).join('')}</div>
    </section>`;
  }).join('');

  /* números que dependem de quantos produtos estão ativos */
  const heroCount = $('.hero__bar > div:nth-child(3) .num');
  if (heroCount) heroCount.textContent = ORDER.length;

  /* barra de seções */
  const track = $('#secbarTrack');
  track.insertAdjacentHTML('beforeend', SECS.map(s =>
    `<button class="secbar__btn" type="button" role="tab" aria-selected="false" data-sec="${s.id}">${s.nome}</button>`).join(''));

  /* preenche todos os slots */
  $$('.slot').forEach(fillSlot);
  $$('.obj3d').forEach(fill3d);

  /* divide títulos em palavras (para revelar na rolagem) */
  $$('.reveal-words').forEach(el => {
    const parts = [];
    el.childNodes.forEach(n => {
      if (n.nodeType === 3) n.textContent.split(/\s+/).filter(Boolean).forEach(w => parts.push(`<span class="w"><span>${w}</span></span>`));
      else parts.push(`<span class="w"><span>${n.outerHTML}</span></span>`);
    });
    el.innerHTML = parts.join(' ');
  });

  /* ---------- pílula da barra de seções ---------- */
  const pill = { l: $('.secbar__pill .l'), m: $('.secbar__pill .m'), r: $('.secbar__pill .r') };
  let activeSec = null;
  function movePill(btn, instant) {
    if (!btn) { gsap.to(Object.values(pill), { opacity: 0, duration: .3 }); return; }
    const x = btn.offsetLeft, w = btn.offsetWidth, d = instant || reduce ? 0 : .7, ease = 'expo.out';
    gsap.to(Object.values(pill), { opacity: 1, duration: .3 });
    gsap.to(pill.l, { x, duration: d, ease });
    gsap.to(pill.m, { x: x + 17, scaleX: Math.max(w - 34, 0) / 100, duration: d, ease });
    gsap.to(pill.r, { x: x + w - 17, duration: d, ease });
  }
  function setActive(id) {
    if (activeSec === id) return;
    activeSec = id;
    $$('.secbar__btn').forEach(b => { const on = b.dataset.sec === id; b.classList.toggle('is-active', on); b.setAttribute('aria-selected', on); });
    $$('#headerNav a').forEach(a => a.classList.toggle('is-active', a.dataset.sec === id));
    const btn = $(`.secbar__btn[data-sec="${id}"]`);
    movePill(btn);
    if (btn && track.scrollWidth > track.clientWidth) {
      track.scrollTo({ left: btn.offsetLeft - (track.clientWidth - btn.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
    }
  }
  gsap.set(Object.values(pill), { opacity: 0 });
  track.addEventListener('click', e => {
    const b = e.target.closest('.secbar__btn');
    if (b) scrollToTarget(`#sec-${b.dataset.sec}`);
  });
  $$('.vsec').forEach(sec => ScrollTrigger.create({
    trigger: sec, start: 'top 55%', end: 'bottom 55%',
    onToggle: self => { if (self.isActive) setActive(sec.dataset.sec); }
  }));
  ScrollTrigger.create({ trigger: '#vitrine', start: 'top 55%', end: 'bottom 55%', onLeaveBack: () => { activeSec = null; setActive(null); movePill(null); $$('.secbar__btn').forEach(b => b.classList.remove('is-active')); } });
  addEventListener('resize', () => { const b = $('.secbar__btn.is-active'); if (b) movePill(b, true); });

  /* ---------- header: transparente no hero, some ao descer, volta ao subir ---------- */
  const header = $('#header');
  let lastY = 0, ticking = false, heroEnd = 0, introEnd = 0;
  const measureScroll = () => {
    heroEnd = $('#hero').offsetHeight - header.offsetHeight;
    const intro = $('#intro');
    introEnd = intro.offsetTop + intro.offsetHeight + 10;
  };
  measureScroll();
  addEventListener('resize', measureScroll);
  addEventListener('load', measureScroll);
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = scrollY;
      header.classList.toggle('is-solid', y > heroEnd);
      const pastIntro = y > introEnd;
      const hide = pastIntro && y > lastY && !body.classList.contains('menu-open');
      header.classList.toggle('is-hidden', hide);
      body.classList.toggle('header-shown', pastIntro && !hide);
      lastY = y; ticking = false;
    });
  }
  addEventListener('scroll', onScroll, { passive: true });

  /* ---------- links de rolagem ---------- */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-scroll]');
    if (!a) return;
    const href = a.getAttribute('href');
    if (!href?.startsWith('#')) return;
    e.preventDefault();
    if (body.classList.contains('menu-open')) toggleMenu(false);
    if (a.hasAttribute('data-close-cart')) closeCart();
    scrollToTarget(href === '#topo' ? '#hero' : href);
  });

  /* ---------- menu do celular ---------- */
  const menuBtn = $('#openMenu'), mmenu = $('#mobileMenu');
  function toggleMenu(open = !body.classList.contains('menu-open')) {
    body.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    mmenu.setAttribute('aria-hidden', !open);
    header.classList.remove('is-hidden');
    gsap.killTweensOf([mmenu, '.mmenu__nav a span', '.mmenu__foot']);
    if (open) {
      lock();
      gsap.set(mmenu, { autoAlpha: 1 });
      gsap.fromTo(mmenu, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: reduce ? 0 : .8, ease: 'expo.inOut' });
      gsap.fromTo('.mmenu__nav a span', { yPercent: 110 }, { yPercent: 0, duration: reduce ? 0 : .9, ease: 'expo.out', stagger: .06, delay: reduce ? 0 : .35 });
      gsap.fromTo('.mmenu__foot', { opacity: 0 }, { opacity: .7, duration: .6, delay: .7 });
    } else {
      gsap.to(mmenu, { clipPath: 'inset(0 0 100% 0)', duration: reduce ? 0 : .7, ease: 'expo.inOut', onComplete: () => gsap.set(mmenu, { autoAlpha: 0 }) });
      unlock();
    }
  }
  menuBtn.addEventListener('click', () => toggleMenu());

  /* ---------- HERO: frasco flutuando + parallax do mouse ---------- */
  const heroLoops = [];
  if (!reduce) {
    heroLoops.push(gsap.fromTo('.hero__product', { y: 10, rotation: -1 }, { y: -14, rotation: 1, duration: 3.4, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
    $$('.obj3d').forEach((o, i) => heroLoops.push(gsap.to(o, { rotation: i % 2 ? 6 : -6, duration: 4 + i, ease: 'sine.inOut', yoyo: true, repeat: -1 })));
  }
  if (finePointer && !reduce) {
    const stage = $('#hero');
    const movers = $$('.obj3d').map(el => ({ d: +el.dataset.depth || 1, x: gsap.quickTo(el, 'x', { duration: .9, ease: 'power3' }), y: gsap.quickTo(el, 'y', { duration: .9, ease: 'power3' }) }));
    const wrap = $('.hero__product-wrap');
    // a centralização vira xPercent/yPercent do GSAP; assim o parallax (x/y) soma em vez de apagar o translate do CSS
    gsap.set(wrap, { xPercent: -50, yPercent: -52, x: 0, y: 0 });
    const wx = gsap.quickTo(wrap, 'x', { duration: 1.2, ease: 'power3' }), wy = gsap.quickTo(wrap, 'y', { duration: 1.2, ease: 'power3' });
    let rect = null, mx = 0, my = 0, raf = 0;
    stage.addEventListener('pointerenter', () => { rect = stage.getBoundingClientRect(); });
    stage.addEventListener('pointermove', e => {
      if (!rect) rect = stage.getBoundingClientRect();
      mx = (e.clientX - rect.left) / rect.width - .5;
      my = (e.clientY - rect.top) / rect.height - .5;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        movers.forEach(m => { m.x(mx * 46 * m.d); m.y(my * 34 * m.d); });
        wx(mx * 14); wy(my * 10);
      });
    });
    stage.addEventListener('pointerleave', () => { rect = null; movers.forEach(m => { m.x(0); m.y(0); }); wx(0); wy(0); });
  }


  /* =================================================================
     ANIMAÇÕES (Etapa 4)
     ================================================================= */

  /* --- título do hero dividido em letras (leitor de tela lê o aria-label) --- */
  const heroTitle = $('.hero__title');
  heroTitle.setAttribute('aria-label', heroTitle.textContent.replace(/\s+/g, ' ').trim());
  $$('.hero__title .line').forEach(line => {
    line.setAttribute('aria-hidden', 'true');
    const wrapChars = node => {
      if (node.nodeType === 3) return [...node.textContent].map(c => (c === ' ' ? ' ' : `<span class="ch">${c}</span>`)).join('');
      const tag = node.tagName.toLowerCase();
      return `<${tag}>${[...node.childNodes].map(wrapChars).join('')}</${tag}>`;
    };
    line.innerHTML = [...line.childNodes].map(wrapChars).join('');
  });

  const HEADER_BITS = ['.header__logo', '.header__nav a', '.header__actions > *'];
  if (!reduce) {
    /* estado inicial do hero: tudo escondido até a cortina do loader abrir */
    gsap.set('.hero__bg', { scale: 1.25 });
    gsap.set('.hero__title .ch', { yPercent: 120, rotation: 8 });
    gsap.set('.hero__halo', { opacity: 0, scale: .6 });
    gsap.set('.hero__product', { opacity: 0, yPercent: 30, scale: .82 });
    gsap.set('.obj3d', { opacity: 0, scale: .5 });
    gsap.set('.hero__frame', { opacity: 0 });
    gsap.set('.hero__frame .c', { scale: 0 });
    gsap.set(['.hero__kicker', '.hero__lead', '.hero__ctas > *'], { opacity: 0, y: 24 });
    gsap.set('.hero__vertical', { opacity: 0 });
    gsap.set('.hero__label', { opacity: 0, x: 30 });
    gsap.set(['.hero__bar > div', '.hero__scroll'], { opacity: 0, y: 30 });
    gsap.set(HEADER_BITS, { opacity: 0, y: -24 });
  }

  function heroIntro() {
    if (reduce) return;
    gsap.timeline()
      .to('.hero__bg', { scale: 1, duration: 2.2, ease: 'expo.out' }, 0)
      .to('.hero__title .ch', { yPercent: 0, rotation: 0, duration: 1.3, ease: 'expo.out', stagger: .035 }, .15)
      .to('.hero__halo', { opacity: 1, scale: 1, duration: 1.6, ease: 'expo.out' }, .3)
      .to('.hero__product', { opacity: 1, yPercent: 0, scale: 1, duration: 1.6, ease: 'expo.out' }, .35)
      .to('.obj3d', { opacity: 1, scale: 1, duration: 1.4, ease: 'expo.out', stagger: .08 }, .55)
      .to('.hero__frame', { opacity: 1, duration: 1 }, .5)
      .to('.hero__frame .c', { scale: 1, duration: 1.1, ease: 'expo.out', stagger: .08 }, .6)
      .to(['.hero__kicker', '.hero__lead', '.hero__ctas > *'], { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: .08 }, .7)
      .to('.hero__vertical', { opacity: .5, duration: 1 }, .9)
      .to('.hero__label', { opacity: 1, x: 0, duration: 1, ease: 'expo.out' }, 1)
      .to('.hero__bar > div', { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: .07 }, 1.05)
      .to('.hero__scroll', { opacity: .75, y: 0, duration: 1, ease: 'expo.out' }, 1.25)
      .to(HEADER_BITS, { opacity: 1, y: 0, duration: .9, ease: 'expo.out', stagger: .04 }, 1.1);
  }

  if (!reduce) {
    /* parallax leve do hero na rolagem */
    gsap.timeline({ scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } })
      .to('.hero__bg', { yPercent: 16, ease: 'none' }, 0)
      .to('.hero__copy', { y: -90, ease: 'none' }, 0)
      .to('.hero__stage', { y: 70, ease: 'none' }, 0);

    /* títulos revelados por palavra */
    $$('.reveal-words').forEach(el => gsap.from($$('.w > span', el), {
      yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: .06,
      scrollTrigger: { trigger: el, start: 'top 86%', once: true }
    }));

    /* textos e banners sobem de leve */
    $$('.intro__kicker, .intro__text, .vsec__index, .vsec__desc, .vsec__count, .news > .ui, .news__form').forEach(el => gsap.from(el, {
      y: 30, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true }
    }));
    $$('.vsec__banner').forEach(el => gsap.from(el, {
      y: 70, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true }
    }));

    /* cards entram em lote */
    gsap.set('.card', { y: 90, opacity: 0 });
    ScrollTrigger.batch('.card', {
      start: 'top 92%', once: true,
      onEnter: batch => gsap.to(batch, { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', stagger: .09, overwrite: true })
    });
  }

  /* tilt 3D dos cards + brilho que segue o mouse (só desktop) */
  if (finePointer && !reduce) {
    $$('.card__media').forEach(m => {
      let r = null, raf = 0, ex = .5, ey = .5;
      m.addEventListener('pointerenter', () => { r = m.getBoundingClientRect(); m.classList.add('is-tilt'); });
      m.addEventListener('pointermove', e => {
        if (!r) r = m.getBoundingClientRect();
        ex = (e.clientX - r.left) / r.width; ey = (e.clientY - r.top) / r.height;
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          m.style.setProperty('--ry', ((ex - .5) * 28).toFixed(2) + 'deg');
          m.style.setProperty('--rx', ((.5 - ey) * 28).toFixed(2) + 'deg');
          m.style.setProperty('--mx', (ex * 100).toFixed(1) + '%');
          m.style.setProperty('--my', (ey * 100).toFixed(1) + '%');
        });
      });
      m.addEventListener('pointerleave', () => {
        r = null;
        m.classList.remove('is-tilt');
        m.style.setProperty('--rx', '0deg'); m.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* bolinha que voa até a sacola */
  function flyToBag(fromEl, color) {
    const target = pdpOpen ? $('#pdpBag') : $('#openCart');
    if (reduce || !fromEl || !target) return Promise.resolve();
    let extra = 0;
    if (!pdpOpen && header.classList.contains('is-hidden')) { header.classList.remove('is-hidden'); extra = header.offsetHeight; }
    const a = fromEl.getBoundingClientRect(), b = target.getBoundingClientRect();
    const sx = a.left + a.width / 2, sy = a.top + a.height / 2;
    const ex = b.left + b.width / 2, ey = b.top + b.height / 2 + extra;
    const peak = Math.max(18, Math.min(sy, ey) - 140);  // arco sem sair da tela
    const dot = $('#flyDot');
    dot.style.background = color || '';
    return new Promise(res => {
      gsap.timeline({ onComplete: res })
        .set(dot, { x: sx, y: sy, scale: .4, opacity: 1 })
        .to(dot, { x: ex, duration: .85, ease: 'power1.inOut' }, 0)
        .to(dot, { y: peak, duration: .4, ease: 'power2.out' }, 0)
        .to(dot, { y: ey, duration: .45, ease: 'power2.in' }, .4)
        .to(dot, { scale: 1.25, duration: .3 }, 0)
        .to(dot, { scale: .3, opacity: 0, duration: .22 }, .66);
    });
  }

  /* ---------- CURSOR PERSONALIZADO + BOTÕES MAGNÉTICOS (só desktop) ---------- */
  if (finePointer && !reduce) {
    document.documentElement.classList.add('has-cursor');
    const curEl = $('#cursor'), dot = $('.cursor__dot'), ring = $('.cursor__ring');
    const dx = gsap.quickTo(dot, 'x', { duration: .12, ease: 'power3' }), dy = gsap.quickTo(dot, 'y', { duration: .12, ease: 'power3' });
    const rx = gsap.quickTo(ring, 'x', { duration: .5, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: .5, ease: 'power3' });
    gsap.set(ring, { scale: .32 });
    let px = -100, py = -100, raf = 0, mode = '';
    function setMode(m) {
      if (m === mode) return;
      mode = m;
      curEl.classList.toggle('is-view', m === 'ver');
      gsap.to(ring, { scale: m === 'ver' ? 1 : m === 'link' ? .55 : .32, duration: .5, ease: 'expo.out', overwrite: 'auto' });
    }
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      px = e.clientX; py = e.clientY;
      curEl.classList.remove('is-hidden');
      if (raf) return;
      raf = requestAnimationFrame(() => { raf = 0; dx(px); dy(py); rx(px); ry(py); });
    }, { passive: true });
    document.addEventListener('pointerover', e => {
      const t = e.target;
      if (!t.closest) return;
      if (t.closest('[data-cursor="ver"]') && !t.closest('.card__actions')) setMode('ver');
      else if (t.closest('a,button,input,[role="tab"]')) setMode('link');
      else setMode('');
    });
    document.documentElement.addEventListener('pointerleave', () => curEl.classList.add('is-hidden'));
    document.addEventListener('pointerdown', () => gsap.to(dot, { scale: .5, duration: .15 }));
    document.addEventListener('pointerup', () => gsap.to(dot, { scale: 1, duration: .3, ease: 'back.out(3)' }));

    $$('.magnetic').forEach(el => {
      if (!el.querySelector('.mg')) el.innerHTML = `<span class="mg">${el.innerHTML}</span>`;
      const inner = el.querySelector('.mg');
      const mx = gsap.quickTo(el, 'x', { duration: .6, ease: 'power3' }), my = gsap.quickTo(el, 'y', { duration: .6, ease: 'power3' });
      const ix = gsap.quickTo(inner, 'x', { duration: .6, ease: 'power3' }), iy = gsap.quickTo(inner, 'y', { duration: .6, ease: 'power3' });
      let r = null, f = 0, ox = 0, oy = 0;
      el.addEventListener('pointerenter', () => { r = el.getBoundingClientRect(); });
      el.addEventListener('pointermove', e => {
        if (!r) r = el.getBoundingClientRect();
        ox = e.clientX - (r.left + r.width / 2); oy = e.clientY - (r.top + r.height / 2);
        if (f) return;
        f = requestAnimationFrame(() => { f = 0; mx(ox * .28); my(oy * .4); ix(ox * .12); iy(oy * .16); });
      });
      el.addEventListener('pointerleave', () => {
        r = null;
        gsap.to([el, inner], { x: 0, y: 0, duration: .9, ease: 'elastic.out(1,.35)', overwrite: true });
      });
    });
  }

  /* pausa efeitos fora da tela */
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    en.target.classList.toggle('is-offscreen', !en.isIntersecting);
    if (en.target.id === 'hero') heroLoops.forEach(t => t.paused(!en.isIntersecting));
  }), { rootMargin: '100px' });
  $$('.vsec, .hero').forEach(el => io.observe(el));

  /* ---------- SACOLA ---------- */
  const CART_KEY = 'cs-sacola-v1';
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { cart = []; }
  cart = cart.filter(it => BY_ID[it.id] && BY_ID[it.id].tamanhos[it.s]);
  const saveCart = () => { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch { /* modo privado */ } };
  const cartCount = () => cart.reduce((n, it) => n + it.q, 0);

  function renderCart() {
    const n = cartCount();
    $('#bagCount').textContent = n;
    $('#pdpBagCount').textContent = n;
    $('#openCart').setAttribute('aria-label', `Abrir sacola, ${n} ${n === 1 ? 'item' : 'itens'}`);
    $('#cartQty').textContent = n ? `(${n})` : '';
    $('#cart').classList.toggle('is-empty', !n);
    $('#cartList').innerHTML = cart.map((it, i) => {
      const p = BY_ID[it.id], t = p.tamanhos[it.s];
      return `<li class="ci" style="--c1:${p.c1};--c2:${p.c2}">
        <div class="ci__img slot" data-img="${p.img}" data-ref="${p.id}" data-alt="" data-size="1000×1500 PNG"></div>
        <div>
          <p class="ci__name">${p.nome}</p><p class="ci__size">${t.t}</p>
          <div class="ci__row">
            <div class="qty"><button type="button" data-q="-1" data-i="${i}" aria-label="Diminuir"><svg><use href="#i-minus"/></svg></button><output>${it.q}</output><button type="button" data-q="1" data-i="${i}" aria-label="Aumentar"><svg><use href="#i-plus"/></svg></button></div>
            <button type="button" class="ci__rm" data-rm="${i}">Remover</button>
          </div>
        </div>
        <b class="ci__price">${brl(t.p * it.q)}</b>
      </li>`;
    }).join('');
    $$('#cartList .slot').forEach(fillSlot);
    $('#cartSub').textContent = brl(cart.reduce((s, it) => s + BY_ID[it.id].tamanhos[it.s].p * it.q, 0));
  }
  function addToCart(id, s = 0, q = 1, fromEl = null) {
    const it = cart.find(x => x.id === id && x.s === s);
    if (it) it.q = Math.min(it.q + q, 99); else cart.push({ id, s, q });
    saveCart();
    toast(`${BY_ID[id].nome} na sacola`);
    flyToBag(fromEl, BY_ID[id].c2).then(() => {
      renderCart();
      gsap.fromTo(['#bagCount', '#pdpBagCount'], { scale: 1.7 }, { scale: 1, duration: .7, ease: 'elastic.out(1,.4)' });
    });
  }
  $('#cartList').addEventListener('click', e => {
    const q = e.target.closest('[data-q]'), rm = e.target.closest('[data-rm]');
    if (q) { const it = cart[+q.dataset.i]; it.q += +q.dataset.q; if (it.q < 1) cart.splice(+q.dataset.i, 1); }
    else if (rm) cart.splice(+rm.dataset.rm, 1);
    else return;
    saveCart(); renderCart();
  });

  const cartEl = $('#cart'), scrim = $('#scrim');
  let cartOpen = false;
  function openCart() {
    if (cartOpen) return;
    cartOpen = true; lock(); rememberFocus();
    cartEl.setAttribute('aria-hidden', 'false');
    gsap.set([cartEl, scrim], { visibility: 'visible' });
    gsap.to(scrim, { opacity: 1, duration: .5 });
    gsap.to(cartEl, { x: 0, xPercent: 0, duration: reduce ? 0 : .8, ease: 'expo.out' });
    $('#cartClose').focus();
  }
  function closeCart() {
    if (!cartOpen) return;
    cartOpen = false; unlock();
    cartEl.setAttribute('aria-hidden', 'true');
    gsap.to(scrim, { opacity: 0, duration: .4, onComplete: () => gsap.set(scrim, { visibility: 'hidden' }) });
    gsap.to(cartEl, { xPercent: 100, duration: reduce ? 0 : .6, ease: 'expo.in', onComplete: () => gsap.set(cartEl, { visibility: 'hidden' }) });
    restoreFocus();
  }
  gsap.set(cartEl, { xPercent: 100, x: 0 });
  $('#openCart').addEventListener('click', openCart);
  $('#cartClose').addEventListener('click', closeCart);
  scrim.addEventListener('click', closeCart);
  $('#cartCheckout').addEventListener('click', () => {
    toast('Conceito de portfólio: nenhum pedido é feito por aqui');
    gsap.fromTo('#cartNote', { opacity: .2 }, { opacity: 1, duration: .6, yoyo: true, repeat: 1 });
  });

  /* botão "+" dos cards */
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-add]');
    if (b) { e.preventDefault(); addToCart(b.dataset.add, 0, 1, b); }
  });

  /* ---------- aviso (toast) ---------- */
  let toastT;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg; t.classList.add('is-on');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('is-on'), 2600);
  }

  /* ---------- foco ---------- */
  const focusStack = [];
  const rememberFocus = () => focusStack.push(document.activeElement);
  const restoreFocus = () => { const el = focusStack.pop(); if (el?.focus) el.focus({ preventScroll: true }); };
  const FOCUSABLE = 'a[href],button:not([disabled]),input,[tabindex]:not([tabindex="-1"])';
  function topLayer() {
    if (searchOpen) return $('#search');
    if (cartOpen) return cartEl;
    if (pdpOpen) return pdp;
    if (body.classList.contains('menu-open')) return mmenu;
    return null;
  }
  document.addEventListener('keydown', e => {
    const layer = topLayer();
    if (e.key === 'Escape' && layer) {
      e.preventDefault();
      if (searchOpen) closeSearch(); else if (cartOpen) closeCart(); else if (pdpOpen) requestClosePdp(); else toggleMenu(false);
      return;
    }
    if (e.key === 'Tab' && layer && layer !== mmenu) {
      const f = $$(FOCUSABLE, layer).filter(el => el.offsetParent !== null || el === document.activeElement);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    if (pdpOpen && !searchOpen && !cartOpen && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    }
  });

  /* ---------- PÁGINA DO PRODUTO ---------- */
  const pdp = $('#pdp');
  let pdpOpen = false, cur = null, target = null, sizeIdx = 0, qty = 1, pushed = false;
  const FAV_KEY = 'cs-favoritos-v1';
  let favs = new Set();
  try { favs = new Set(JSON.parse(localStorage.getItem(FAV_KEY)) || []); } catch { /* */ }

  $('#pdpRail').innerHTML = ORDER.map(p =>
    `<button class="thumb slot" type="button" data-go="${p.id}" style="--tc1:${p.c1};--tc2:${p.c2}" data-img="${p.img}" data-ref="${p.id}" data-alt="" data-size="1000×1500 PNG" aria-label="${p.nome}"></button>`).join('');
  $$('#pdpRail .slot').forEach(fillSlot);

  function setPdpColors(el, p) { el.style.setProperty('--c1', p.c1); el.style.setProperty('--c2', p.c2); }
  function renderPdp(p, colorsOnContent = false) {
    cur = p; if (target === p) target = null; sizeIdx = 0; qty = 1;
    const sec = SEC_BY_ID[p.secao];
    if (colorsOnContent) { setPdpColors($('.pdp__inner'), p); setPdpColors($('.pdp__nav'), p); }
    else setPdpColors(pdp, p);
    $('#pdpLine').textContent = `${p.linha} · ${sec.nome}`;
    const name = $('#pdpName');
    name.innerHTML = p.nome.split(' ').map(w => `<span class="wd">${[...w].map(c => `<span class="ch">${c}</span>`).join('')}</span>`).join(' ');
    name.classList.toggle('is-long', p.nome.length > 28 && p.nome.length <= 36);
    name.classList.toggle('is-xlong', p.nome.length > 36);
    $('#pdpDesc').textContent = p.desc;
    $('#pdpNotes').innerHTML = p.notas.map(n =>
      `<li><span>${n.n}</span><b>${n.v}%</b><span class="bar"><span style="--v:${n.v / 100}"></span></span></li>`).join('');
    $('#pdpSizes').innerHTML = p.tamanhos.map((t, i) =>
      `<button type="button" class="size" role="radio" aria-checked="${i === 0}" data-s="${i}">${t.t}</button>`).join('');
    updatePrice();
    const img = $('#pdpImg');
    Object.assign(img.dataset, { img: p.img, ref: p.id, alt: p.nome, size: p.kit ? '1200×1600 PNG' : '1000×1500 PNG' });
    img.setAttribute('data-eager', '');
    fillSlot(img);
    const short = p.nome.replace(/^(Tablete|Caixa de|Trufa|Panetone)\s+/i, '');
    $('#pdpMarquee').innerHTML = Array(4).fill(`<span>${short}</span>`).join('');
    const fav = favs.has(p.id);
    $('#pdpFav').setAttribute('aria-pressed', fav);
    $('#pdpFav').setAttribute('aria-label', fav ? 'Remover dos favoritos' : 'Favoritar');
    const idx = ORDER.indexOf(p);
    $('#pdpCount').textContent = `${String(idx + 1).padStart(2, '0')} / ${ORDER.length}`;
    $$('#pdpRail .thumb').forEach(t => t.classList.toggle('is-active', t.dataset.go === p.id));
    const th = $(`#pdpRail .thumb[data-go="${p.id}"]`), rail = $('#pdpRail');
    if (th) rail.scrollTo({ left: th.offsetLeft - (rail.clientWidth - th.offsetWidth) / 2, behavior: pdpOpen && !reduce ? 'smooth' : 'auto' });
    document.title = `${p.nome} · Cacau Show (conceito)`;
  }
  function updatePrice() {
    const t = cur.tamanhos[sizeIdx];
    $('#pdpPrice').textContent = brl(t.p * qty);
    $('#qtyVal').textContent = qty;
  }
  $('#pdpSizes').addEventListener('click', e => {
    const b = e.target.closest('.size'); if (!b || !cur) return;
    sizeIdx = +b.dataset.s;
    $$('#pdpSizes .size').forEach(x => x.setAttribute('aria-checked', x === b));
    updatePrice();
  });
  $('#qtyMinus').addEventListener('click', () => { if (!cur) return; qty = Math.max(1, qty - 1); updatePrice(); });
  $('#qtyPlus').addEventListener('click', () => { if (!cur) return; qty = Math.min(99, qty + 1); updatePrice(); });
  $('#pdpAdd').addEventListener('click', () => cur && addToCart(cur.id, sizeIdx, qty, $('#pdpAdd')));
  $('#pdpBag').addEventListener('click', openCart);
  $('#pdpFav').addEventListener('click', () => {
    if (!cur) return;
    const on = !favs.has(cur.id);
    on ? favs.add(cur.id) : favs.delete(cur.id);
    try { localStorage.setItem(FAV_KEY, JSON.stringify([...favs])); } catch { /* */ }
    $('#pdpFav').setAttribute('aria-pressed', on);
    $('#pdpFav').setAttribute('aria-label', on ? 'Remover dos favoritos' : 'Favoritar');
    toast(on ? 'Guardado nos favoritos' : 'Removido dos favoritos');
    if (!reduce) gsap.fromTo('#pdpFav svg', { scale: on ? 1.7 : .6 }, { scale: 1, duration: 1, ease: 'elastic.out(1,.28)' });
  });

  /* ponto do clique: a página do produto nasce e morre nele */
  let lastPt = null, origin = { x: innerWidth / 2, y: innerHeight / 2 };
  addEventListener('pointerdown', e => { lastPt = { x: e.clientX, y: e.clientY, t: performance.now() }; }, true);
  const pdpImgEl = $('#pdpImg'), wipe = $('.pdp__wipe');
  gsap.set(pdpImgEl, { xPercent: -50 });
  const bg2 = $('.pdp__bg2'), reveal = $('.pdp__reveal');
  const SKEW = 14, TAN = Math.tan(SKEW * Math.PI / 180);
  gsap.set(wipe, { x: -3 * innerWidth, skewX: -SKEW });
  const circleR = (x, y) => Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))) + 20;
  const INFO = ['#pdpLine', '#pdpPrice', '#pdpDesc', '.pdp__notes .ui', '.pdp__opts', '.pdp__buy'];

  /* entrada do conteúdo (abrir e trocar) */
  function pdpEnter(delay = 0, dir = 0) {
    const notes = cur.notas;
    return gsap.timeline({ delay })
      .fromTo('#pdpName .ch', { yPercent: 110 }, { yPercent: 0, duration: .95, ease: 'expo.out', stagger: .018 }, 0)
      .fromTo(pdpImgEl,
        { x: dir ? dir * innerWidth * .35 : 0, y: dir ? 0 : 90, rotation: dir ? dir * 22 : -6, scale: dir ? 1 : .88, opacity: 0 },
        { x: 0, y: 0, rotation: 0, scale: 1, opacity: 1, duration: 1.15, ease: 'expo.out' }, 0)
      .fromTo(INFO, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: .8, ease: 'expo.out', stagger: .05 }, .08)
      .fromTo('#pdpNotes li', { opacity: 0 }, { opacity: 1, duration: .5, stagger: .05 }, .2)
      .fromTo('#pdpNotes .bar > span', { scaleX: 0 }, { scaleX: i => notes[i].v / 100, duration: 1.3, ease: 'expo.out', stagger: .08 }, .3);
  }

  function openPdp(id) {
    const p = BY_ID[id]; if (!p) return;
    if (pdpOpen) { switchTo(id); return; }
    renderPdp(p);
    pdpOpen = true; lock(); rememberFocus();
    if (body.classList.contains('menu-open')) toggleMenu(false);
    pdp.classList.add('is-open');
    pdp.setAttribute('aria-hidden', 'false');
    origin = lastPt && performance.now() - lastPt.t < 1500 ? { x: lastPt.x, y: lastPt.y } : { x: innerWidth / 2, y: innerHeight / 2 };
    gsap.killTweensOf(pdp);
    if (reduce) {
      gsap.set(pdp, { autoAlpha: 1, clipPath: 'none' });
    } else {
      const { x, y } = origin;
      gsap.set(pdp, { autoAlpha: 1 });
      gsap.fromTo(pdp, { clipPath: `circle(0px at ${x}px ${y}px)` },
        { clipPath: `circle(${circleR(x, y)}px at ${x}px ${y}px)`, duration: 1.15, ease: 'expo.inOut', onComplete: () => gsap.set(pdp, { clipPath: 'none' }) });
      gsap.fromTo('.pdp__rings i', { scale: .55, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.5, ease: 'expo.out', stagger: .09, delay: .45 });
      gsap.fromTo('.pdp__marquee', { opacity: 0 }, { opacity: 1, duration: 1.2, delay: .6 });
      pdpEnter(.5);
    }
    $('#pdpClose').focus({ preventScroll: true });
  }
  function closePdp() {
    if (!pdpOpen) return;
    pdpOpen = false; switching = false; queued = null; target = null;
    pdp.setAttribute('aria-hidden', 'true');
    document.title = 'Cacau Show · Chocolate que vira presente — conceito';
    gsap.killTweensOf(pdp);
    const done = () => { gsap.set(pdp, { autoAlpha: 0, clipPath: 'none' }); pdp.classList.remove('is-open'); unlock(); };
    if (reduce) done();
    else {
      const { x, y } = origin;
      gsap.fromTo(pdp, { clipPath: `circle(${circleR(x, y)}px at ${x}px ${y}px)` },
        { clipPath: `circle(0px at ${x}px ${y}px)`, duration: .95, ease: 'expo.inOut', onComplete: done });
    }
    restoreFocus();
  }

  /* troca de produto: frasco sai girando, letras sobem, faixa inclinada cruza, cores trocam por baixo */
  let switching = false, queued = null;
  function switchTo(id, dir) {
    const p = BY_ID[id]; if (!p) return;
    if (switching) { queued = { id, dir }; target = p; return; }
    if (p === cur) { target = null; return; }
    if (dir == null) dir = Math.sign(ORDER.indexOf(p) - ORDER.indexOf(cur)) || 1;
    target = p;
    if (reduce || !pdpOpen) { renderPdp(p); return; }
    switching = true;
    /* geometria: a janela inclinada (reveal) mostra as cores novas; a faixa acompanha a borda dela.
       Tudo com transform: o recipiente anda, o fundo dentro anda ao contrário e fica parado na tela. */
    const W = innerWidth, H = innerHeight, pad = Math.ceil(H * TAN / 2) + 2, bw = Math.max(Math.round(W * .2), 200);
    setPdpColors(bg2, p);
    wipe.style.setProperty('--wipe', p.c2);
    wipe.style.setProperty('--bw', bw + 'px');
    gsap.set(reveal, { width: W + 2 * pad, left: -pad, skewX: -SKEW, transformOrigin: '50% 50%' });
    gsap.set(bg2, { left: pad, width: W, skewX: SKEW, transformOrigin: '50% 50%' });
    const full = W + 2 * pad;
    const rFrom = dir > 0 ? full : -full;
    const edge = t => (dir > 0 ? t - pad : t - pad + full) - bw / 2;   // centro da faixa na borda da janela
    const st = { t: rFrom };
    const apply = () => {
      gsap.set(reveal, { x: st.t });
      gsap.set(bg2, { x: -st.t });
      gsap.set(wipe, { x: edge(st.t) });
    };
    apply();
    gsap.timeline({
      onComplete: () => {
        switching = false;
        if (queued) { const q = queued; queued = null; switchTo(q.id, q.dir); }
      }
    })
      /* saída: produto gira para o lado, letras sobem, textos somem */
      .to(pdpImgEl, { x: -dir * W * .28, rotation: -dir * 20, opacity: 0, duration: .55, ease: 'expo.in' }, 0)
      .to('#pdpName .ch', { yPercent: -110, duration: .45, ease: 'expo.in', stagger: .008 }, 0)
      .to(['#pdpLine', '#pdpPrice', '#pdpDesc', '.pdp__notes', '.pdp__opts', '.pdp__buy'], { opacity: 0, y: -12, duration: .35, ease: 'power2.in', stagger: .02 }, .05)
      .to('.pdp__marquee', { opacity: 0, duration: .4 }, 0)
      /* a faixa cruza a tela e as cores novas entram atrás dela */
      .to(st, { t: 0, duration: 1.2, ease: 'power3.inOut', onUpdate: apply }, .1)
      /* conteúdo novo entra pelo lado oposto (com as cores novas só no conteúdo) */
      .add(() => {
        renderPdp(p, true);
        gsap.set('.pdp__notes', { opacity: 1, y: 0 });
        pdpEnter(0, dir);
      }, .72)
      .to('.pdp__marquee', { opacity: 1, duration: .9 }, 1)
      /* fim: fundo principal recebe as cores novas e a janela volta a se esconder */
      .add(() => {
        setPdpColors(pdp, p);
        ['.pdp__inner', '.pdp__nav'].forEach(s => { const el = $(s); el.style.removeProperty('--c1'); el.style.removeProperty('--c2'); });
        gsap.set(reveal, { x: -3 * W });
        gsap.set(wipe, { x: -3 * W });
      }, 1.32);
  }
  function step(dir) {
    if (!cur) return;
    const i = ORDER.indexOf(target || cur);
    const next = ORDER[(i + dir + ORDER.length) % ORDER.length];
    history.replaceState({ pdp: next.id }, '', `#produto-${next.id}`);
    switchTo(next.id, dir);
  }
  function requestClosePdp() {
    if (pushed) { pushed = false; history.back(); }
    else { history.replaceState(null, '', location.pathname + location.search); closePdp(); }
  }
  const hashId = () => (location.hash.match(/^#produto-(.+)$/) || [])[1];
  function syncFromUrl() {
    const id = hashId();
    if (id && BY_ID[id]) { pdpOpen ? switchTo(id) : openPdp(id); }
    else if (pdpOpen) { pushed = false; closePdp(); }
  }
  addEventListener('popstate', syncFromUrl);
  addEventListener('hashchange', syncFromUrl);

  /* abrir produto a partir de qualquer link #produto-<id> */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#produto-"]');
    if (!a || e.target.closest('[data-add]')) return;
    e.preventDefault();
    const id = a.getAttribute('href').slice(9);
    if (!BY_ID[id]) return;
    if (pdpOpen) { history.replaceState({ pdp: id }, '', `#produto-${id}`); switchTo(id); return; }
    history.pushState({ pdp: id }, '', `#produto-${id}`);
    pushed = true;
    openPdp(id);
  });
  $('#pdpClose').addEventListener('click', requestClosePdp);
  $('#pdpPrev').addEventListener('click', () => step(-1));
  $('#pdpNext').addEventListener('click', () => step(1));
  $('#pdpRail').addEventListener('click', e => {
    const t = e.target.closest('[data-go]'); if (!t) return;
    history.replaceState({ pdp: t.dataset.go }, '', `#produto-${t.dataset.go}`);
    switchTo(t.dataset.go);
  });
  /* swipe no celular */
  let sx = 0, sy = 0;
  $('.pdp__visual').addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  $('.pdp__visual').addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) step(dx < 0 ? 1 : -1);
  }, { passive: true });

  /* ---------- BUSCA ---------- */
  const searchEl = $('#search'), input = $('#searchInput');
  let searchOpen = false;
  const INDEX = ORDER.map(p => ({ p, txt: norm(`${p.nome} ${p.linha} ${SEC_BY_ID[p.secao].nome} ${p.desc} ${p.notas.map(n => n.n).join(' ')}`) }));
  function highlight(name, q) {
    const tok = norm(q).trim().split(/\s+/)[0];
    if (!tok) return name;
    const i = norm(name).indexOf(tok);
    return i < 0 ? name : `${name.slice(0, i)}<mark>${name.slice(i, i + tok.length)}</mark>${name.slice(i + tok.length)}`;
  }
  function runSearch() {
    const q = input.value;
    const toks = norm(q).trim().split(/\s+/).filter(Boolean);
    const res = toks.length ? INDEX.filter(x => toks.every(t => x.txt.includes(t))).map(x => x.p) : ORDER;
    $('#searchMeta').textContent = toks.length
      ? `${res.length} ${res.length === 1 ? 'resultado' : 'resultados'} para “${q.trim()}”`
      : `${ORDER.length} criações · digite para filtrar`;
    $('#searchGrid').innerHTML = res.length ? res.map(p => `
      <a class="sr" data-cursor="ver" href="#produto-${p.id}" data-search-go="${p.id}" style="--c1:${p.c1};--c2:${p.c2}">
        <div class="sr__media"><div class="slot" data-img="${p.img}" data-ref="${p.id}" data-alt="" data-size="1000×1500 PNG"></div></div>
        <p class="sr__name">${highlight(p.nome, q)}</p><p class="sr__price">${brl(p.preco)}</p>
      </a>`).join('') : '<p>Nada encontrado. Tente “trufa”, “pistache” ou “panetone”.</p>';
    $$('#searchGrid .slot').forEach(fillSlot);
  }
  input.addEventListener('input', runSearch);
  function openSearch() {
    if (searchOpen) return;
    searchOpen = true; lock(); rememberFocus();
    searchEl.setAttribute('aria-hidden', 'false');
    runSearch();
    gsap.fromTo(searchEl, { autoAlpha: 0, y: reduce ? 0 : 24 }, { autoAlpha: 1, y: 0, duration: reduce ? 0 : .6, ease: 'expo.out' });
    setTimeout(() => input.focus(), 60);
  }
  function closeSearch() {
    if (!searchOpen) return;
    searchOpen = false;
    searchEl.setAttribute('aria-hidden', 'true');
    gsap.to(searchEl, { autoAlpha: 0, y: reduce ? 0 : 16, duration: reduce ? 0 : .35, ease: 'power2.in', onComplete: unlock });
    restoreFocus();
  }
  $('#openSearch').addEventListener('click', openSearch);
  $('#searchClose').addEventListener('click', closeSearch);
  searchEl.addEventListener('click', e => { if (e.target.closest('[data-search-go]')) closeSearch(); }, true);

  /* ---------- NEWSLETTER ---------- */
  $('#newsForm').addEventListener('submit', e => {
    e.preventDefault();
    const v = $('#newsEmail').value.trim(), msg = $('#newsMsg');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { msg.textContent = 'Confira o e-mail digitado.'; $('#newsEmail').focus(); return; }
    msg.textContent = 'Obrigado! (Conceito de portfólio: nenhum e-mail foi enviado ou guardado.)';
    e.target.reset();
  });


  /* =================================================================
     MEDIDOR DE FPS — abra o site com ?fps (ex.: localhost:5240/?fps)
     "Medir página inteira" rola tudo por script, abre a página do
     produto, troca 3 vezes e mostra o fps de cada parte.
     ?fps&auto faz isso sozinho depois do loader.
     ================================================================= */
  function initFpsMeter() {
    const box = document.createElement('div');
    box.className = 'fpsm';
    box.setAttribute('data-lenis-prevent', '');
    box.innerHTML = `<div class="fpsm__top"><b id="fpsNow">--</b><span>fps</span><i id="fpsHz"></i></div>
      <div class="fpsm__row"><span>pior 1%</span><b id="fpsLow">--</b><span>quadro</span><b id="fpsMs">--</b></div>
      <div class="fpsm__row"><span>parte</span><b id="fpsZone">--</b></div>
      <canvas id="fpsGraph" width="424" height="80"></canvas>
      <button type="button" id="fpsRun">Medir página inteira</button>
      <pre id="fpsOut"></pre>`;
    body.appendChild(box);
    const elNow = $('#fpsNow'), elLow = $('#fpsLow'), elMs = $('#fpsMs'), elZone = $('#fpsZone'), elHz = $('#fpsHz');
    const g = $('#fpsGraph').getContext('2d');

    /* partes da página, pela ordem */
    const ZONES = [['Hero', '#hero'], ['Intro + barra', '#intro'], ...SECS.map(s => [s.nome, '#sec-' + s.id]), ['Newsletter', '#news'], ['Rodapé', '#footer']]
      .map(([n, s]) => ({ n, el: $(s) })).filter(z => z.el);
    let tops = [];
    const measureZones = () => { tops = ZONES.map(z => z.el.getBoundingClientRect().top + scrollY); };
    measureZones();
    addEventListener('resize', measureZones);
    const zoneNow = () => {
      if (pdpOpen) return 'Página do produto';
      const y = scrollY + innerHeight / 2;
      let n = ZONES[0].n;
      for (let i = 0; i < tops.length; i++) if (tops[i] <= y) n = ZONES[i].n;
      return n;
    };

    const hist = [];          // {t, dt} dos últimos 5 s
    let last = performance.now(), lastUi = 0, hz = 0, rec = null;
    const pct = (arr, p) => { const a = [...arr].sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor(a.length * p))] || 0; };

    function loop(t) {
      const dt = t - last; last = t;
      if (dt > 0 && dt < 1000) {
        hist.push({ t, dt });
        while (hist.length && t - hist[0].t > 5000) hist.shift();
        if (rec) (rec[zoneNow()] ||= []).push(dt);
      }
      if (t - lastUi > 250) {
        lastUi = t;
        const lastSec = hist.filter(h => t - h.t <= 1000);
        const fps = lastSec.length;
        if (lastSec.length > 20) {             /* frequência do monitor: maior taxa estável vista, arredondada para as comuns */
          const est = 1000 / pct(lastSec.map(h => h.dt), .5);
          const snap = [30, 48, 50, 60, 72, 75, 90, 100, 120, 144, 165, 180, 240].reduce((b, r) => Math.abs(r - est) < Math.abs(b - est) ? r : b, 60);
          if (snap > hz) hz = snap;
        }
        elNow.textContent = fps;
        elNow.className = hz && fps >= hz * .9 ? '' : hz && fps >= hz * .6 ? 'mid' : hz ? 'bad' : '';
        elLow.textContent = hist.length ? Math.round(1000 / pct(hist.map(h => h.dt), .99)) : '--';
        elMs.textContent = (lastSec.reduce((s, h) => s + h.dt, 0) / Math.max(1, lastSec.length)).toFixed(1) + 'ms';
        elHz.textContent = hz ? `monitor ~${hz} Hz` : 'medindo Hz…';
        elZone.textContent = zoneNow();
        /* gráfico: cada barra é um quadro; linha = orçamento do monitor */
        g.clearRect(0, 0, 424, 80);
        const bars = hist.slice(-106);
        bars.forEach((h, i) => {
          const v = Math.min(h.dt, 50) / 50 * 80;
          g.fillStyle = hz && h.dt > 2000 / hz ? '#ff7a6b' : '#9be29b';
          g.fillRect(i * 4, 80 - v, 3, v);
        });
        if (hz) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, 80 - (1000 / hz) / 50 * 80, 424, 1); }
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
    document.addEventListener('visibilitychange', () => { hz = 0; hist.length = 0; });

    const wait = ms => new Promise(r => setTimeout(r, ms));
    async function runAll() {
      const btn = $('#fpsRun'), out = $('#fpsOut');
      btn.disabled = true; out.textContent = 'Medindo… não mexa no mouse.';
      if (pdpOpen) closePdp();
      await wait(600);
      lenis ? lenis.scrollTo(0, { immediate: true, force: true }) : scrollTo(0, 0);
      await wait(800);
      measureZones();
      rec = {};
      const H = document.documentElement.scrollHeight - innerHeight;
      const speed = 1100;                                  // px por segundo, rolagem constante
      await new Promise(res => {
        if (lenis) lenis.scrollTo(H, { duration: H / speed, easing: x => x, force: true, onComplete: res });
        else {
          const t0 = performance.now();
          const tick = now => { const y = Math.min(H, (now - t0) / 1000 * speed); scrollTo(0, y); y < H ? requestAnimationFrame(tick) : res(); };
          requestAnimationFrame(tick);
        }
      });
      await wait(500);
      /* página do produto: abrir, trocar 3 vezes, fechar */
      lastPt = { x: innerWidth / 2, y: innerHeight / 2, t: performance.now() };
      openPdp(ORDER[0].id);
      await wait(2200);
      for (let i = 0; i < 3; i++) { step(1); await wait(1900); }
      closePdp();
      history.replaceState(null, '', location.pathname + location.search);
      await wait(1200);
      const data = rec; rec = null;
      const budget = hz ? 1000 / hz : 1000 / 60;
      const rows = Object.entries(data).map(([zona, dts]) => {
        const total = dts.reduce((s, d) => s + d, 0);
        const slow = dts.filter(d => d > budget * 2).length;
        return { zona, quadros: dts.length, 'fps médio': Math.round(dts.length / (total / 1000)), 'pior 1%': Math.round(1000 / pct(dts, .99)), 'quadros lentos': `${slow} (${(slow / dts.length * 100).toFixed(1)}%)` };
      });
      window.__fpsReport = rows;
      console.table(rows);
      const w = Math.max(...rows.map(r => r.zona.length));
      out.textContent = `monitor ~${hz || '?'} Hz · lento = quadro > ${(budget * 2).toFixed(1)}ms\n\n` +
        rows.map(r => `${r.zona.padEnd(w)}  ${String(r['fps médio']).padStart(3)} fps  pior1% ${String(r['pior 1%']).padStart(3)}  lentos ${r['quadros lentos']}`).join('\n');
      btn.disabled = false;
    }
    $('#fpsRun').addEventListener('click', runAll);
    window.__fpsRun = runAll;
    return { auto: () => params.has('auto') && setTimeout(runAll, 1800) };
  }

  /* ---------- LOADER ---------- */
  const fpsMeter = params.has('fps') ? initFpsMeter() : null;
  function startSite() {
    body.classList.remove('is-loading');
    ScrollTrigger.refresh();
    measureScroll();
    onScroll();
    fpsMeter?.auto();
    if (hashId()) syncFromUrl();
  }
  function runLoader() {
    const loader = $('#loader');
    lock();
    if (reduce) { loader.remove(); unlock(); startSite(); return; }
    const count = $('#loaderCount'), bar = $('#loaderBar'), c = { v: 0 };
    gsap.timeline()
      .fromTo('.loader__logo', { yPercent: 110, y: 0 }, { yPercent: 0, duration: 1.3, ease: 'expo.out' })
      .to('.loader__tag', { opacity: 1, duration: .8 }, '-=.7')
      .to(c, { v: 100, duration: 1.9, ease: 'power2.inOut', onUpdate: () => { count.textContent = Math.round(c.v); bar.style.transform = `scaleX(${c.v / 100})`; } }, .15)
      .to('.loader__logo', { yPercent: -110, duration: .8, ease: 'expo.in' }, '+=.15')
      .to('.loader__tag, .loader__foot, .loader__bar', { opacity: 0, duration: .4 }, '<')
      .addLabel('cortina', '-=.15')
      .to(loader, { scaleY: 0, duration: 1.1, ease: 'expo.inOut' }, 'cortina')
      .add(() => heroIntro(), 'cortina+=.3')
      .add(() => { loader.remove(); unlock(); startSite(); }, 'cortina+=1.1');
  }
  (function bootLoader() {
    const video = $('.loader__video');
    let started = false;
    const go = () => { if (started) return; started = true; runLoader(); };
    if (!reduce && ASSETS.has(video.dataset.src)) {
      video.addEventListener('playing', () => { video.classList.add('is-ready'); go(); }, { once: true });
      video.src = video.dataset.src;
      video.play?.().catch(() => {});
      setTimeout(go, 1500);
    } else {
      // sem vídeo: espera as fontes (no máximo 1,5 s) para não "pular" a logo
      Promise.race([document.fonts?.ready, new Promise(r => setTimeout(r, 1500))]).then(go);
    }
  })();

  renderCart();
})();
