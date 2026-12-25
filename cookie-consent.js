/* Pharma Guide cookie consent.
   Google Analytics loads only after Accept. Reject is a real reject:
   analytics never loads and any _ga cookies already set are cleared.
   The choice is stored in localStorage on the visitor's own device. */
(function () {
  'use strict';
  var KEY = 'pharmaguide-cookie-consent';
  var GA_ID = 'G-BDBWSSSZ5W';
  var gaLoaded = false;

  function savedChoice() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function storeChoice(choice) {
    try { localStorage.setItem(KEY, choice); } catch (e) {}
  }
  function clearGaCookies() {
    var host = location.hostname;
    var domains = ['', host, '.' + host];
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (name.indexOf('_ga') === 0 || name === '_gid' || name === '_gat') {
        domains.forEach(function (d) {
          document.cookie = name + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : '');
        });
      }
    });
  }
  function loadAnalytics() {
    if (gaLoaded) return;
    gaLoaded = true;
    window['ga-disable-' + GA_ID] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID);
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
  }
  function blockAnalytics() {
    window['ga-disable-' + GA_ID] = true;
    clearGaCookies();
  }

  var CSS = [
    '#pgCookieBanner{position:fixed;left:0;right:0;bottom:0;z-index:9999;background:#FFFFFF;color:#212121;',
    'border-top:3px solid #F57C00;box-shadow:0 -4px 18px rgba(17,46,81,.16);padding:14px 18px;',
    'font-family:Inter,system-ui,-apple-system,sans-serif}',
    '#pgCookieBanner .pg-cc-inner{max-width:960px;margin:0 auto;display:flex;align-items:center;gap:16px;flex-wrap:wrap}',
    '#pgCookieBanner p{margin:0;flex:1 1 340px;font-size:14.5px;line-height:1.55}',
    '#pgCookieBanner a{color:#0071BC;font-weight:600}',
    '#pgCookieBanner .pg-cc-btns{display:flex;gap:10px;flex:0 0 auto}',
    '#pgCookieBanner button{min-width:118px;min-height:44px;border-radius:10px;font-size:15px;font-weight:700;',
    'cursor:pointer;padding:10px 20px;font-family:inherit}',
    '#pgCcAccept{background:#0071BC;color:#FFFFFF;border:2px solid #0071BC}',
    '#pgCcReject{background:#FFFFFF;color:#205493;border:2px solid #205493}',
    '#pgCookieBanner button:focus-visible{outline:3px solid #F57C00;outline-offset:2px}',
    '.pg-cookie-settings{background:none;border:0;padding:0;font:inherit;color:#0071BC;',
    'text-decoration:underline;cursor:pointer}',
    '@media (prefers-color-scheme: dark){',
    '#pgCookieBanner{background:#1D232B;color:#F1F1F1}',
    '#pgCookieBanner a{color:#6EA8E1}',
    '#pgCcAccept{background:#0071BC;border-color:#0071BC;color:#FFFFFF}',
    '#pgCcReject{background:#1D232B;color:#9DB9E8;border-color:#9DB9E8}',
    '.pg-cookie-settings{color:#6EA8E1}}',
    '@media (max-width:600px){',
    '#pgCookieBanner .pg-cc-btns{width:100%}',
    '#pgCookieBanner button{flex:1}}'
  ].join('');

  var banner = null;
  function buildBanner() {
    if (banner) return banner;
    var style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);
    banner = document.createElement('div');
    banner.id = 'pgCookieBanner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-label', 'Cookie consent');
    banner.innerHTML =
      '<div class="pg-cc-inner">' +
      '<p>We use Google Analytics cookies to count visits and improve Pharma Guide. ' +
      'Accept to allow them, or reject and analytics will not load. ' +
      'Read our <a href="/privacy">Privacy Policy</a>.</p>' +
      '<div class="pg-cc-btns">' +
      '<button type="button" id="pgCcReject">Reject</button>' +
      '<button type="button" id="pgCcAccept">Accept</button>' +
      '</div></div>';
    document.body.appendChild(banner);
    document.getElementById('pgCcAccept').addEventListener('click', function () { choose('accepted'); });
    document.getElementById('pgCcReject').addEventListener('click', function () { choose('rejected'); });
    return banner;
  }
  function showBanner() {
    var b = buildBanner();
    b.hidden = false;
    document.body.style.paddingBottom = b.offsetHeight + 'px';
  }
  function hideBanner() {
    if (banner) banner.hidden = true;
    document.body.style.paddingBottom = '';
  }
  function choose(choice) {
    storeChoice(choice);
    if (choice === 'accepted') { loadAnalytics(); } else { blockAnalytics(); }
    hideBanner();
  }
  function bindSettings() {
    var btns = document.querySelectorAll('.pg-cookie-settings');
    if (!btns.length) {
      var footerIn = document.querySelector('.footer-in');
      if (footerIn) {
        var p = document.createElement('p');
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pg-cookie-settings';
        btn.textContent = 'Cookie settings';
        p.appendChild(btn);
        footerIn.appendChild(p);
        btns = [btn];
      }
    }
    Array.prototype.forEach.call(btns, function (btn) {
      btn.addEventListener('click', showBanner);
    });
  }

  var choice = savedChoice();
  if (choice === 'accepted') { loadAnalytics(); }
  else if (choice === 'rejected') { blockAnalytics(); }

  function init() {
    bindSettings();
    if (choice !== 'accepted' && choice !== 'rejected') { showBanner(); }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else { init(); }
})();
