'use strict';
(() => {
  const picker = document.querySelector('#clue-case');
  if (!picker) return;
  const panels = Array.from(document.querySelectorAll('[data-clue-case]'));
  const kk = document.documentElement.lang === 'kk';
  const say = (ru, kz) => kk ? kz : ru;
  function selectCase() {
    const selectionLabel = picker.parentElement.querySelector('.selection-label');
    if (selectionLabel) selectionLabel.textContent = picker.selectedOptions[0].textContent;
    for (const panel of panels) panel.hidden = panel.dataset.clueCase !== picker.value;
  }
  picker.addEventListener('change', selectCase);
  selectCase();
  for (const panel of panels) {
    const fragments = Array.from(panel.querySelectorAll('[data-clue]'));
    const result = panel.querySelector('.clue-result');
    const feedback = panel.querySelector('.clue-feedback');
    for (const fragment of fragments) {
      fragment.addEventListener('click', () => {
        fragment.setAttribute('aria-pressed', String(fragment.getAttribute('aria-pressed') !== 'true'));
        for (const button of fragments) button.classList.remove('clue-correct', 'clue-missed', 'clue-wrong');
        result.textContent = '';
        feedback.hidden = true;
      });
    }
    panel.querySelector('[data-check-clues]').addEventListener('click', () => {
      let found = 0;
      let total = 0;
      let extras = 0;
      for (const fragment of fragments) {
        const selected = fragment.getAttribute('aria-pressed') === 'true';
        const warning = fragment.dataset.clue === 'warning';
        if (warning) total++;
        if (warning && selected) found++;
        if (!warning && selected) extras++;
        fragment.classList.toggle('clue-correct', warning && selected);
        fragment.classList.toggle('clue-missed', warning && !selected);
        fragment.classList.toggle('clue-wrong', !warning && selected);
      }
      if (!found && !extras) {
        for (const fragment of fragments) fragment.classList.remove('clue-missed');
        result.textContent = say('Сначала отметьте хотя бы один фрагмент.', 'Алдымен кемінде бір үзіндіні белгілеңіз.');
        return;
      }
      const score = say('Найдено признаков: '+found+' из '+total+'.', 'Табылған белгілер: '+found+' / '+total+'.');
      result.textContent = score + (extras ? say(' Нейтральных фрагментов отмечено: '+extras+'.', ' Белгіленген бейтарап үзінділер: '+extras+'.') : '');
      feedback.hidden = false;
    });
  }
})();
