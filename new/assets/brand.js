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

  // destinations rail (homepage)
  const rail = $('#cards');
  if (rail && window.GP_DEST) {
    const C = ['var(--w1)', 'var(--w2)', 'var(--w3)', 'var(--w4)', 'var(--w5)', 'var(--w6)'];
    rail.innerHTML = GP_DEST.map(([n, t, i, href], k) => `<a class="win" href="${href}" style="--c:${C[k % C.length]}"><div class="panel"><div class="pane"><img src="assets/${i}" alt="${n}" loading="lazy"></div></div><div class="cap"><div><h3>${n}</h3><span>${t}</span></div><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg></div></a>`).join('');
    const pv = $('#prevD'), nx = $('#nextD');
    const step = () => { const w = $('.win', rail); return w ? w.getBoundingClientRect().width + 24 : 300; };
    const upd = () => { pv.disabled = rail.scrollLeft < 8; nx.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 8; };
    pv.addEventListener('click', () => rail.scrollBy({ left: -step(), behavior: 'smooth' }));
    nx.addEventListener('click', () => rail.scrollBy({ left: step(), behavior: 'smooth' }));
    rail.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); upd();
    rail.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); nx.click(); } if (e.key === 'ArrowLeft') { e.preventDefault(); pv.click(); } });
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
  const GROUPS = '.cards3, .grid3, .route, .why5, .thumb, .steps3, .words, .timeline, .faqwrap>div:last-child, .unlock, .pages, .dgrid, .sup';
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
    { t: 'Passport page', d: 'Country facts, key phrase and the Prayer Peg.' },
    { t: 'Story spread', d: 'A true-to-life story of Jesus at work, told through painted art.' },
    { t: 'Signature game', d: 'The game that turns kids from "unreached" into GOers.' },
    { t: 'Theological connection', d: 'Scripture tied to every cultural moment.' },
    { t: 'Leader quick reference', d: 'Roles, timing and supplies on one page.' }
  ];
  const triggers = $$('[data-gallery]');
  if (triggers.length) {
    const g = document.createElement('dialog'); g.className = 'gal'; g.setAttribute('aria-label', 'Look inside the guide');
    g.innerHTML = '<button class="x" aria-label="Close">×</button><div class="stage"><div class="img"></div><div class="info"><small></small><h3></h3><p></p><div class="nav2"><div class="dots"></div><button class="rnd" data-d="-1" aria-label="Previous page"><svg viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></button><button class="rnd" data-d="1" aria-label="Next page"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div></div></div>';
    document.body.appendChild(g);
    let i = 0;
    const show = n => {
      i = (n + slides.length) % slides.length; const s = slides[i];
      const box = $('.img', g); box.textContent = '';
      if (s.src) { const im = new Image(); im.src = s.src; im.alt = s.t; box.appendChild(im); }
      else { const ph = document.createElement('div'); ph.className = 'ph2'; ph.textContent = 'Photo of this page coming from Tony'; box.appendChild(ph); }
      $('small', g).textContent = 'Inside the guide · ' + (i + 1) + ' of ' + slides.length;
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
    bar.innerHTML = '<span>Take Flight<br>by GO PROCLAIM</span><a class="btn" href="membership.html">Subscribe</a>';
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
