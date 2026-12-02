const catalog = document.querySelector('[data-catalog]');
const track = catalog.querySelector('.catalog-track');
const slides = [...catalog.querySelectorAll('[data-media]')];
const filters = [...catalog.querySelectorAll('[data-catalog-filter]')];
const options = [...catalog.querySelectorAll('[data-item]')];
const details = [...catalog.querySelectorAll('[data-detail]')];
const extras = [...catalog.querySelectorAll('[data-extras]')];
const extraPanel = catalog.querySelector('.catalog-extras');
const extraImage = catalog.querySelector('[data-extras-image]');
const status = catalog.querySelector('#catalog-status');
const dedicated = catalog.dataset.dedicated === 'true';

function showDetail(option) {
  for (const button of options) button.setAttribute('aria-pressed', String(button === option));
  for (const detail of details) detail.hidden = detail.dataset.detail !== option.dataset.item;
  status.textContent = `${option.textContent}の詳細を表示`;
}

function showCategory(category) {
  const index = slides.findIndex(slide => slide.dataset.media === category);
  if (index < 0) return;
  track.style.setProperty('--catalog-slide', index);
  for (const slide of slides) slide.setAttribute('aria-hidden', String(slide.dataset.media !== category));
  for (const filter of filters) {
    if (filter.dataset.catalogFilter === category) filter.setAttribute('aria-current', 'true');
    else filter.removeAttribute('aria-current');
  }
  for (const option of options) option.closest('li').hidden = option.closest('li').dataset.group !== category;
  showDetail(options.find(option => !option.closest('li').hidden));
  for (const panel of extras) panel.hidden = panel.dataset.extras !== category;
  extraPanel.hidden = !extras.some(panel => !panel.hidden);
  extraImage.src = slides[index].querySelector('img').getAttribute('src');
}

function categoryFromUrl() {
  const requested = new URLSearchParams(location.search).get('category');
  return !dedicated && slides.some(slide => slide.dataset.media === requested) ? requested : catalog.dataset.initialCategory;
}

for (const option of options) option.addEventListener('click', () => showDetail(option));
if (!dedicated) {
  for (const filter of filters) {
    filter.addEventListener('click', event => {
      if (event.metaKey || event.shiftKey || event.ctrlKey || event.altKey) return;
      event.preventDefault();
      history.pushState(null, '', filter.href);
      showCategory(filter.dataset.catalogFilter);
    });
  }
  addEventListener('popstate', () => showCategory(categoryFromUrl()));
}
showCategory(categoryFromUrl());
