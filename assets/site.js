
(function(){
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var io = ('IntersectionObserver' in window) ? null : false;
  function watch(sel, opts, fn){
    var els = document.querySelectorAll(sel);
    if (reduce || !('IntersectionObserver' in window)) { els.forEach(function(e){ e.classList.add('in'); fn && fn(e, true); }); return; }
    var ob = new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('in'); fn && fn(en.target); ob.unobserve(en.target); } });
    }, opts);
    els.forEach(function(e){ ob.observe(e); });
  }
  // 0. stagger: cards in a row fade up one after another, left to right
  document.querySelectorAll('.stagger').forEach(function(g){
    var kids = [].slice.call(g.children), top = null, col = 0;
    kids.forEach(function(c){
      c.classList.add('rv');
      var t = c.offsetTop;
      if (top === null || Math.abs(t - top) > 4) { top = t; col = 0; }
      c.style.transitionDelay = (col * 150) + 'ms';
      col++;
    });
  });
  // 1. sections fade up (works in Safari, Firefox, Chrome)
  watch('.rv', {threshold:0.15}, function(el){ if (el.style.transitionDelay) setTimeout(function(){ el.style.transitionDelay = ''; }, 1600); });
  // 2. passport stamps thump on as each postcard comes into view
  watch('.stamp', {threshold:0.6});
  // 5. count up the 44%
  watch('.count', {threshold:0.6}, function(el, instant){
    var to = +el.getAttribute('data-to'); if (instant) { el.textContent = to; return; }
    var t0 = null, d = 1400;
    function step(t){ if(!t0) t0 = t; var p = Math.min((t - t0)/d, 1); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if(p < 1) requestAnimationFrame(step); }
    el.textContent = 0; requestAnimationFrame(step);
  });
  // 6. the plane takes off when you scroll to it, drawing its trail
  watch('#flight', {threshold:0.7}, function(el, instant){
    if (instant) return;
    var plane = document.getElementById('plane'); if (plane) plane.style.opacity = 1;
    el.querySelectorAll('.go').forEach(function(a){ try { a.beginElement(); } catch(e){} });
  });
  // 7. THUMB: light each letter in turn to spell the word, hold, then repeat
  watch('.thumb', {threshold:0.5}, function(el, instant){
    if (instant) return;
    var chips = el.querySelectorAll('.chic'), i = 0;
    setTimeout(function tick(){
      if (i < chips.length) { chips[i].classList.add('lit'); i++; setTimeout(tick, 650); }
      else { setTimeout(function(){ chips.forEach(function(c){ c.classList.remove('lit'); }); i = 0; setTimeout(tick, 1100); }, 1800); }
    }, chips.length * 150 + 700);
  });
  // 8. phones: hide the pinned free-sample bar when the sample form or footer is on screen
  var cta = document.querySelector('.mcta');
  if (cta && 'IntersectionObserver' in window) {
    var targets = document.querySelectorAll('#top, .phero, #sample, footer'), seen = new Set();
    var ob2 = new IntersectionObserver(function(es){
      es.forEach(function(e){ e.isIntersecting ? seen.add(e.target) : seen.delete(e.target); });
      cta.classList.toggle('hide', seen.size > 0);
    }, {threshold:0.05});
    targets.forEach(function(t){ ob2.observe(t); });
  }
})();
