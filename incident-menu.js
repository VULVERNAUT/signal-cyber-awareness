'use strict';
(() => {
  const menu = document.querySelector('.response-menu');
  if (!menu) return;
  const links = [...menu.querySelectorAll('[data-plan-link]')];
  const plans = [...document.querySelectorAll('[data-plan]')];
  const groups = [...menu.querySelectorAll('details')];
  const input = menu.querySelector('input[type="search"]');
  const status = menu.querySelector('[role="status"]');
  const clear = menu.querySelector('[data-clear]');
  const reading = document.querySelector('.response-reading');
  const desktop = matchMedia('(min-width: 701px)');
  const kk = document.documentElement.lang === 'kk';
  const words = text => text.toLocaleLowerCase().replaceAll('ё','е').match(/[\p{L}\d]+/gu) || [];
  const stop = new Set(['я','у','с','в','на','от','за','по','мне','и','а','из','не','что','мен','маған']);
  function stem(word) {
    if (word.length < 5) return word;
    const ending = kk ? /(?:ларыңыз|леріңіз|дарыңыз|деріңіз|тарыңыз|теріңіз|лары|лері|ның|нің|дың|дің|тың|тің|дан|ден|тан|тен|ға|ге|қа|ке|ды|ді|ты|ті|ын|ін)$/u
      : /(?:ами|ями|ого|ему|ому|ой|ей|ах|ях|ом|ам|ям|ов|ев|ы|и|а|у|е|ю|я)$/u;
    const trimmed = word.replace(ending, '');
    return trimmed.length >= 4 ? trimmed : word;
  }
  const index = links.map(link => words(link.textContent + ' ' + link.dataset.terms).map(stem));
  let active = plans[0];

  function filter() {
    const tokens = words(input.value).filter(word => !stop.has(word)).map(stem);
    let count = 0;
    links.forEach((link,i) => {
      const match = tokens.every(token => index[i].some(word => word.startsWith(token)));
      link.hidden = !match;
      if (match) count++;
    });
    for (const group of groups) {
      group.hidden = !group.querySelector('[data-plan-link]:not([hidden])');
      group.open = !!input.value.trim() || desktop.matches;
    }
    status.textContent = count ? (kk ? 'Табылған жағдайлар саны: ' : 'Найдено ситуаций: ') + count
      : kk ? 'Жағдай табылмады. Басқа сөз енгізіңіз немесе іздеуді тазалаңыз.' : 'Ситуаций не найдено. Попробуйте другое слово или очистите поиск.';
    clear.hidden = !input.value;
    reading.hidden = !!input.value.trim() && !links.some(link => !link.hidden && link.hash === '#' + active.id);
  }
  function showPlan() {
    const requested = plans.find(plan => '#' + plan.id === location.hash);
    if (requested) active = requested;
    for (const plan of plans) plan.hidden = plan !== active;
    for (const link of links) {
      if (link.hash === '#' + active.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    if (requested) {
      const selected = links.find(link => link.hash === location.hash);
      if (selected.hidden) { input.value = ''; filter(); }
      selected.closest('details').open = true;
      reading.hidden = false;
      requested.scrollIntoView();
      requested.querySelector('h2').focus({preventScroll: true});
    } else if (location.hash === '#incident-first') {
      menu.scrollIntoView();
      menu.querySelector('h2').focus({preventScroll: true});
    }
  }
  menu.querySelector('.incident-tools').hidden = false;
  input.addEventListener('input', filter);
  clear.addEventListener('click', () => { input.value = ''; filter(); input.focus(); });
  desktop.addEventListener('change', filter);
  menu.addEventListener('click', event => {
    const link = event.target.closest('[data-plan-link]');
    if (link && link.hash === location.hash) showPlan();
  });
  window.addEventListener('hashchange', showPlan);
  filter();
  showPlan();
})();
