(() => {
  'use strict';
  const id = 'G-BEH663ZC3M';
  const key = 'by-sophia-analytics-v1';
  const panel = document.getElementById('analytics-preferences');
  const settings = document.querySelector('[data-analytics-settings]');
  let memoryChoice = '';
  let started = false;

  function preference() {
    try { return localStorage.getItem(key) || memoryChoice; }
    catch { return memoryChoice; }
  }
  function save(choice) {
    memoryChoice = choice;
    try { localStorage.setItem(key, choice); } catch {}
  }
  function removeAnalyticsCookies() {
    const names = ['_ga', '_ga_' + id.slice(2)];
    for (const name of names) {
      for (const domain of ['', '; Domain=' + location.hostname, '; Domain=bysophiafloraldesign.ca']) {
        document.cookie = name + '=; Max-Age=0; Path=/' + domain;
      }
    }
  }
  function start() {
    window['ga-disable-' + id] = false;
    if (started) return;
    started = true;
    const current = new URL(location.href);
    const page = new URL(current.pathname, current.origin);
    const instagram = {utm_source:'instagram', utm_medium:'social', utm_campaign:'profile', utm_content:'bio'};
    for (const [name, value] of Object.entries(instagram)) {
      if (current.searchParams.get(name) === value) page.searchParams.set(name, value);
    }
    let referrer = '';
    try {
      const previous = new URL(document.referrer);
      if (previous.protocol === 'https:' || previous.protocol === 'http:') {
        referrer = previous.origin === current.origin ? previous.origin + previous.pathname : previous.origin + '/';
      }
    } catch {}
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag('js', new Date());
    gtag('config', id, {
      page_location: page.href,
      page_referrer: referrer,
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.referrerPolicy = 'no-referrer';
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(tag);
  }
  function apply(choice) {
    if (choice === 'allow') start();
    else {
      window['ga-disable-' + id] = true;
      if (choice === 'decline') removeAnalyticsCookies();
    }
  }

  const saved = preference();
  apply(saved);
  if (!panel || !settings) return;
  panel.hidden = Boolean(saved);
  settings.hidden = false;
  let openedFromSettings = false;
  settings.addEventListener('click', () => {
    openedFromSettings = true;
    panel.hidden = false;
    panel.querySelector('[data-analytics-choice="decline"]').focus();
  });
  panel.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && openedFromSettings) {
      panel.hidden = true;
      settings.focus();
    }
  });
  panel.querySelectorAll('[data-analytics-choice]').forEach((button) => {
    button.addEventListener('click', () => {
      const choice = button.dataset.analyticsChoice;
      save(choice);
      apply(choice);
      panel.hidden = true;
      if (openedFromSettings) settings.focus();
    });
  });
  window.addEventListener('storage', (event) => {
    if (event.key === key) {
      memoryChoice = event.newValue || '';
      apply(memoryChoice);
      panel.hidden = Boolean(memoryChoice);
    }
  });
})();
