const params = new URLSearchParams(location.search);
const select = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const menu = select('#site-menu');
const trigger = select('.menu-open');
trigger.addEventListener('click', () => {
  menu.showModal();
  trigger.setAttribute('aria-expanded', 'true');
});
select('.menu-close').addEventListener('click', () => menu.close());
menu.addEventListener('click', event => {
  if (event.target === menu && event.clientX < menu.getBoundingClientRect().left) menu.close();
});
menu.addEventListener('close', () => trigger.setAttribute('aria-expanded', 'false'));
all('a', menu).forEach(link => link.addEventListener('click', () => menu.close()));

function readProgress() {
  const distance = document.documentElement.scrollHeight - innerHeight;
  document.documentElement.style.setProperty('--read', distance > 0 ? scrollY / distance : 0);
}
window.addEventListener('scroll', readProgress, { passive: true });
window.addEventListener('resize', readProgress);
window.addEventListener('load', readProgress);
all('[data-switcher]').forEach(group => {
  const tabs = all('[role=tab]', group);
  let current = 0;
  function show(index, focus = false) {
    current = (index + tabs.length) % tabs.length;
    tabs.forEach((tab, i) => {
      const active = i === current;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
    });
    if (focus) tabs[current].focus();
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => show(i));
    tab.addEventListener('keydown', event => {
      const offsets = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: tabs.length - 1 };
      if (!(event.key in offsets)) return;
      event.preventDefault();
      show(offsets[event.key], true);
    });
  });
  all('[data-step]', group).forEach(button => button.addEventListener('click', () => show(current + Number(button.dataset.step))));
  if (group.hasAttribute('data-contact')) {
    const wanted = tabs.findIndex(tab => tab.dataset.tab === params.get('tab'));
    if (wanted >= 0) show(wanted);
    if (params.has('unit')) select('[data-unit-context]').textContent = 'Property selected: ' + params.get('unit');
  }
});

const catalog = select('[data-catalog]');
if (catalog) {
  const filters = all('[data-filter]', catalog);
  const cards = all('[data-card]', catalog);
  const min = select('#size-min');
  const max = select('#size-max');
  const more = select('[data-more]');
  const toggle = select('.filter-toggle');
  const panel = select('.filters');
  const chosen = new Map();
  let count = 12;
  const initialNames = { rooms:'rooms', type:'type', wing:'wing' };
  for (const [key, query] of Object.entries(initialNames)) {
    if (filters.some(button => button.dataset.filter === key && button.dataset.value === params.get(query))) {
      chosen.set(key, params.get(query));
    }
  }
  function render() {
    const matches = cards.filter(card => {
      const d = card.dataset;
      const inRange = (!min.value || Number(d.size) >= Number(min.value)) && (!max.value || Number(d.size) <= Number(max.value));
      return inRange && [...chosen].every(([key,value]) => key === 'features' ? d[value] === 'true' : d[key] === value);
    });
    const shown = new Set(matches.slice(0, count));
    cards.forEach(card => { card.hidden = !shown.has(card); });
    filters.forEach(button => button.setAttribute('aria-pressed', String(chosen.get(button.dataset.filter) === button.dataset.value)));
    select('.catalog-status').textContent = matches.length + ' results · Showing ' + shown.size;
    more.hidden = matches.length <= count;
  }
  filters.forEach(button => button.addEventListener('click', () => {
    const { filter, value } = button.dataset;
    if (chosen.get(filter) === value) chosen.delete(filter);
    else chosen.set(filter,value);
    count = 12;
    render();
  }));
  [min,max].forEach(input => input.addEventListener('input', () => { count = 12; render(); }));
  more.addEventListener('click', () => { count += 12; render(); });
  select('[data-reset]').addEventListener('click', () => { chosen.clear(); min.value = ''; max.value = ''; count = 12; render(); });
  function togglePanel(open) {
    panel.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  }
  toggle.addEventListener('click', () => togglePanel(!panel.classList.contains('open')));
  select('[data-close-filters]').addEventListener('click', () => { togglePanel(false); toggle.focus(); });
  render();
}

all('[data-demo-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  select('output', form).textContent = 'Form validated for this demonstration. No information was sent.';
}));
all('[data-share]').forEach(button => button.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(location.href);
    select('.share-result').textContent = 'Link copied.';
  } catch {
    select('.share-result').textContent = location.href;
  }
}));

const canvas = select('#model');
if (canvas) {
  const propertySelect = select('#model-properties');
  const result = select('#model-result');
  const detail = select('#model-detail');
  const hour = select('#daylight');
  const wing = select('#model-wing');
  const rooms = select('#model-rooms');
  let angle = .55;
  let modelType = params.get('type') === 'retail-spaces' ? 'retail-spaces' : 'residences';
  let records = [];
  function draw() {
    const ctx = canvas.getContext('2d');
    const sky = ctx.createLinearGradient(0,0,0,540);
    const day = Number(hour.value) < 18;
    sky.addColorStop(0, day ? '#b9d2cd' : '#182d3a');
    sky.addColorStop(.85, day ? '#e3e5cb' : '#a46b60');
    ctx.fillStyle = sky;
    ctx.fillRect(0,0,960,540);
    ctx.fillStyle = day ? '#819982' : '#293d3a';
    ctx.fillRect(0,400,960,140);
    const blocks=[[-118,152,227],[3,122,165],[115,126,205]];
    blocks.forEach(([x,w,h],i) => {
      const dx = Math.cos(angle+i*.12)*55;
      const left = 430+x+Math.sin(angle)*x*.6;
      const base = 422 + Math.sin(angle+i)*17;
      const top = base-h;
      ctx.fillStyle = ['#ede3ca','#b7c6ac','#d0dbc4'][i];
      ctx.fillRect(left,top,w,h);
      ctx.fillStyle = ['#637d70','#6d806d','#6b8a78'][i];
      ctx.beginPath(); ctx.moveTo(left+w,top); ctx.lineTo(left+w+dx,top-28); ctx.lineTo(left+w+dx,base-28); ctx.lineTo(left+w,base); ctx.fill();
      ctx.fillStyle = ['#e5dfbc','#d2d9bf','#f2ead6'][i];
      ctx.beginPath(); ctx.moveTo(left,top); ctx.lineTo(left+dx,top-28); ctx.lineTo(left+w+dx,top-28); ctx.lineTo(left+w,top); ctx.fill();
      ctx.fillStyle = day ? '#547b76' : '#f8cb90';
      for(let row=top+17;row<base-10;row+=22) for(let col=left+12;col<left+w-12;col+=19) ctx.fillRect(col,row,11,8);
    });
    select('#clock').textContent = String(hour.value).padStart(2,'0') + ':00';
  }
  function updateDetail() {
    const record = records.find(item => item.slug === propertySelect.value);
    result.textContent = record ? record.name + ' · ' + record.size + ' m²' : 'No properties match your filters.';
    detail.hidden = !record;
    if (record) detail.href = '/en/' + modelType + '/' + record.slug + '/';
  }
  function showProperties(data, initial) {
    select('#model-rooms-label').hidden = modelType !== 'residences';
    all('[data-model-type]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.modelType === modelType)));
    records = data[modelType].filter(item => (!wing.value || (item.letter ?? item.name[0]) === wing.value) &&
      (modelType !== 'residences' || !rooms.value || String(item.rooms) === rooms.value));
    propertySelect.replaceChildren(...records.map(item => new Option(item.name, item.slug)));
    if (initial && records.some(item => item.slug === initial)) propertySelect.value = initial;
    updateDetail();
  }
  all('[data-rotate]').forEach(button => button.addEventListener('click', () => { angle += Number(button.dataset.rotate)*.35; draw(); }));
  select('#reset-view').addEventListener('click', () => { angle = .55; hour.value = 10; draw(); });
  hour.addEventListener('input', draw);
  let last;
  canvas.addEventListener('pointerdown', event => { last=event.clientX; canvas.setPointerCapture(event.pointerId); });
  canvas.addEventListener('pointermove', event => { if (last == null) return; angle += (event.clientX-last)*.012; last=event.clientX; draw(); });
  ['pointerup','pointercancel'].forEach(name => canvas.addEventListener(name, () => { last=undefined; }));
  propertySelect.addEventListener('change', updateDetail);
  draw();
  fetch('/assets/catalog.json').then(response => {
    if (!response.ok) throw new Error('Catalogue unavailable');
    return response.json();
  }).then(data => {
    showProperties(data, params.get('unit'));
    [wing,rooms].forEach(control => control.addEventListener('change', () => showProperties(data)));
    all('[data-model-type]').forEach(button => button.addEventListener('click', () => {
      modelType = button.dataset.modelType; wing.value=''; rooms.value=''; showProperties(data);
    }));
  }).catch(() => { result.textContent = 'Could not load the catalogue.'; });
}

const panorama = select('[data-panorama]');
if (panorama) {
  const track = select('.panorama-track', panorama);
  const sticky = select('.panorama-sticky', panorama);
  const enabled = matchMedia('(min-width:761px) and (prefers-reduced-motion:no-preference)');
  let pending = false;
  function moveTrack() {
    pending = false;
    if (!enabled.matches) return;
    const distance = panorama.offsetHeight - sticky.offsetHeight;
    const start = sticky.getBoundingClientRect().top - panorama.getBoundingClientRect().top;
    const progression = distance > 0 ? Math.min(1, Math.max(0, start / distance)) : 0;
    track.scrollLeft = (track.scrollWidth - track.clientWidth) * progression;
  }
  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(moveTrack);
  }
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule);
  schedule();
}
