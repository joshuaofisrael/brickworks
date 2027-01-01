/* Conservative consent gate: no GA4 / Cloudflare beacon fetch until Accept.
   Reject and Sec-GPC:1 keep nonessential tracking off. Equal Accept/Reject.
   page_location stripped of query strings. Not a certified CMP. */
(function () {
  'use strict';
  var cfg = window.MS_LEGAL || {};
  var KEY = 'ms_consent_v1';
  var GA = cfg.GA4_MEASUREMENT_ID || 'G-K96BEV0F33';
  var CF = cfg.CF_BEACON_TOKEN || '347bc8b9222c4aeeb0b1d2c29fe52790';
  var loaded = { gtag: false, beacon: false };

  function gpcOn() {
    try {
      return !!(navigator.globalPrivacyControl);
    } catch (e) {
      return false;
    }
  }

  function readChoice() {
    try {
      return localStorage.getItem(KEY);
    } catch (e) {
      return null;
    }
  }

  function writeChoice(v) {
    try {
      localStorage.setItem(KEY, v);
    } catch (e) {}
  }

  function clearChoice() {
    try {
      localStorage.removeItem(KEY);
    } catch (e) {}
  }

  function stripPageLocation() {
    try {
      return location.origin + location.pathname;
    } catch (e) {
      return location.pathname || '/';
    }
  }

  function loadAnalytics() {
    if (loaded.gtag) return;
    loaded.gtag = true;
    window.dataLayer = window.dataLayer || [];
    function gtag() { dataLayer.push(arguments); }
    window.gtag = gtag;
    gtag('consent', 'update', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'granted'
    });
    gtag('js', new Date());
    gtag('config', GA, {
      anonymize_ip: true,
      page_location: stripPageLocation(),
      send_page_view: true
    });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA);
    document.head.appendChild(s);
  }

  function loadBeacon() {
    if (loaded.beacon) return;
    loaded.beacon = true;
    var s = document.createElement('script');
    s.defer = true;
    s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    s.setAttribute('data-cf-beacon', JSON.stringify({ token: CF }));
    document.body.appendChild(s);
  }

  function enableTracking() {
    loadAnalytics();
    loadBeacon();
  }

  function disableTracking() {
    /* Conservative: do not load scripts after reject/withdraw. Existing
       first-party choice is stored; third-party cookies are not deleted
       by this page (browser controls that). */
  }

  function applyChoice(choice, persist) {
    if (persist) writeChoice(choice);
    if (choice === 'accepted') {
      enableTracking();
    } else {
      disableTracking();
    }
    hideBanner();
    syncWithdrawLabel(choice);
  }

  function hideBanner() {
    var el = document.getElementById('ms-consent-banner');
    if (el) el.hidden = true;
  }

  function showBanner() {
    var el = document.getElementById('ms-consent-banner');
    if (el) el.hidden = false;
  }

  function syncWithdrawLabel(choice) {
    var link = document.getElementById('ms-cookie-settings');
    if (!link) return;
    link.textContent = 'Cookie settings';
    link.setAttribute('aria-label', 'Open cookie settings (current: ' + (choice || 'not set') + ')');
  }

  function ensureFooterLink() {
    if (document.getElementById('ms-cookie-settings')) return;
    var nav = document.querySelector('footer .legal') || document.querySelector('.site-footer .legal');
    if (!nav) return;
    if (!nav.getAttribute('aria-label')) nav.setAttribute('aria-label', 'Legal and site policies');
    var a = document.createElement('a');
    a.href = '#cookie-settings';
    a.id = 'ms-cookie-settings';
    a.textContent = 'Cookie settings';
    a.addEventListener('click', function (e) {
      e.preventDefault();
      clearChoice();
      showBanner();
      var banner = document.getElementById('ms-consent-banner');
      if (banner && banner.focus) banner.focus();
    });
    nav.appendChild(a);
  }

  function buildBanner() {
    if (document.getElementById('ms-consent-banner')) return;
    var el = document.createElement('div');
    el.id = 'ms-consent-banner';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'false');
    el.setAttribute('aria-labelledby', 'ms-consent-title');
    el.tabIndex = -1;
    el.innerHTML =
      '<div class="ms-consent-inner">' +
      '<p id="ms-consent-title"><strong>Cookies and analytics</strong></p>' +
      '<p>We use Google Analytics and Cloudflare Web Analytics only if you Accept. ' +
      'Reject keeps them off. AdSense ad scripts are not currently loaded on this site. ' +
      'See the <a href="privacy.html">Privacy Policy</a>.</p>' +
      '<div class="ms-consent-actions">' +
      '<button type="button" class="ms-consent-btn" id="ms-consent-reject">Reject</button>' +
      '<button type="button" class="ms-consent-btn ms-consent-accept" id="ms-consent-accept">Accept</button>' +
      '</div></div>';
    document.body.appendChild(el);
    document.getElementById('ms-consent-accept').addEventListener('click', function () {
      applyChoice('accepted', true);
    });
    document.getElementById('ms-consent-reject').addEventListener('click', function () {
      applyChoice('rejected', true);
    });
  }

  function init() {
    ensureFooterLink();
    buildBanner();
    if (gpcOn()) {
      applyChoice('rejected', true);
      hideBanner();
      syncWithdrawLabel('rejected (GPC)');
      return;
    }
    var choice = readChoice();
    if (choice === 'accepted') {
      applyChoice('accepted', false);
      hideBanner();
    } else if (choice === 'rejected') {
      applyChoice('rejected', false);
      hideBanner();
    } else {
      showBanner();
      syncWithdrawLabel(null);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
