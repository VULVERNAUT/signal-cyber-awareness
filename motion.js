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
    const columns=window.matchMedia('(width > 760px)');
    const cards=Array.from(grid.querySelectorAll('.guide-item'),card=>[card,card.querySelector('.guide-copy')]);
    // Equalise each pair's description area. The native details below it can grow independently.
    function alignDescriptions() {
      for(const [,copy] of cards)copy.style.removeProperty('--guide-copy-height');
      if(!columns.matches)return;
      const visible=[...grid.querySelectorAll('.guide-item:not([hidden]) .guide-copy')];
      const heights=visible.map(copy=>copy.getBoundingClientRect().height);
      visible.forEach((copy,index)=>{
        const partner=index%2===0?index+1:index-1;
        copy.style.setProperty('--guide-copy-height',Math.max(heights[index],heights[partner]||0)+'px');
      });
    }
    let width=grid.clientWidth;
    new ResizeObserver(()=>{
      if(grid.clientWidth===width)return;
      width=grid.clientWidth;
      alignDescriptions();
    }).observe(grid);
    columns.addEventListener('change',alignDescriptions);
    document.fonts.ready.then(alignDescriptions);
    document.querySelector('#guide-query').addEventListener('input',alignDescriptions);
    window.addEventListener('hashchange',alignDescriptions);
    let previous = filters.querySelector('[aria-pressed="true"]')?.dataset.filter;
    filters.addEventListener('click', () => {
      const active=filters.querySelector('[aria-pressed="true"]')?.dataset.filter;
      if(active!==previous){alignDescriptions();reveal(grid);}
      previous=active;
    });
    alignDescriptions();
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
