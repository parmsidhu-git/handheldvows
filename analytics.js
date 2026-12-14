// Handheld Vows analytics: PostHog, cookieless (session storage only), sent through
// handheldvows.com/ingest so fewer ad blockers drop it. Loaded on every page.
(function () {
  var KEY = 'phc_qzoYnoqCeJeKAx6iYG6SdpRG5Zc5yiU4ayErwFFM3UKR';
  var queue = [];
  window.hvTrack = function (ev, props) {
    try {
      if (window.posthog && window.posthog.__loaded) window.posthog.capture(ev, props);
      else queue.push([ev, props]);
    } catch (e) {}
  };
  var s = document.createElement('script');
  s.async = true;
  s.src = '/ingest/static/array.js';
  s.onload = function () {
    try {
      window.posthog.init(KEY, {
        api_host: '/ingest',
        ui_host: 'https://us.posthog.com',
        persistence: 'sessionStorage',
        person_profiles: 'identified_only',
        autocapture: false,
        capture_pageview: true,
        capture_pageleave: true,
        loaded: function (ph) { queue.forEach(function (x) { ph.capture(x[0], x[1]); }); queue = []; }
      });
    } catch (e) {}
  };
  document.head.appendChild(s);

  function where(el) {
    var s = el.closest('section,header,footer,nav,.nav,.mbar,.cta,main');
    if (!s) return 'page';
    return (s.id || String(s.className).split(' ')[0] || s.tagName).toLowerCase();
  }
  // Buttons, email links and guide links, anywhere on the site
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a');
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (h.indexOf('mailto:') === 0) window.hvTrack('email_clicked', { location: where(a) });
    else if (a.classList.contains('btn')) window.hvTrack('cta_clicked', { label: a.textContent.trim().slice(0, 60), href: h, location: where(a), page: location.pathname });
    else if (/^\/guides\//.test(h)) window.hvTrack('guide_link_clicked', { href: h, location: where(a), page: location.pathname });
  }, true);
  // FAQ questions people open
  document.addEventListener('toggle', function (e) {
    var d = e.target;
    if (d.tagName === 'DETAILS' && d.open) {
      var q = d.querySelector('summary');
      window.hvTrack('faq_opened', { question: q ? q.textContent.trim().slice(0, 100) : '' });
    }
  }, true);
  // How far people read
  var marks = [25, 50, 75, 100], hit = {};
  window.addEventListener('scroll', function () {
    var h = document.documentElement, pct = (h.scrollTop + innerHeight) / h.scrollHeight * 100;
    marks.forEach(function (m) { if (pct >= m - 1 && !hit[m]) { hit[m] = 1; window.hvTrack('scrolled', { percent: m, page: location.pathname }); } });
  }, { passive: true });
})();
