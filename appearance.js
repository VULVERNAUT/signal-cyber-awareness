'use strict';
(() => {
  const key = 'signal.theme';
  const root = document.documentElement;
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const names = root.lang === 'kk' ? {
    light: 'Жарық тақырыпты қосу',
    dark: 'Қараңғы тақырыпты қосу'
  } : {
    light: 'Включить светлую тему',
    dark: 'Включить тёмную тему'
  };
  let toggle;

  function apply(theme) {
    root.dataset.theme = theme === 'light' ? 'light' : 'dark';
    const light = root.dataset.theme === 'light';
    themeColor.content = light ? '#f3f5fb' : '#0a1020';
    if (toggle) {
      const label = light ? names.dark : names.light;
      toggle.setAttribute('aria-label', label);
      toggle.title = label;
    }
  }
  try { apply(localStorage.getItem(key)); } catch { apply('dark'); }

  document.addEventListener('DOMContentLoaded', () => {
    toggle = document.querySelector('.theme-toggle');
    apply(root.dataset.theme);
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      apply(root.dataset.theme === 'light' ? 'dark' : 'light');
      try { localStorage.setItem(key, root.dataset.theme); } catch {}
    });

    const header = document.querySelector('.top');
    function measureHeader() {
      root.style.setProperty('--header-height', header.offsetHeight + 'px');
    }
    measureHeader();
    if ('ResizeObserver' in window) new ResizeObserver(measureHeader).observe(header);
  });
  window.addEventListener('storage', event => {
    if (event.key === key) apply(event.newValue);
  });
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    try { apply(localStorage.getItem(key)); } catch {}
  });
})();
