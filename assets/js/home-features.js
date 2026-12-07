(() => {
  const selector = document.querySelector('.home-feature-selector');
  if (!selector) return;

  const buttons = [...selector.querySelectorAll('button[aria-controls]')];
  const panels = buttons.map(button => document.getElementById(button.getAttribute('aria-controls')));
  if (panels.some(panel => !panel)) return;

  selector.hidden = false;
  selector.closest('.home-features').classList.add('home-features-ready');
  buttons.forEach(button => button.addEventListener('click', () => {
    buttons.forEach((option, index) => {
      const selected = option === button;
      option.setAttribute('aria-pressed', String(selected));
      panels[index].hidden = !selected;
    });
  }));
})();
