'use strict';
(() => {
  const simulation = document.querySelector('#bank-call');
  if (!simulation) return;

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
      if (!current) return;
      const destination = new URL(link.href);
      destination.searchParams.set('bank-path', path.map(choice => choice.dataset.bankChoice).join('.'));
      destination.hash = 'bank-call';
      link.href = destination.href;
    });
  }
  const url = new URL(location.href);
  const transfer = url.searchParams.get('bank-path');
  if (transfer !== null) {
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
})();
