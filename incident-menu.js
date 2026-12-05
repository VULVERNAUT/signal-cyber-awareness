'use strict';
(() => {
  const menu = document.querySelector('.response-menu');
  if (!menu) return;
  const toggle = menu.querySelector('.incident-toggle');
  const links = [...menu.querySelectorAll('[data-plan-link]')];
  const cards = [...document.querySelectorAll('[data-plan]')];
  const compact = matchMedia('(max-width: 900px)');

  function setExpanded(expanded) {
    toggle.setAttribute('aria-expanded', String(expanded));
  }
  function choose() {
    const requested = cards.find(card => '#' + card.id === location.hash);
    const active = requested || cards.find(card => !card.hidden) || cards[0];
    for (const card of cards) card.hidden = card !== active;
    for (const link of links) {
      if (link.hash === '#' + active.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    setExpanded(compact.matches && location.hash === '#incident-first');
    if (requested) {
      requested.scrollIntoView({block: 'start'});
      requested.querySelector('h2').focus({preventScroll: true});
    }
  }
  menu.classList.add('menu-ready');
  toggle.hidden = false;
  toggle.addEventListener('click', () => setExpanded(toggle.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', event => {
    const link = event.target.closest('[data-plan-link]');
    if (link && link.hash === location.hash) choose();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setExpanded(false);
      toggle.focus();
    }
  });
  document.addEventListener('pointerdown', event => {
    if (!menu.contains(event.target)) setExpanded(false);
  });
  compact.addEventListener('change', () => setExpanded(false));
  window.addEventListener('hashchange', choose);
  choose();
})();
