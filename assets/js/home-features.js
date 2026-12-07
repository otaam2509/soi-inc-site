(() => {
  const selector = document.querySelector('.home-feature-selector');
  if (!selector) return;

  const buttons = [...selector.querySelectorAll('button[aria-controls]')];
  const panels = buttons.map(button => document.getElementById(button.getAttribute('aria-controls')));
  const rotation = selector.querySelector('.home-feature-play');
  if (!rotation || buttons.length < 2 || panels.some(panel => !panel)) return;

  const features = selector.closest('.home-features');
  const stage = features.querySelector('.home-feature-stage');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const interval = 8500;
  let active = 0;
  let timer;
  let playing = !motion.matches;
  let visible = true;

  function choose(index) {
    if (index === active) return;
    active = index;
    buttons.forEach((button, position) => {
      const selected = position === index;
      button.setAttribute('aria-pressed', String(selected));
      panels[position].hidden = !selected;
      panels[position].classList.toggle('is-entering', selected);
    });
  }

  function schedule() {
    clearTimeout(timer);
    const running = playing && visible && !document.hidden;
    features.classList.toggle('home-features-rotating', running);
    if (!running) return;
    timer = setTimeout(() => {
      choose((active + 1) % buttons.length);
      schedule();
    }, interval);
  }

  function setPlaying(value) {
    playing = value;
    rotation.setAttribute('aria-pressed', String(value));
    rotation.setAttribute('aria-label', value ? '特集の自動再生を一時停止' : '特集の自動再生を開始');
    rotation.querySelector('span').textContent = value ? 'Ⅱ' : '▶';
    schedule();
  }

  selector.hidden = false;
  features.style.setProperty('--home-feature-duration', interval + 'ms');
  features.classList.add('home-features-ready');
  buttons.forEach((button, index) => button.addEventListener('click', () => {
    choose(index);
    setPlaying(false);
  }));
  rotation.addEventListener('click', () => setPlaying(!playing));
  stage.addEventListener('focusin', () => setPlaying(false));
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', event => {
    if (event.matches) setPlaying(false);
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.45;
      schedule();
    }, {threshold: 0.45});
    observer.observe(stage);
  }
  setPlaying(playing);
})();
