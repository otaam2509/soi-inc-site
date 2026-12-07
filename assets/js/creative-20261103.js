(() => {
  const motionButton = document.querySelector('.creative-motion');
  motionButton?.addEventListener('click', () => {
    const paused = document.documentElement.classList.toggle('motion-paused');
    motionButton.setAttribute('aria-pressed', String(paused));
    motionButton.textContent = paused ? '動きを再開する' : '動きを止める';
  });

  const menuButton = document.querySelector('.soi-menu-toggle');
  const menu = document.querySelector('#soi-mobile-menu');
  if (!menuButton || !menu) return;
  function setMenu(open, restoreFocus = false) {
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
    menu.hidden = !open;
    if (restoreFocus) menuButton.focus();
  }
  menuButton.addEventListener('click', () => setMenu(menu.hidden));
  menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));

  const navigation = menu.closest('nav');
  let openSection;
  let openedByHover = false;
  let hoverTimer;

  function showSection(section, byHover = false) {
    clearTimeout(hoverTimer);
    if (openSection !== section) {
      if (openSection) {
        openSection.button.setAttribute('aria-expanded', 'false');
        openSection.panel.hidden = true;
      }
      if (section) {
        section.button.setAttribute('aria-expanded', 'true');
        section.panel.hidden = false;
      }
      openSection = section;
    }
    openedByHover = byHover;
  }

  for (const button of navigation.querySelectorAll('.soi-menu-trigger')) {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    if (!panel) continue;
    const section = {button, panel};
    button.previousElementSibling.hidden = true;
    button.hidden = false;
    button.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse' || openSection === section || openSection?.panel.contains(document.activeElement)) return;
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => showSection(section, true), 160);
    });
    button.addEventListener('pointerleave', () => clearTimeout(hoverTimer));
    button.addEventListener('click', event => {
      if (openSection === section && !openedByHover) {
        showSection(undefined);
        return;
      }
      showSection(section);
      if (event.detail === 0) panel.querySelector('a').focus();
    });
    button.addEventListener('keydown', event => {
      if (event.key !== 'ArrowDown') return;
      event.preventDefault();
      showSection(section);
      panel.querySelector('a').focus();
    });
    panel.addEventListener('click', event => {
      if (event.target.closest('a')) {
        showSection(undefined);
        button.focus();
      }
    });
  }

  navigation.addEventListener('pointerleave', () => {
    clearTimeout(hoverTimer);
    if (openedByHover && !openSection?.panel.contains(document.activeElement)) showSection(undefined);
  });
  navigation.addEventListener('focusout', event => {
    if (event.relatedTarget && !navigation.contains(event.relatedTarget)) showSection(undefined);
  });
  document.addEventListener('pointerdown', event => {
    if (navigation.contains(event.target)) return;
    if (!menu.hidden) setMenu(false);
    showSection(undefined);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (!menu.hidden) setMenu(false, true);
    if (!openSection) return;
    const {button} = openSection;
    showSection(undefined);
    button.focus();
  });
  window.matchMedia('(min-width:901px)').addEventListener('change', event => {
    if (event.matches) setMenu(false);
    else showSection(undefined);
  });
})();
