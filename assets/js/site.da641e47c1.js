/* humnai.ai: tiny progressive enhancement (~0.6 KB). Reveal-on-scroll only.
   Loaded from our own origin (CSP script-src 'self'). Without JS, everything is visible. */
(function () {
  var d = document.documentElement;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still || !('IntersectionObserver' in window)) return; // content stays visible, no motion
  d.classList.add('js-motion');
  document.addEventListener('DOMContentLoaded', function () {
    var els = document.querySelectorAll('[data-reveal]');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  });
})();
