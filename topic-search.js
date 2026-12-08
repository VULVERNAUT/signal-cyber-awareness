'use strict';

(() => {
  function words(value) {
    return value.normalize('NFKC').toLowerCase().replaceAll('ё', 'е').match(/[\p{L}\p{N}]+/gu) || [];
  }

  function rank(entry, terms) {
    if (!terms.length || terms.join(' ') === entry.title.join(' ')) return 0;
    const starts = (tokens, term) => tokens.some(token => token.startsWith(term));
    if (terms.every(term => starts(entry.title, term))) return 1;
    // Catalog aliases can contain stems such as «парол» and «посылк».
    const aliasMatch = term => starts(entry.aliases, term) || entry.aliases.some(alias =>
      alias.length >= 4 && term.startsWith(alias) &&
      /^(?:а|е|и|у|ы|ь|я|ей|ой|ом|ам|ами|ах|ов|ю)$/.test(term.slice(alias.length))
    );
    const direct = term => starts(entry.title, term) || aliasMatch(term);
    if (terms.every(direct)) return 2;
    if (terms.every(term => direct(term) || starts(entry.summary, term))) return 3;
    return 4;
  }

  function create(topics) {
    const entries = topics.map(topic => ({
      topic,
      title: words(topic.title),
      aliases: words(topic.keys.join(' ')),
      summary: words(topic.lead)
    }));
    return (query, group = 'all') => {
      const terms = words(query);
      const ranked = entries.map(entry => ({
        topic: entry.topic,
        rank: group === 'all' || entry.topic.group === group ? rank(entry, terms) : 4
      }));
      // Use descriptions only when no topic name or alias matches.
      const limit = ranked.some(item => item.rank < 3) ? 2 : 3;
      return ranked.sort((a, b) => a.rank - b.rank)
        .map(item => ({ topic: item.topic, visible: item.rank <= limit }));
    };
  }
  window.signalTopicSearch = { create };

  const input = document.getElementById('practice-topic-query');
  if (!input) return;
  const select = document.getElementById('practice-topic');
  const browse = document.getElementById('practice-topic-picker');
  const results = document.getElementById('practice-topic-results');
  const status = document.getElementById('practice-topic-status');
  const kk = document.documentElement.lang === 'kk';
  const labels = new Map([...select.options].filter(option => option.value).map(option => [option.value, option.textContent]));
  const search = create(window.signal.topics.filter(topic => labels.has(topic.id)));

  function update() {
    const query = input.value.trim();
    browse.hidden = Boolean(query);
    status.hidden = !query;
    const matches = words(query).length ? search(query).filter(item => item.visible) : [];
    results.replaceChildren();
    results.hidden = matches.length === 0;
    for (const {topic} of matches) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = '#practice-topic-' + topic.id;
      link.dataset.topicResult = topic.id;
      link.textContent = labels.get(topic.id);
      item.append(link);
      results.append(item);
    }
    status.textContent = matches.length
      ? (kk ? 'Табылған тақырыптар: ' : 'Найдено тем: ') + matches.length
      : (kk ? 'Тақырып табылмады. Басқа сөз жазып көріңіз.' : 'Темы не найдены. Попробуйте другое слово.');
  }

  input.addEventListener('input', update);
  input.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || event.isComposing) return;
    const first = results.querySelector('a');
    if (!first) return;
    event.preventDefault();
    if (results.children.length === 1) first.click();
    else first.focus();
  });
  update();
})();
