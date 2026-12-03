const toggles = [...document.querySelectorAll('[data-panel]')];
const drawer = document.querySelector('#mobile-drawer');
const shop = document.querySelector('.shop-menu');
const shopTrigger = document.querySelector('#desktop-shop-trigger');
let activePanel;

function setLevel(level) {
  for (const panel of drawer.querySelectorAll('[data-mobile-level]')) {
    panel.hidden = panel.dataset.mobileLevel !== level;
  }
}

function closePanel(restoreFocus = false) {
  if (!activePanel) return;
  activePanel.panel.hidden = true;
  activePanel.button.setAttribute('aria-expanded', 'false');
  if (restoreFocus) activePanel.button.focus();
  activePanel = undefined;
}

for (const button of toggles) {
  button.addEventListener('click', () => {
    const panel = document.getElementById(button.dataset.panel);
    if (activePanel?.panel === panel) {
      closePanel(true);
      return;
    }
    closePanel();
    if (panel === drawer) setLevel('top');
    activePanel = { button, panel };
    panel.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    panel.querySelector('input, [data-close]')?.focus();
  });
}
for (const close of document.querySelectorAll('[data-close]')) close.addEventListener('click', () => closePanel(true));
for (const button of drawer.querySelectorAll('[data-level-target]')) {
  button.addEventListener('click', () => {
    setLevel(button.dataset.levelTarget);
    drawer.querySelector('[data-mobile-level]:not([hidden]) button, [data-mobile-level]:not([hidden]) a')?.focus();
  });
}

function setShop(open) {
  shop.classList.toggle('is-open', open);
  shopTrigger.setAttribute('aria-expanded', String(open));
}
shop.addEventListener('pointerenter', () => setShop(true));
shop.addEventListener('pointerleave', () => setShop(false));
shopTrigger.addEventListener('click', () => setShop(!shop.classList.contains('is-open')));
shop.addEventListener('focusout', event => {
  if (!shop.contains(event.relatedTarget)) setShop(false);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (activePanel) closePanel(true);
  else if (shop.classList.contains('is-open')) {
    setShop(false);
    shopTrigger.focus();
  }
});

for (const rail of document.querySelectorAll('[data-rail]')) {
  let pointer;
  let suppressClick = false;
  let animation;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const distance = () => rail.children[1].offsetLeft - rail.children[0].offsetLeft;
  function advance(direction) {
    const step = distance();
    if (step <= 0) return;
    const start = rail.scrollLeft;
    const target = Math.min(rail.scrollWidth - rail.clientWidth, Math.max(0, start + direction * step));
    if (reduced.matches) { rail.scrollLeft = target; return; }
    cancelAnimationFrame(animation);
    const started = performance.now();
    rail.style.scrollSnapType = 'none';
    function frame(now) {
      const progress = Math.min((now - started) / 500, 1);
      rail.scrollLeft = start + (target - start) * (1 - (1 - progress) ** 3);
      if (progress < 1) animation = requestAnimationFrame(frame);
      else rail.style.scrollSnapType = '';
    }
    animation = requestAnimationFrame(frame);
  }
  rail.addEventListener('dragstart', event => event.preventDefault());
  rail.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' && event.button === 0 && rail.scrollWidth > rail.clientWidth) pointer = event.clientX;
  });
  rail.addEventListener('pointerup', event => {
    if (pointer === undefined) return;
    const change = event.clientX - pointer;
    pointer = undefined;
    if (Math.abs(change) < 24) return;
    suppressClick = true;
    advance(change < 0 ? 1 : -1);
    setTimeout(() => { suppressClick = false; }, 0);
  });
  rail.addEventListener('pointerleave', () => { pointer = undefined; });
  rail.addEventListener('click', event => {
    if (suppressClick) event.preventDefault();
  }, true);
  rail.addEventListener('keydown', event => {
    if (event.target !== rail || !['ArrowLeft','ArrowRight'].includes(event.key) || rail.scrollWidth <= rail.clientWidth) return;
    event.preventDefault();
    advance(event.key === 'ArrowRight' ? 1 : -1);
  });
}
