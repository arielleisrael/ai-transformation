// ReinventOps Group: shared behaviour for the prospect pages.
(function () {
  // 1. Forward inbound tracking parameters (utm_*, ad ids) to the assessment and the booking calendar,
  //    so a future campaign can be attributed past the click. No-op for organic visitors.
  var q = window.location.search;
  if (q && q.length > 1) {
    var incoming = new URLSearchParams(q);
    document.querySelectorAll('a[href*="scoreapp.com"], a[href*="calendly.com"], a[href^="/assessment"], a[href^="/book"]').forEach(function (a) {
      try {
        var u = new URL(a.href, window.location.origin);
        incoming.forEach(function (v, k) { u.searchParams.set(k, v); });
        a.href = u.toString();
      } catch (e) { /* leave the link as is */ }
    });
  }

  // 2. GA4 events. Booking a call is the one conversion the site is judged on, so every
  //    "Book a call" link fires book_call_click with the button's id as cta_location.
  function track(name, a) {
    if (typeof window.gtag !== 'function') return;
    window.gtag('event', name, { cta_location: a.id || a.getAttribute('data-cta') || 'unlabelled', link_url: a.href, page_path: window.location.pathname, transport_type: 'beacon' });
  }
  document.querySelectorAll('a').forEach(function (a) {
    var h = a.getAttribute('href') || '';
    if (h.indexOf('/book') === 0 || h.indexOf('calendly.com') !== -1) a.addEventListener('click', function () { track('book_call_click', a); }, { passive: true });
    else if (h.indexOf('/assessment') === 0 || h.indexOf('scoreapp.com') !== -1) a.addEventListener('click', function () { track('assessment_cta_click', a); }, { passive: true });
    else if (h.indexOf('/work/') === 0) a.addEventListener('click', function () { track('case_study_click', a); }, { passive: true });
  });

  // 3. Mobile sticky "Book a call" bar: only after the page's first call button scrolls out of view,
  //    so it never sits on top of the hero's own button.
  var first = document.querySelector('main a[href^="/book"]');
  if (first && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (e) {
      document.body.classList.toggle('show-mcta', !e[0].isIntersecting && e[0].boundingClientRect.top < 0);
    }).observe(first);
  } else { document.body.classList.add('show-mcta'); }
})();
