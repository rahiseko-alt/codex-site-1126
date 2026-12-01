const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.navigation');

function setMenu(open) {
  navigation.classList.toggle('is-open', open);
  menuButton.setAttribute('aria-expanded', String(open));
}
menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') === 'false'));
navigation.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuButton.focus();
  }
});

const filters = [...document.querySelectorAll('[data-filter]')];
const treatmentOptions = [...document.querySelectorAll('[data-service]')];
const treatmentDetails = [...document.querySelectorAll('.treatment[data-category]')];
const mediaTrack = document.querySelector('.treatment-media-track');
const filterStatus = document.querySelector('#filter-status');
const treatmentStatus = document.querySelector('#treatment-status');

function selectTreatment(option) {
  const category = option.dataset.service;
  for (const candidate of treatmentOptions) {
    candidate.setAttribute('aria-pressed', String(candidate === option));
  }
  for (const detail of treatmentDetails) detail.hidden = detail.dataset.category !== category;
  treatmentStatus.textContent = `${option.textContent}の詳細を表示`;
  for (const [index, slide] of [...mediaTrack.children].entries()) {
    const active = slide.dataset.media === category;
    slide.inert = !active;
    slide.setAttribute('aria-hidden', String(!active));
    if (active) mediaTrack.style.setProperty('--media-offset', `${-100 * index}%`);
    else slide.querySelector('video')?.pause();
  }
}

for (const button of filters) {
  button.addEventListener('click', () => {
    const category = button.dataset.filter;
    for (const filter of filters) filter.setAttribute('aria-pressed', String(filter === button));
    const matches = treatmentOptions.filter(option => category === 'all' || option.dataset.service === category);
    for (const option of treatmentOptions) option.parentElement.hidden = !matches.includes(option);
    filterStatus.textContent = `${matches.length}件の施術候補`;
    selectTreatment(matches.find(option => option.getAttribute('aria-pressed') === 'true') ?? matches[0]);
  });
}
for (const option of treatmentOptions) {
  option.addEventListener('click', () => selectTreatment(option));
}

const locationMarquee = document.querySelector('[data-marquee]');
if (locationMarquee) {
  const track = locationMarquee.querySelector('.marquee-track');
  const initialSet = track.firstElementChild;
  const control = locationMarquee.querySelector('.marquee-toggle');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  track.append(initialSet.cloneNode(true));

  function refreshMarquee() {
    // The approved reference travels 300 CSS pixels per five seconds.
    track.style.setProperty('--marquee-duration', `${initialSet.getBoundingClientRect().width / 60}s`);
    locationMarquee.toggleAttribute('data-animated', !motion.matches);
    control.hidden = motion.matches;
  }
  new ResizeObserver(refreshMarquee).observe(initialSet);
  motion.addEventListener('change', refreshMarquee);
  control.addEventListener('click', () => {
    const paused = locationMarquee.toggleAttribute('data-paused');
    control.textContent = paused ? '再開' : '停止';
  });
  refreshMarquee();
}

const dialog = document.querySelector('#booking');
const form = document.querySelector('#booking-form');
const output = form.querySelector('output');
const timeZone = 'Asia/Tokyo';
form.elements.date.min = new Intl.DateTimeFormat('sv-SE', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
for (const link of document.querySelectorAll('[data-book]')) {
  link.addEventListener('click', event => {
    event.preventDefault();
    output.textContent = '';
    if (link.dataset.book) form.elements.treatment.value = link.dataset.book;
    dialog.showModal();
  });
}

document.querySelector('#close-booking').addEventListener('click', () => dialog.close());
form.addEventListener('input', () => { output.textContent = ''; });
form.addEventListener('submit', event => {
  event.preventDefault();
  const { date, time, treatment } = form.elements;
  const day = new Intl.DateTimeFormat('ja-JP', { timeZone, dateStyle: 'long' }).format(new Date(`${date.value}T00:00:00+09:00`));
  output.textContent = `${treatment.selectedOptions[0].textContent} ／ ${day} ${time.value}（日本時間）`;
});

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.body.classList.add('motion-ready');
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        reveal.unobserve(entry.target);
      }
    }
  }, { threshold: 0.08 });
  for (const element of document.querySelectorAll('[data-reveal]')) reveal.observe(element);
}

const plans = document.querySelector('.plans-rail');
if (plans) {
  const planButtons = [...document.querySelectorAll('[data-plan-step]')];
  function updatePlanControls() {
    const limit = plans.scrollWidth - plans.clientWidth;
    planButtons[0].disabled = plans.scrollLeft <= 1;
    planButtons[1].disabled = plans.scrollLeft >= limit - 1;
  }
  for (const button of planButtons) {
    button.addEventListener('click', () => {
      const step = Number(button.dataset.planStep);
      const [first, second] = plans.children;
      plans.scrollBy({
        left: step * (second.offsetLeft - first.offsetLeft),
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      });
    });
  }
  plans.addEventListener('scroll', updatePlanControls, { passive: true });
  new ResizeObserver(updatePlanControls).observe(plans);
  updatePlanControls();
}
