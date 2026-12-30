{
  const $ = (q, r = document) => r.querySelector(q);
  const $$ = (q, r = document) => [...r.querySelectorAll(q)];

  // mobile menu
  const mb = $('#menuBtn'), nv = $('#nav');
  if (mb && nv) {
    mb.addEventListener('click', () => { const o = nv.classList.toggle('open'); mb.setAttribute('aria-expanded', o); });
    nv.addEventListener('click', e => { if (e.target.closest('a')) { nv.classList.remove('open'); mb.setAttribute('aria-expanded', false); } });
  }

  // video popup
  const dlg = $('#vid');
  if (dlg) {
    const v = $('video', dlg);
    const close = () => { v.pause(); dlg.close(); };
    $$('[data-play]').forEach(b => b.addEventListener('click', () => { dlg.showModal(); v.play().catch(() => {}); }));
    $('#closeVid')?.addEventListener('click', close);
    dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
    dlg.addEventListener('close', () => v.pause());
  }

  // preview forms: nothing is sent
  $$('form[data-preview]').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    const ok = $('.ok', f) || f.nextElementSibling;
    if (ok && ok.classList.contains('ok')) ok.style.display = 'block';
    else { const b = $('button[type=submit],button:not([type])', f); if (b) b.textContent = 'Preview only'; }
  }));

  // destination windows (Home + Destinations)
  const rail = $('#cards');
  if (rail) {
    const pv = $('#prevD'), nx = $('#nextD');
    const step = () => { const w = $('.win', rail); return w ? w.getBoundingClientRect().width + 24 : 300; };
    const upd = () => { pv.disabled = rail.scrollLeft < 8; nx.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 8; };
    pv.addEventListener('click', () => rail.scrollBy({ left: -step(), behavior: 'smooth' }));
    nx.addEventListener('click', () => rail.scrollBy({ left: step(), behavior: 'smooth' }));
    rail.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); upd();
    rail.addEventListener('keydown', e => { if (e.target !== rail) return; if (e.key === 'ArrowRight') { e.preventDefault(); nx.click(); } if (e.key === 'ArrowLeft') { e.preventDefault(); pv.click(); } });
  }
  const toWindow = id => {
    const w = document.getElementById(id); if (!w || !rail) return;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const edge = parseFloat(getComputedStyle(rail).paddingLeft) || 0;
    rail.scrollTo({ left: rail.scrollLeft + w.getBoundingClientRect().left - rail.getBoundingClientRect().left - edge, behavior: 'auto' });
    window.scrollTo({ top: rail.getBoundingClientRect().top + scrollY - 110, behavior: calm ? 'auto' : 'smooth' });
    $$('.w2.hit').forEach(x => x.classList.remove('hit')); w.classList.add('hit'); setTimeout(() => w.classList.remove('hit'), 3000);
  };

  // interactive map (Home)
  const box = $('#gpmap');
  if (box && window.GP_MAP) {
    const svg = $('.world', box), card = $('#mcard'), phone = matchMedia('(max-width:860px)'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const NS = 'http://www.w3.org/2000/svg'; let cur = -1, hideT, raf;
    const FULL = [60, 60, 1080, 520]; let vb = FULL.slice();
    const setVB = (to, now) => {
      cancelAnimationFrame(raf);
      if (now || calm) { vb = to.slice(); svg.setAttribute('viewBox', vb.join(' ')); return; }
      const from = vb.slice(); let t0 = null;
      const f = t => { t0 ??= t; const p = Math.min((t - t0) / 700, 1), e = 1 - (1 - p) ** 3; vb = from.map((v, i) => v + (to[i] - v) * e); svg.setAttribute('viewBox', vb.join(' ')); if (p < 1) raf = requestAnimationFrame(f); };
      raf = requestAnimationFrame(f);
    };
    const el = id => $(`.dst[data-id="${id}"]`, svg);
    const show = i => {
      clearTimeout(hideT); i = (i + GP_MAP.length) % GP_MAP.length; if (i === cur) return; cur = i;
      const d = GP_MAP[i], g = el(d.id), [x, y, w, h] = g.dataset.box.split(' ').map(Number);
      $$('.dst.on', svg).forEach(n => n.classList.remove('on')); g.classList.add('on');
      const path = $('.ol', g).getAttribute('d'), m = Math.max(w, h) * .03;
      card.hidden = false; card.style.animation = 'none'; void card.offsetWidth; card.style.animation = '';
      card.innerHTML = `<div class="mnav"><button class="rnd" data-m="-1" aria-label="Previous destination"><svg viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></button><button class="rnd" data-m="1" aria-label="Next destination"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div>`
        + `<svg class="sh" viewBox="${x - m} ${y - m} ${w + 2 * m} ${h + 2 * m}" aria-hidden="true"><defs><clipPath id="cc"><path d="${path}"/></clipPath></defs>`
        + (d.img ? `<image href="assets/${d.img}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="${d.id === 'madagascar' ? 'xMidYMax' : 'xMidYMin'} slice" clip-path="url(#cc)"/>` : `<path d="${path}" fill="${d.f}" fill-opacity=".8"/>`)
        + `<path d="${path}" fill="none" stroke="#22304A" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg><h3>${d.n}</h3><p>${d.a}</p>${d.b ? `<p>${d.b}</p>` : ''}<a class="mgo" href="#${d.id}">See this destination</a>`;
      if (phone.matches) {
        const W = 400, H = 330; setVB([Math.max(430, Math.min(x + w / 2 - W / 2, 700)), Math.max(110, Math.min(y + h / 2 - H / 2, 190)), W, H]);
      } else {
        const b = box.getBoundingClientRect(), r = g.getBoundingClientRect(), cw = 300, ch = card.offsetHeight;
        let l = r.right - b.left + 14; if (l + cw > b.width - 12) l = r.left - b.left - cw - 14;
        card.style.left = l + 'px'; card.style.top = Math.max(0, Math.min(r.top - b.top + r.height / 2 - ch / 2, b.height - ch)) + 'px';
      }
    };
    const hide = () => { if (phone.matches) return; hideT = setTimeout(() => { card.hidden = true; cur = -1; $$('.dst.on', svg).forEach(n => n.classList.remove('on')); }, 260); };
    const idx = g => GP_MAP.findIndex(d => d.id === g.dataset.id);
    $$('.dst', svg).forEach(g => {
      g.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !phone.matches) show(idx(g)); });
      g.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') hide(); });
      g.addEventListener('focus', () => { if (g.matches(':focus-visible')) show(idx(g)); });
      let was = false; g.addEventListener('pointerdown', e => { was = e.pointerType === 'mouse' ? !phone.matches : cur === idx(g); });
      g.addEventListener('click', () => { if (was) toWindow(g.dataset.id); else show(idx(g)); });
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toWindow(g.dataset.id); } });
    });
    card.addEventListener('pointerenter', () => clearTimeout(hideT)); card.addEventListener('pointerleave', hide);
    card.addEventListener('click', e => { const n = e.target.closest('[data-m]'), a = e.target.closest('.mgo'); if (n) show(cur + +n.dataset.m); if (a) { e.preventDefault(); toWindow(GP_MAP[cur].id); } });
    let sx = null, sy = 0; const down = e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, up = e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) show(cur + (dx < 0 ? 1 : -1)); };
    [card, svg].forEach(n => { n.addEventListener('touchstart', down, { passive: true }); n.addEventListener('touchend', up); });
    const mode = () => { cur = -1; if (phone.matches) { setVB([500, 130, 400, 330], true); show(0); } else { setVB(FULL, true); card.hidden = true; $$('.dst.on', svg).forEach(n => n.classList.remove('on')); } };
    phone.addEventListener('change', mode); mode();
  }

  // log in / join tabs
  const tabs = $$('[data-tab]');
  if (tabs.length) {
    const show = id => {
      tabs.forEach(t => t.setAttribute('aria-selected', t.dataset.tab === id));
      $$('[data-panel]').forEach(p => p.hidden = p.dataset.panel !== id);
    };
    tabs.forEach(t => t.addEventListener('click', () => show(t.dataset.tab)));
    show(location.hash === '#join' ? 'join' : 'login');
    window.addEventListener('hashchange', () => { if (location.hash === '#join') show('join'); });
  }


  // ---------- subtle motion ----------
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const io = 'IntersectionObserver' in window && !reduce;
  const watch = (els, opts, fn) => {
    if (!io) { els.forEach(e => { e.classList.add('in'); fn && fn(e, true); }); return; }
    const ob = new IntersectionObserver(en => en.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); fn && fn(x.target); ob.unobserve(x.target); } }), opts);
    els.forEach(e => ob.observe(e));
  };
  document.documentElement.classList.add('js');
  // what fades up (never the top-of-page hero)
  const SINGLE = '.band .head, .split .tx, .split .ph, .inside .shot, .inside>div, .letter>*, .mission>*, .passgrid>*, .contact>*, .faqwrap>div:first-child, .cta .wrap>*, .why .c, .dest .head, .plan .pics, .strip, .facts .wrap, .how .head, .rail';
  const GROUPS = '.cards3, .grid3, .route, .why5, .why4, .train, .ways5, .thumb, .steps3, .words, .timeline, .faqwrap>div:last-child, .unlock, .pages, .dgrid, .sup';
  $$(SINGLE).forEach(e => e.classList.add('rv'));
  $$(GROUPS).forEach(g => {
    let top = null, col = 0;
    [...g.children].forEach(c => {
      c.classList.add('rv');
      const t = c.offsetTop;
      if (top === null || Math.abs(t - top) > 4) { top = t; col = 0; }
      c.style.transitionDelay = Math.min(col, 6) * 110 + 'ms';
      col++;
    });
  });
  watch($$('.rv'), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }, el => { if (el.style.transitionDelay) setTimeout(() => { el.style.transitionDelay = ''; }, 1500); });
  watch($$('.stamp'), { threshold: 0.6 });
  // count up the 44%
  watch($$('[data-count]'), { threshold: 0.6 }, (el, instant) => {
    const to = +el.dataset.count, suf = el.dataset.suffix || '';
    if (instant) { el.textContent = to + suf; return; }
    let t0 = null; const d = 1300;
    const step = t => { t0 ??= t; const p = Math.min((t - t0) / d, 1); el.textContent = Math.round(to * (1 - (1 - p) ** 3)) + suf; if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
  // THUMB: each tile lifts in turn to spell the word, holds, then repeats
  watch($$('.thumb'), { threshold: 0.5 }, (el, instant) => {
    if (instant) return;
    const tiles = [...el.children]; let i = 0;
    el.classList.add('spelling');
    const tick = () => {
      if (i < tiles.length) { tiles[i].classList.add('lit'); i++; setTimeout(tick, 600); }
      else setTimeout(() => { tiles.forEach(t => t.classList.remove('lit')); i = 0; setTimeout(tick, 1400); }, 2000);
    };
    setTimeout(tick, tiles.length * 110 + 700);
  });


  // ---------- look inside: guide gallery ----------
  const slides = window.GP_GALLERY || [
    { src: 'assets/postcard.webp', t: 'Postcard', d: 'Every journey starts with an invitation.' },
    { t: 'Passport Page', d: 'Destination facts, key phrase, and the Prayer Peg.' },
    { t: 'Story Spread', d: 'A true story of Jesus at work, for kids to hear, retell, and remember. "One generation commends your works to another." (Psalm 145:4)' },
    { t: 'Leader Quick Reference', d: 'Roles, timing, and supplies on one page.' }
  ];
  const triggers = $$('[data-gallery]');
  if (triggers.length) {
    const g = document.createElement('dialog'); g.className = 'gal'; g.setAttribute('aria-label', 'Look inside a Destination Experience');
    g.innerHTML = '<button class="x" aria-label="Close">×</button><div class="stage"><div class="img"></div><div class="info"><small></small><h3></h3><p></p><div class="nav2"><div class="dots"></div><button class="rnd" data-d="-1" aria-label="Previous page"><svg viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></button><button class="rnd" data-d="1" aria-label="Next page"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div></div></div>';
    document.body.appendChild(g);
    let i = 0;
    const show = n => {
      i = (n + slides.length) % slides.length; const s = slides[i];
      const box = $('.img', g); box.textContent = '';
      if (s.src) { const im = new Image(); im.src = s.src; im.alt = s.t; box.appendChild(im); }
      else { const ph = document.createElement('div'); ph.className = 'ph2'; ph.textContent = 'Image of this page to come'; box.appendChild(ph); }
      $('small', g).textContent = 'Inside a Destination Experience · ' + (i + 1) + ' of ' + slides.length;
      $('h3', g).textContent = s.t; $('.info p', g).textContent = s.d;
      $('.dots', g).innerHTML = slides.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('');
    };
    $$('[data-d]', g).forEach(b => b.addEventListener('click', () => show(i + +b.dataset.d)));
    $('.x', g).addEventListener('click', () => g.close());
    g.addEventListener('click', e => { if (e.target === g) g.close(); });
    g.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(i + 1); if (e.key === 'ArrowLeft') show(i - 1); });
    triggers.forEach(t => t.addEventListener('click', () => { show(0); g.showModal(); }));
  }

  // ---------- phones: sticky subscribe bar ----------
  if ($('header.top') && !document.body.dataset.nobar) {
    const bar = document.createElement('div'); bar.className = 'mbar';
    bar.innerHTML = '<a class="btn" href="membership.html">Board Your First Flight</a>';
    document.body.appendChild(bar);
    const hero = $('.hero, .phero, .dhero'); const stops = $$('.cta, footer');
    let pastHero = false, nearEnd = false;
    const upd = () => bar.classList.toggle('show', pastHero && !nearEnd);
    if ('IntersectionObserver' in window) {
      if (hero) new IntersectionObserver(e => { pastHero = !e[0].isIntersecting; upd(); }).observe(hero); else { pastHero = true; }
      const vis = new Set();
      const ob2 = new IntersectionObserver(en => { en.forEach(x => x.isIntersecting ? vis.add(x.target) : vis.delete(x.target)); nearEnd = vis.size > 0; upd(); });
      stops.forEach(s => ob2.observe(s));
    }
  }

  // simple reactions in the community preview
  $$('[data-react]').forEach(b => b.addEventListener('click', () => {
    const on = b.classList.toggle('on'); const n = $('b', b); if (n) n.textContent = +n.textContent + (on ? 1 : -1);
  }));
}
