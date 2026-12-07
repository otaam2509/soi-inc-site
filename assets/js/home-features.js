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
  const compact = matchMedia('(max-width: 700px)');
  const interval = 8500;
  let active = 0;
  let timer;
  let transition;
  let playing = !motion.matches;
  let visible = true;

  function finishTransition() {
    if (!transition) return;
    transition.outgoing.classList.remove('is-leaving');
    transition.animations.forEach(animation => animation.cancel());
    transition = undefined;
  }

  function moveCovers(outgoing, incoming, direction) {
    const duration = compact.matches ? 1820 : 2090;
    const options = {duration, fill: 'both'};
    const full = {transform: 'translateX(0) scale(1)', borderRadius: '0px'};
    const framed = {transform: 'translateX(0) scale(.59)', borderRadius: '40px'};
    const arrival = {...framed, transform: `translateX(${direction * 86}%) scale(.59)`};
    const departure = {...framed, transform: `translateX(${-direction * 86}%) scale(.59)`};
    const settle = 'cubic-bezier(.22, .75, .26, 1)';
    const travel = 'cubic-bezier(.46, .02, .24, 1)';

    outgoing.classList.add('is-leaving');
    const animations = [
      outgoing.querySelector('.home-feature-art').animate([
        {...full, offset: 0, easing: settle},
        {...framed, offset: .23},
        {...framed, offset: .29, easing: travel},
        {...departure, offset: .66},
        {...departure, offset: 1}
      ], options),
      incoming.querySelector('.home-feature-art').animate([
        {...arrival, offset: 0},
        {...arrival, offset: .37, easing: travel},
        {...framed, offset: .72},
        {...framed, offset: .77, easing: settle},
        {...full, offset: 1}
      ], options),
      outgoing.querySelector('.home-feature-deck').animate([
        {opacity: 1, offset: 0}, {opacity: 1, offset: .30},
        {opacity: 0, offset: .47}, {opacity: 0, offset: 1}
      ], options),
      incoming.querySelector('.home-feature-deck').animate([
        {opacity: 0, visibility: 'hidden', offset: 0},
        {opacity: 0, visibility: 'hidden', offset: .51},
        {opacity: 1, visibility: 'visible', offset: .69},
        {opacity: 1, visibility: 'visible', offset: 1}
      ], options)
    ];
    const current = {outgoing, animations};
    transition = current;
    Promise.all(animations.map(animation => animation.finished)).then(() => {
      if (transition === current) finishTransition();
    }, () => {});
  }

  function choose(index, direction = Math.sign(index - active)) {
    if (index === active) return;
    finishTransition();
    const outgoing = panels[active];
    active = index;
    buttons.forEach((button, position) => {
      const selected = position === index;
      button.setAttribute('aria-pressed', String(selected));
      panels[position].hidden = !selected;
      panels[position].inert = !selected;
    });
    if (!motion.matches && stage.animate) moveCovers(outgoing, panels[index], direction);
  }

  function schedule() {
    clearTimeout(timer);
    const running = playing && visible && !document.hidden;
    features.classList.toggle('home-features-rotating', running);
    if (!running) return;
    timer = setTimeout(() => {
      choose((active + 1) % buttons.length, 1);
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
    if (event.matches) {
      finishTransition();
      setPlaying(false);
    }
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
