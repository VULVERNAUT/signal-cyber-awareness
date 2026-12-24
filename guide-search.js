'use strict';

(() => {
  const input = document.getElementById('guide-query');
  const grid = document.querySelector('.guide-grid');
  const filters = [...document.querySelectorAll('[data-filter]')];
  const status = document.getElementById('guide-status');
  const empty = document.getElementById('guide-empty');
  const kk = document.documentElement.lang === 'kk';
  let group = 'all';

  const search = window.signalTopicSearch.create(window.signal.topics);
  const cards = new Map([...grid.children].map(card => [card.id, card]));

  function filter() {
    const ranked = search(input.value, group);
    let count = 0;
    ranked.forEach(({topic, visible}, index) => {
      const card = cards.get(topic.id);
      card.hidden = !visible;
      if (visible) count++;
      if (grid.children[index] !== card) grid.insertBefore(card, grid.children[index]);
    });
    for (const button of filters) button.setAttribute('aria-pressed', String(button.dataset.filter === group));
    status.textContent = kk ? 'Барлығы ' + cards.size + ' тақырып. Көрсетілгені: ' + count
                            : 'Показано ' + count + ' из ' + cards.size;
    empty.hidden = count !== 0;
  }

  function openAnchor() {
    const card = document.getElementById(location.hash.slice(1));
    if (!card?.matches('.guide-item')) return;
    group = 'all';
    input.value = '';
    filter();
    card.querySelector('details').open = true;
    card.scrollIntoView({block:'start'});
  }

  for (const button of filters) button.addEventListener('click', () => {
    group = button.dataset.filter;
    filter();
  });
  // Forget the deep link only when its own disclosure is closed.
  grid.addEventListener('toggle', event => {
    const details = event.target;
    if (!details.matches('details') || details.open) return;
    const card = details.closest('.guide-item');
    if (!card || location.hash !== '#' + card.id) return;
    const oldURL = location.href;
    const url = new URL(oldURL);
    url.hash = '';
    history.replaceState(history.state, '', url);
    // replaceState does not notify the language switcher.
    window.dispatchEvent(new HashChangeEvent('hashchange', {oldURL, newURL: url.href}));
  }, true);

  input.addEventListener('input', filter);
  filter();
  openAnchor();
  window.addEventListener('hashchange', openAnchor);
})();
