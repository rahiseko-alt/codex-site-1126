const properties = JSON.parse(document.querySelector('#properties').textContent);
const storageKey = 'jp-real-estate-saved-' + document.title;
const filterButtons = [...document.querySelectorAll('[data-filter]')];
const results = document.querySelector('#results');
const cards = document.querySelector('#cards');
const savedButton = document.querySelector('#saved');
const savedCount = document.querySelector('#saved-count');
const detail = document.querySelector('#detail');
const detailSave = document.querySelector('#detail-save');
const searchForm = document.querySelector('#search-form');

let activeFilter = 'all';
let search = { kind: 'all', area: 'all', minimum: 0 };
let savedOnly = false;
let openProperty = null;
let saved = new Set();
try {
  const raw = JSON.parse(localStorage.getItem(storageKey) || '[]');
  if (Array.isArray(raw)) saved = new Set(raw.filter(index => Number.isInteger(index) && properties[index]));
} catch {
  // Browsers can disable storage. Favorites still work for this session.
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function price(property) {
  const number = new Intl.NumberFormat('ja-JP').format(property.price);
  return property.kind === '賃貸' ? number + '万円 ／ 月' : number + '万円';
}

function updateSaved() {
  savedCount.textContent = saved.size;
  savedButton.setAttribute('aria-pressed', String(savedOnly));
  document.querySelectorAll('.save').forEach(button => {
    const index = Number(button.dataset.index);
    const selected = saved.has(index);
    button.textContent = selected ? '♥' : '♡';
    button.setAttribute('aria-pressed', String(selected));
    button.setAttribute('aria-label', properties[index].title + (selected ? 'の保存を解除' : 'を保存'));
  });
  if (openProperty !== null) {
    const selected = saved.has(openProperty);
    detailSave.textContent = selected ? '保存を解除' : 'この物件を保存';
    detailSave.setAttribute('aria-pressed', String(selected));
  }
}

function toggleSaved(index) {
  if (saved.has(index)) saved.delete(index);
  else saved.add(index);
  try { localStorage.setItem(storageKey, JSON.stringify([...saved])); } catch {}
  if (savedOnly) {
    render();
    savedButton.focus();
  } else updateSaved();
}

function propertyCard(property, index) {
  const article = element('article', 'card');
  const picture = element('div', 'card-picture');
  const image = element('img');
  image.src = 'assets/' + property.image;
  image.alt = property.title + 'のイメージ';
  image.loading = 'lazy';
  image.width = 900;
  image.height = 630;
  const favorite = element('button', 'save');
  favorite.type = 'button';
  favorite.dataset.index = index;
  favorite.addEventListener('click', () => toggleSaved(index));
  picture.append(image, favorite);
  const copy = element('div', 'card-copy');
  const more = element('button', 'detail-trigger', '物件の詳細');
  more.type = 'button';
  more.setAttribute('aria-label', property.title + 'の詳細');
  more.addEventListener('click', () => showDetail(index));
  copy.append(
    element('p', 'label', [property.kind, property.area, property.label].join(' ／ ')),
    element('h3', '', property.title),
    element('p', 'price', price(property)),
    element('p', '', property.layout + ' ／ ' + property.size + '㎡'),
    more,
  );
  article.append(picture, copy);
  return article;
}

function render() {
  cards.replaceChildren();
  properties.forEach((property, index) => {
    if (savedOnly) {
      if (!saved.has(index)) return;
    } else {
      const terms = [property.area, property.kind, property.label];
      if (activeFilter !== 'all' && !terms.includes(activeFilter)) return;
      if (search.kind !== 'all' && search.kind !== property.kind) return;
      if (search.area !== 'all' && search.area !== property.area) return;
      if (property.size < search.minimum) return;
    }
    cards.append(propertyCard(property, index));
  });
  results.textContent = cards.children.length ? cards.children.length + '件の物件' :
    savedOnly ? '保存した物件はまだありません。' : 'この条件に合う物件はありません。';
  updateSaved();
}

function selectFilter(value) {
  activeFilter = value;
  filterButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === value)));
}

function showDetail(index) {
  const property = properties[index];
  openProperty = index;
  const image = document.querySelector('#detail-image');
  image.src = 'assets/' + property.image;
  image.alt = property.title + 'のイメージ';
  document.querySelector('#detail-title').textContent = property.title;
  document.querySelector('#detail-area').textContent = property.area + ' ／ ' + property.label;
  document.querySelector('#detail-meta').textContent = price(property) + ' ／ ' + property.layout + ' ／ ' + property.size + '㎡';
  document.querySelector('#detail-description').textContent = property.desc;
  updateSaved();
  detail.showModal();
}

filterButtons.forEach(button => button.addEventListener('click', () => {
  selectFilter(button.dataset.filter);
  savedOnly = false;
  search = { kind: 'all', area: 'all', minimum: 0 };
  searchForm?.reset();
  render();
}));
searchForm?.addEventListener('submit', event => {
  event.preventDefault();
  const criteria = new FormData(searchForm);
  search = { kind: criteria.get('kind'), area: criteria.get('area'), minimum: Number(criteria.get('minimum')) };
  selectFilter(search.kind);
  savedOnly = false;
  render();
  document.querySelector('#listings').scrollIntoView();
});
savedButton.addEventListener('click', () => {
  savedOnly = !savedOnly;
  render();
});
detailSave.addEventListener('click', () => toggleSaved(openProperty));
detail.addEventListener('close', () => { openProperty = null; });
document.querySelectorAll('[data-detail]').forEach(button =>
  button.addEventListener('click', () => showDetail(Number(button.dataset.detail))));
render();
