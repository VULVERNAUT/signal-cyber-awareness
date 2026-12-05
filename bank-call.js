'use strict';
(() => {
  const panels = [...document.querySelectorAll('.bank-simulation')];
  const picker = document.querySelector('.story-switcher');
  if (!picker) return;
  const links = [...picker.querySelectorAll('[data-story-link]')];
  function select(id) {
    const active = panels.find(panel => panel.id === id) || panels[0];
    for (const panel of panels) panel.hidden = panel !== active;
    for (const link of links) {
      if (link.hash === '#' + active.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  select(location.hash.slice(1));
  for (const panel of panels) initialize(panel);
  window.addEventListener('hashchange', () => select(location.hash.slice(1)));
  picker.addEventListener('click', event => {
    const link = event.target.closest('[data-story-link]');
    if (!link || event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    if (link.hash !== location.hash) history.pushState(null, '', link.hash);
    select(link.hash.slice(1));
  });
  function initialize(simulation) {
    const stage = simulation.querySelector('[data-bank-stage]');
    const scenes = new Map(Array.from(simulation.querySelectorAll('[data-bank-scene]'), template => [template.dataset.bankScene, template]));
    let path = [];
    let current = '';

    function show(scene, focus = true) {
      current = scene;
      stage.replaceChildren(scenes.get(scene).content.cloneNode(true));
      const review = stage.querySelector('[data-bank-review]');
      if (review) {
        for (const choice of path) {
          const item = document.createElement('li');
          const label = document.createElement('strong');
          const explanation = document.createElement('p');
          label.textContent = choice.textContent;
          explanation.textContent = choice.dataset.review;
          item.append(label, explanation);
          review.append(item);
        }
      }
      if (focus) stage.querySelector('h3').focus();
    }

    stage.querySelector('[data-bank-start]').hidden = false;
    stage.addEventListener('click', event => {
      const choice = event.target.closest('[data-bank-choice]');
      if (choice) {
        path.push(choice);
        show(choice.dataset.next);
      } else if (event.target.closest('[data-bank-start]')) {
        path = [];
        show('incoming');
      }
    });

    // Hand off only decision IDs and only when switching this page's language.
    for (const link of document.querySelectorAll('.locale-option:not([aria-current])')) {
      link.addEventListener('click', () => {
        if (!current || simulation.hidden) return;
        if (location.hash && !['#'+simulation.id, '#practice-stories'].includes(location.hash)) return;
        const destination = new URL(link.href);
        destination.searchParams.set('bank-path', path.map(choice => choice.dataset.bankChoice).join('.'));
        destination.hash = simulation.id;
        link.href = destination.href;
      });
    }
    const url = new URL(location.href);
    const transfer = url.searchParams.get('bank-path');
    if (transfer !== null && !simulation.hidden) {
      url.searchParams.delete('bank-path');
      try { history.replaceState(history.state, '', url); } catch { /* Some file: URLs restrict history. */ }
      if (transfer.length > 96) return;
      let scene = 'incoming';
      const restored = [];
      for (const key of transfer ? transfer.split('.') : []) {
        const choice = Array.from(scenes.get(scene).content.querySelectorAll('[data-bank-choice]'))
          .find(button => button.dataset.bankChoice === key);
        if (!choice) return;
        restored.push(choice);
        scene = choice.dataset.next;
      }
      path = restored;
      show(scene, false);
    }
  }
})();
