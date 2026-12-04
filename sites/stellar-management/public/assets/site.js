const all = (query, root = document) => [...root.querySelectorAll(query)];
const params = new URLSearchParams(location.search);

for (const [selector, id] of [['[data-open-menu]','site-menu'],['[data-open-search]','rental-dialog']]) {
  const dialog = document.getElementById(id);
  const triggers = all(selector);
  triggers.forEach(trigger => trigger.addEventListener('click', () => {
    dialog.showModal();
    if (trigger.hasAttribute('aria-expanded')) trigger.setAttribute('aria-expanded','true');
  }));
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => triggers.forEach(trigger => {
    if (trigger.hasAttribute('aria-expanded')) trigger.setAttribute('aria-expanded','false');
  }));
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
}

all('.rail').forEach(section => {
  const track = section.querySelector('.rail-track');
  const buttons = all('[data-rail-step]',section);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  function sync() {
    buttons[0].disabled = track.scrollLeft < 2;
    buttons[1].disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
  }
  buttons.forEach(button => button.addEventListener('click', () => {
    const card = track.firstElementChild;
    const distance = card.getBoundingClientRect().width + (parseFloat(getComputedStyle(track).columnGap)||0);
    track.scrollBy({ left: distance*Number(button.dataset.railStep), behavior: reduce.matches?'instant':'smooth' });
  }));
  track.addEventListener('scroll',sync,{passive:true});
  new ResizeObserver(sync).observe(track);
  let start, dragged=false;
  track.addEventListener('pointerdown', event => {
    if(event.pointerType !== 'mouse' || event.button !== 0) return;
    start={ x:event.clientX, scroll:track.scrollLeft };
    dragged=false;
  });
  track.addEventListener('pointermove',event=>{
    if(!start) return;
    const shift=event.clientX-start.x;
    if(Math.abs(shift)<6 && !dragged) return;
    dragged=true;
    event.preventDefault();
    track.classList.add('dragging');
    track.scrollLeft=start.scroll-shift;
  });
  const finish=()=>{start=null;track.classList.remove('dragging');};
  window.addEventListener('pointerup',finish);
  window.addEventListener('pointercancel',finish);
  track.addEventListener('dragstart',event=>event.preventDefault());
  track.addEventListener('click',event=>{
    if(dragged){event.preventDefault();dragged=false;}
  },true);
  sync();
});

all('[data-filter-form]').forEach(form => {
  all('select',form).forEach(control => {
    const current = params.get(control.name);
    if(current !== null && all('option',control).some(option=>option.value===current)) control.value=current;
  });
});

const data = document.getElementById('rental-data');
if(data){
  const area = params.get('area');
  const beds = params.get('bedrooms');
  const max = Number(params.get('max'));
  const matching = JSON.parse(data.textContent).flatMap(building => {
    if(area && area!==building.area && area!==building.borough) return [];
    return building.units.filter(([bedrooms,rent])=>(!beds || Number(beds)===bedrooms)&&(!max || rent<=max))
      .map(([bedrooms,rent])=>({building,bedrooms,rent}));
  });
  const destination=document.getElementById('rental-results');
  document.getElementById('results').textContent=matching.length?matching.length+' sample rentals':'No sample rentals match these conditions.';
  for(const {building,bedrooms,rent} of matching){
    const article=document.createElement('article');
    article.className='property';
    const link=document.createElement('a');
    link.href=building.href;
    const image=document.createElement('img');
    image.src='/assets/portfolio-'+building.image+'.webp';
    image.alt='Illustrative New York apartment exterior';
    image.loading='lazy';
    const copy=document.createElement('div');
    const heading=document.createElement('h3');
    heading.textContent=building.name;
    const meta=document.createElement('p');
    meta.textContent=(bedrooms ? bedrooms+' bedroom'+(bedrooms>1?'s':''):'Studio')+' · $'+rent.toLocaleString('en-US')+' / month · '+building.area;
    copy.append(heading,meta);
    link.append(image,copy);
    article.append(link);
    destination.append(article);
  }
}
all('[data-inquiry]').forEach(form=>form.addEventListener('submit',event=>{
  event.preventDefault();
  form.querySelector('output').textContent='Sample inquiry validated. No information was sent.';
}));
