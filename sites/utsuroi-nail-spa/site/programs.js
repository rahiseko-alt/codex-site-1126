const gallery = document.querySelector('[data-section="lookbook-gallery"]');
if (gallery) {
  const all = gallery.querySelector('[data-lookbook-all]');
  const levels = [...gallery.querySelectorAll('[data-lookbook-level]')];
  const designs = [...gallery.querySelectorAll('[data-lookbook-item]')];
  function show(level) {
    all.setAttribute('aria-pressed', String(!level));
    for (const link of levels) {
      if (link.dataset.lookbookLevel === level) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
    for (const design of designs) design.hidden = Boolean(level && design.dataset.lookbookItem !== level);
  }
  all.addEventListener('click', () => show(''));
  for (const link of levels) link.addEventListener('click', () => show(link.dataset.lookbookLevel));
  window.addEventListener('pageshow', () => show(''));
}
