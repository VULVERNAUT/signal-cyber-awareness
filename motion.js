'use strict';
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  function reveal(element) {
    if (!element || reduced.matches || !element.animate) return;
    element.animate([{opacity: .6, transform: 'translateY(5px)'}, {opacity: 1, transform: 'none'}],
      {duration: 230, easing: 'cubic-bezier(.22,1,.36,1)'});
  }
  const grid = document.querySelector('.guide-grid');
  if (grid) {
    const filters=document.querySelector('.filters');
    const intros = [...grid.querySelectorAll('.guide-intro')];
    // Measure the natural text blocks, independently of the disclosure and shared minimum.
    // A filtered list keeps its dimensions while the column width stays the same.
    const heights = new Map();
    let gridWidth = 0;
    const dimensions = new ResizeObserver(entries => {
      const visible = entries.filter(entry => entry.target.offsetWidth > 0);
      if (!visible.length) return;
      const width = grid.clientWidth;
      if (width !== gridWidth) {
        heights.clear();
        gridWidth = width;
      }
      for (const {target} of visible) heights.set(target, Math.ceil(target.getBoundingClientRect().height));
      grid.style.setProperty('--guide-copy-height', Math.max(...heights.values()) + 'px');
    });
    for (const intro of intros) dimensions.observe(intro, {box:'border-box'});
    let previous = filters.querySelector('[aria-pressed="true"]')?.dataset.filter;
    filters.addEventListener('click', () => {
      const active=filters.querySelector('[aria-pressed="true"]')?.dataset.filter;
      if(active!==previous)reveal(grid);
      previous=active;
    });
  }
  const exercise = document.getElementById('exercise');
  if(exercise) {
    let last=null;
    new MutationObserver(() => {
      const heading = exercise.querySelector('h2');
      if(heading && heading!==last)reveal(exercise);
      last=heading;
    }).observe(exercise,{childList:true});
  }
})();
