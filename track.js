/* Site events -> dataLayer -> GTM -> GA4. Built by _resources/app-scripts/ga4_gtm_site_setup.py.
   Events (don't rename): app_store_click, cta_click, outbound_click, guide_read, faq_open, tool_used.
   No emails, phones, names or typed values in any parameter. */
(function () {
  window.dataLayer = window.dataLayer || [];
  function track(event, params) { window.dataLayer.push(Object.assign({ event: event }, params || {})); }
  window.track = track;

  var path = location.pathname.replace(/index\.html$/, '').replace(/\.html$/, '').replace(/\/$/, '');
  var page = path.split('/').pop() || 'home';
  var legal = /^(privacy|support|terms)$/.test(page);

  function storeLocation(a) {
    if (a.closest('footer') || a.closest('nav')) return 'footer';
    var links = Array.prototype.slice.call(document.querySelectorAll('main a[href*="apps.apple.com"]'));
    var i = links.indexOf(a);
    if (i === 0) return 'hero';
    if (i === links.length - 1) return 'end';
    return 'inline';
  }

  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href]');
    if (!a) return;
    var url; try { url = new URL(a.href, location.href); } catch (e) { return; }
    if (url.hostname === 'apps.apple.com') {
      track('app_store_click', { link_location: storeLocation(a) });
    } else if (a.classList.contains('btn')) {
      track('cta_click', { cta_text: (a.textContent || '').trim().slice(0, 60), link_location: a.closest('footer') ? 'footer' : 'inline' });
    } else if (/^https?:$/.test(url.protocol) && url.hostname !== location.hostname) {
      track('outbound_click', { link_domain: url.hostname });
    }
  }, true);

  // guide_read: reader reaches 75% of a guide page
  if (!legal && document.querySelector('main.guide, section.faq, article')) {
    var read = false;
    window.addEventListener('scroll', function () {
      if (read) return;
      var h = document.documentElement.scrollHeight - window.innerHeight;
      if (h > 0 && window.scrollY / h >= 0.75) { read = true; track('guide_read'); }
    }, { passive: true });
  }

  // tool_used: first time a visitor types into an on-page tool (calculator etc.). The value is never sent.
  if (!legal) {
    var used = false;
    document.addEventListener('input', function (ev) {
      if (used || !ev.target.closest || !ev.target.closest('main')) return;
      used = true; track('tool_used', { tool: page.slice(0, 40) });
    }, true);
  }

  // faq_open: FAQ items built as <details>
  document.addEventListener('toggle', function (ev) {
    var d = ev.target;
    if (d.tagName === 'DETAILS' && d.open) {
      var s = d.querySelector('summary');
      track('faq_open', { question: s ? s.textContent.trim().slice(0, 100) : '' });
    }
  }, true);
})();
