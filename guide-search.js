'use strict';

(() => {
  const input = document.getElementById('guide-query');
  const grid = document.querySelector('.guide-grid');
  const filters = [...document.querySelectorAll('[data-filter]')];
  const status = document.getElementById('guide-status');
  const empty = document.getElementById('guide-empty');
  const kk = document.documentElement.lang === 'kk';
  let group = 'all';

  function words(value) {
    return value.normalize('NFKC').toLowerCase().replaceAll('ё', 'е').match(/[\p{L}\p{N}]+/gu) || [];
  }

  const entries = window.signal.topics.map(topic => ({
    card: document.getElementById(topic.id),
    title: words(topic.title),
    aliases: words(topic.keys.join(' ')),
    summary: words(topic.lead)
  }));

  function rank(entry, terms) {
    if (!terms.length) return 0;
    if (terms.join(' ') === entry.title.join(' ')) return 0;
    const starts = (tokens, term) => tokens.some(token => token.startsWith(term));
    if (terms.every(term => starts(entry.title, term))) return 1;
    // Catalog aliases include Russian stems such as «парол» and «посылк».
    const aliasMatch = term => starts(entry.aliases, term) || entry.aliases.some(alias =>
      alias.length >= 4 && term.startsWith(alias) &&
      /^(?:а|е|и|у|ы|ь|я|ей|ой|ом|ам|ами|ах|ов|ю)$/.test(term.slice(alias.length))
    );
    const direct = term => starts(entry.title, term) || aliasMatch(term);
    if (terms.every(direct)) return 2;
    if (terms.every(term => direct(term) || starts(entry.summary, term))) return 3;
    return 4;
  }

  function filter() {
    const terms = words(input.value);
    const ranked = entries.map(entry => ({
      card: entry.card,
      rank: group === 'all' || entry.card.dataset.group === group ? rank(entry, terms) : 4
    }));
    // Descriptions are a fallback when this group has no matching topic name or alias.
    const limit = ranked.some(item => item.rank < 3) ? 2 : 3;
    ranked.sort((a, b) => a.rank - b.rank);
    let count = 0;
    ranked.forEach(({card, rank}, index) => {
      card.hidden = rank > limit;
      if (!card.hidden) count++;
      if (grid.children[index] !== card) grid.insertBefore(card, grid.children[index]);
    });
    for (const button of filters) button.setAttribute('aria-pressed', String(button.dataset.filter === group));
    status.textContent = kk ? 'Барлығы ' + entries.length + ' тақырып. Көрсетілгені: ' + count
                            : 'Показано ' + count + ' из ' + entries.length;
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
  input.addEventListener('input', filter);
  filter();
  openAnchor();
  window.addEventListener('hashchange', openAnchor);
})();
