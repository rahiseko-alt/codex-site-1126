import { mountArchitecture } from './architecture.mjs';

const enquiry = '<a class="line-link" href="/en/contact">Request information <span aria-hidden="true">↗</span></a>';
const explore3d = '<a class="line-link" href="/en/3d">Explore in 3D <span aria-hidden="true">↗</span></a>';
const illustration = (scene, label, classes = '') => `<figure class="scene ${classes}" data-architecture="${scene}" aria-label="${label}"></figure>`;
const places = [
  ['Railway station','Transport','Tošin Bunar station connects New Belgrade with the BG Voz rail network.'],
  ['Savremena Elementary School','Education','A private elementary school in New Belgrade.'],
  ['West 65','Neighbourhood','Homes, businesses and shopping in Block 65.'],
  ['Airport City','Business district','A district of office buildings and workplace services.'],
  ['Hangar Food Market','Food and drink','A food hall at Airport City Belgrade.'],
  ['Nikola Tesla Airport','Airport','Belgrade’s principal international airport.'],
];
const travelTimes=['1 / 3 min','1 / 2 min','1 / 3 min','2 / 4 min','2 / 4 min','9 min'];
const residences = [
  ['Studio','80 units','studio'],
  ['One bedroom','22 units','one'],
  ['Two bedrooms','78 units','two'],
  ['Three bedrooms','16 units','three'],
  ['Four bedrooms','12 units','four'],
];
const commercial = [
  ['Wing A','11 units · Flexible premises with natural light.','office'],
  ['Wing B','11 units · Premises for offices, showrooms or shared work.','lobby'],
  ['Wing V','9 units · Dedicated business wing with a glazed entrance.','facade'],
  ['Retail','18 units · Street-level storefronts across Wings A and B.','restaurant'],
];
const amenities = [
  ['Rooftop','An open-air terrace at the height of the neighbourhood.','rooftop'],
  ['Private fitness','Space for residents to exercise close to home.','fitness'],
  ['Garage','Parking below the development.','garage'],
  ['Restaurant','A place to eat within the project.','restaurant'],
];
const tabGroup = (types, name, label) => `<div class="option-layout" data-option-group="${name}">
  <div class="option-copy">
    <details class="compact-options"><summary><span>${label}</span><strong>${types[0][0]}</strong></summary><div>
      ${types.map(([text], i) => `<button type="button" data-compact-index="${i}">${text}</button>`).join('')}
    </div></details>
    <div class="option-tabs" role="tablist" aria-label="${label}" aria-orientation="vertical">
      ${types.map(([label], i) => `<button id="${name}-tab-${i}" aria-controls="${name}-panel" role="tab" aria-selected="${!i}" tabindex="${i ? -1 : 0}" type="button" data-index="${i}">${label}</button>`).join('')}
    </div>
    ${name === 'residence' ? '<a href="/en/residences" class="line-link">View all residences ↗</a>' : ''}
    <div class="option-info" role="tabpanel" id="${name}-panel" aria-labelledby="${name}-tab-0"><p class="option-label">${types[0][0]}</p><p class="option-description">${types[0][1]}</p></div>
    ${name === 'residence' ? enquiry : ''}
    ${name === 'commercial' ? '<a class="line-link" href="/en/business">Find out more ↗</a>' : ''}
  </div>
  <div class="option-media">
    ${illustration(types[0][2], types[0][0])}
    ${name === 'residence' ? '<button type="button" class="gallery-step back" aria-label="Previous image" data-gallery-step="-1">←</button><button type="button" class="gallery-step next" aria-label="Next image" data-gallery-step="1">→</button><output class="gallery-count" aria-live="polite">1 / 3</output>' : ''}
  </div>
</div>`;
const titleStage = (id, label, scene, extra = '') => `<section class="title-stage ${id.toLowerCase()}" id="${id}">${illustration(scene, label, 'background-scene')}
  <div class="title-copy"><h2>${label}</h2>${extra}</div>
</section>`;
const map = `<div class="map-diagram" aria-label="Illustrated neighbourhood diagram">
  <div class="water"></div>
  ${places.map(([name], i) => `<button class="map-point point-${i}" type="button" data-place="${i}" aria-label="${name}" aria-pressed="${i===0}">${i+1}</button>`).join('')}
  <span class="home-point">Project</span>
  <div class="map-caption" aria-live="polite"><strong>${places[0][0]}</strong><span>${places[0][1]}</span></div>
</div>`;
export function home() {
  return `<main class="home">
  <section class="hero" id="Entry" aria-label="Belgrade">
    ${illustration('hero','Original three-dimensional architectural study','background-scene')}
    <div class="hero-copy"><p>NEW BELGRADE / BLOCK STUDY</p><h1>Urban<br>Forms</h1></div>
    <a class="scroll-indicator" href="#Introduction">Scroll to explore <span aria-hidden="true">↓</span></a>
  </section>
  <a href="https://www.awwwards.com/sites/belgrade-arbor" class="fixed-explore">Project recognition ↗</a>
  <section class="long-stage intro" id="Introduction" data-journey="intro">
    <div class="pinned">
      <article class="intro-step intro-a" data-step="0">
        <div><p class="eyebrow">Belgrade / Architecture</p><h2>A facade in layers.</h2><p>The facade is conceived as a set of overlapping planes, bringing changes in daylight into the streetscape.</p>${explore3d}</div>
        ${illustration('facade','Facade study')}${illustration('detail','Facade detail','overlap')}
      </article>
      <article class="intro-step intro-b" data-step="1">
        <div><p class="eyebrow">Belgrade / Everyday life</p><h2>A piece of the city.</h2><p>Homes, workspaces and street-level activity share a single address in New Belgrade.</p>${explore3d}</div>
        ${illustration('lobby','Interior study')}${illustration('street','Street-level study','overlap')}
      </article>
      <article class="intro-step intro-c" data-step="2">
        <div><p class="eyebrow">Belgrade / Residences</p><h2>A different way to live.</h2><a class="line-link" href="/en/residences">Explore apartments ↗</a></div>
        ${illustration('interior','Residential interior study')}
      </article>
      <div class="chapter-progress" aria-hidden="true"><i></i></div>
    </div>
  </section>
  ${titleStage('Location','Location','street','<p>Near Bulevar heroja sa Košara, at the intersection of homes, transport and working life in New Belgrade.</p>')}
  <section class="around" id="Around">
    <div><p class="eyebrow">In the neighbourhood</p><ul>${places.map(([name],i)=>`<li><button type="button" data-place="${i}" aria-pressed="${i===0}">${name}</button></li>`).join('')}</ul><div class="place-details" aria-live="polite"><h3>${places[0][0]}</h3><p>${places[0][2]}</p><div class="place-pager"><button type="button" data-place-step="-1" aria-label="Previous place">←</button><button type="button" data-place-step="1" aria-label="Next place">→</button></div></div></div>
    ${map}
    <div class="place-carousel" tabindex="0" aria-label="Neighbourhood locations">
      ${places.map(([name,type,description],i)=>`<article data-place-card="${i}">
        <div class="place-art art-${i}" aria-hidden="true"><span>${String(i+1).padStart(2,'0')}</span></div>
        <div class="place-card-copy"><h3>${name}</h3><span>${type} · ${travelTimes[i]}</span><p>${description}</p></div>
      </article>`).join('')}
    </div>
  </section>
  ${titleStage('Residences','Residences','interior','<p>The project includes a range of apartments, from studios to four-bedroom homes.</p>')}
  <section id="ResidenceOptions">${tabGroup(residences,'residence','Residences')}</section>
  ${titleStage('BusinessSpaces','Office &amp; retail','office','<p>Workspaces and places to visit on the ground floor help connect the buildings to daily life in the district.</p>')}
  <section class="business-options" id="BusinessSpacesOptions">
    ${tabGroup(commercial,'commercial','Business spaces')}
  </section>
  <section id="Roots" class="long-stage roots" data-journey="roots"><div class="pinned">
    <div class="roots-copy"><p class="eyebrow">The way of living</p><h2>Put down roots.</h2><p>Space for the everyday, inside and outside the apartment.</p><a class="line-link" href="/en/residences">Explore residences ↗</a></div>
    ${illustration('street','Building by the public space','roots-image first')}
    ${illustration('rooftop','Roof garden above the block','roots-image second')}
  </div></section>
  ${titleStage('Amenities','Amenities','rooftop','<p>Shared places for exercise, food, gathering and arrival accompany the homes and businesses.</p>')}
  <section id="AmenitiesOptions">${tabGroup(amenities,'amenity','Amenities')}</section>
  <div class="overhead-wrap" data-journey="overhead">
    <div class="overhead-layer"><i class="atmosphere first"></i><i class="atmosphere second"></i><i class="atmosphere third"></i><h2>View from above</h2>${illustration('overhead','Three-dimensional overhead plan of the independent study','background-scene')}<span class="sector sector-a">A</span><span class="sector sector-b">B</span></div>
    <section id="Horizontal" aria-label="View from above"></section>
    <section id="Installment"><div class="permit"><h3>Installment plan</h3><dl>
      <div><dt>20%</dt><dd>Pre-contract</dd></div><div><dt>20%</dt><dd>Zero level</dd></div>
      <div><dt>20%</dt><dd>Structure complete</dd></div><div><dt>30%</dt><dd>80% complete</dd></div>
      <div><dt>10%</dt><dd>Technical acceptance</dd></div>
      </dl><a class="line-link" href="https://belgradearbor.rs/pdf/gradjevinska-dozvola.pdf">Building permit ↗</a></div></section>
  </div>
</main>`;
}
export function connectHome() {
  const scenes = new Map();
  const inView=new WeakSet();
  function syncScene(node) {
    const enabled=inView.has(node)&&!node.closest('[inert]')&&node.dataset.mediaHidden!=='true';
    const scene=scenes.get(node)||(enabled?showScene(node):null);
    scene?.activate(enabled);
  }
  function showScene(node, kind = node.dataset.architecture, view = 0) {
    scenes.get(node)?.dispose();
    const scene = mountArchitecture(node, kind, view);
    scenes.set(node, scene);
    return scene;
  }
  const observer = new IntersectionObserver(entries => entries.forEach(({target,isIntersecting}) => {
    if (isIntersecting) inView.add(target);
    else inView.delete(target);
    syncScene(target);
  }), {rootMargin:'15% 0px'});
  document.querySelectorAll('[data-architecture]').forEach(node => observer.observe(node));
  for (const [group, types] of [['residence', residences],['commercial',commercial],['amenity', amenities]]) {
    const node = document.querySelector(`[data-option-group="${group}"]`);
    const tabs = [...node.querySelectorAll('[role=tab]')];
    let galleryIndex=0;
    const galleryCount=node.querySelector('.gallery-count');
    node.querySelectorAll('[data-gallery-step]').forEach(button => button.addEventListener('click',() => {
      galleryIndex=(galleryIndex+Number(button.dataset.galleryStep)+3)%3;
      galleryCount.value=(galleryIndex+1)+' / 3';
      const media=node.querySelector('figure');
      showScene(media,media.dataset.architecture,galleryIndex).activate(inView.has(media));
    }));
    const choose = index => {
      const [title,desc,kind] = types[index];
      galleryIndex=0;
      if(galleryCount) galleryCount.value='1 / 3';
      tabs.forEach((tab,i) => {
        tab.setAttribute('aria-selected',String(i===index));
        tab.tabIndex = i===index ? 0 : -1;
      });
      node.querySelector('[role=tabpanel]').setAttribute('aria-labelledby',tabs[index].id);
      node.querySelector('.option-label').textContent=title;
      node.querySelector('.option-description').textContent=desc;
      node.querySelector('.compact-options strong').textContent=title;
      const media=node.querySelector('figure');
      media.dataset.architecture=kind;
      media.setAttribute('aria-label',title);
      showScene(media,kind).activate(inView.has(media));
    };
    tabs.forEach((tab,i) => tab.addEventListener('click',() => choose(i)));
    node.querySelectorAll('[data-compact-index]').forEach(button => button.addEventListener('click',() => {
      choose(Number(button.dataset.compactIndex));
      const compact=button.closest('details');
      compact.open=false;
      compact.querySelector('summary').focus({preventScroll:true});
    }));
    node.querySelector('[role=tablist]').addEventListener('keydown',event => {
      const index=tabs.indexOf(event.target);
      const destinations={ArrowDown:(index+1)%tabs.length,ArrowUp:(index-1+tabs.length)%tabs.length,Home:0,End:tabs.length-1};
      const dest=destinations[event.key];
      if(dest===undefined) return;
      event.preventDefault();
      choose(dest);
      tabs[dest].focus();
    });
  }
  const carousel=document.querySelector('.place-carousel');
  let placeIndex=0;
  const selectPlace = (index,moveCarousel=true) => {
    if(moveCarousel&&carousel.clientWidth) {
      const card=carousel.children[index];
      carousel.scrollTo({left:card.offsetLeft-carousel.offsetLeft,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    }
    placeIndex=index;
    document.querySelectorAll('[data-place]').forEach(button => button.setAttribute('aria-pressed',String(Number(button.dataset.place)===index)));
    const [name,type,description] = places[index];
    document.querySelector('.place-details h3').textContent=name;
    document.querySelector('.place-details p').textContent=description;
    document.querySelector('.map-caption strong').textContent=name;
    document.querySelector('.map-caption span').textContent=type;
  };
  document.querySelectorAll('[data-place]').forEach(button => {
    button.addEventListener('click',() => selectPlace(Number(button.dataset.place)));
    if(matchMedia('(hover: hover)').matches) button.addEventListener('pointerenter',() => selectPlace(Number(button.dataset.place)));
  });
  document.querySelectorAll('[data-place-step]').forEach(button => button.addEventListener('click',() => {
    selectPlace((placeIndex+Number(button.dataset.placeStep)+places.length)%places.length);
  }));
  let carouselTimer;
  carousel.addEventListener('scroll',() => {
    clearTimeout(carouselTimer);
    carouselTimer=setTimeout(()=>{
      const nearest=[...carousel.children].reduce((best,card) => {
        const distance=node=>Math.abs(node.offsetLeft-carousel.offsetLeft-carousel.scrollLeft);
        return distance(card)<distance(best)?card:best;
      });
      selectPlace(Number(nearest.dataset.placeCard),false);
    },120);
  },{passive:true});
  const [intro,roots,overhead] = document.querySelectorAll('[data-journey]');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=x=>Math.min(1,Math.max(0,x));
  let scheduled=false;
  const update=() => {
    scheduled=false;
    const progress=el=>clamp(-el.getBoundingClientRect().top/Math.max(1,el.offsetHeight-innerHeight));
    const p=progress(intro);
    intro.style.setProperty('--progress',p);
    const phone=matchMedia('(max-width: 640px)').matches;
    const opacityWindows=matchMedia('(max-width: 767px)').matches
      ? [[0,.04,.25,.34],[.28,.38,.52,.64],[.54,.67,.94,1.08]]
      : [[0,.09,.24,.35],[.30,.39,.71,.84],[.75,.85,.97,1.08]];
    intro.querySelectorAll('[data-step]').forEach((step,i) => {
      const [enter,ready,exit,gone]=opacityWindows[i];
      const alpha=Math.min(clamp((p-enter)/(ready-enter)),clamp((gone-p)/(gone-exit)));
      step.style.setProperty('--phase-alpha',reduced.matches?1:alpha);
      step.style.setProperty('--phase-travel',`${(p-(ready+exit)/2)*40}vh`);
      step.toggleAttribute('inert',!reduced.matches&&alpha<.32);
      const imageWindows=[[.17,.21,.29,.32],[.40,.48,.54,.59],[1.1,1.2,1.3,1.4]];
      const [show,shown,hide,hidden]=imageWindows[i];
      const imageAlpha=phone&&!reduced.matches
        ? Math.min(clamp((p-show)/(shown-show)),clamp((hidden-p)/(hidden-hide)))
        : 1;
      step.style.setProperty('--image-alpha',imageAlpha);
      for(const figure of step.querySelectorAll('figure')) {
        figure.dataset.mediaHidden=String(imageAlpha<.03);
        syncScene(figure);
        scenes.get(figure)?.setProgress(p);
      }
    });
    const rootsRect=roots.getBoundingClientRect();
    const r=roots.offsetHeight<=innerHeight+2
      ? clamp((innerHeight-rootsRect.top)/(roots.offsetHeight+innerHeight))
      : progress(roots);
    const o=progress(overhead);
    roots.style.setProperty('--roots-travel', `${r*25}vh`);
    const rootsSequence=phone&&!reduced.matches;
    const chapter=rootsSequence?Math.min(1,clamp((r-.22)/.13),clamp((.85-r)/.16)):1;
    roots.style.setProperty('--roots-image-alpha',chapter);
    roots.style.setProperty('--roots-text-alpha',rootsSequence?1-chapter*.88:1);
    for (const figure of roots.querySelectorAll('figure')) {
      figure.dataset.mediaHidden=String(chapter<.03);
      syncScene(figure);
    }
    overhead.style.setProperty('--overhead-progress',o);
    scenes.get(overhead.querySelector('figure'))?.setProgress(o);
  };
  const requestUpdate=() => {
    if (!scheduled) {
      scheduled=true;
      requestAnimationFrame(update);
    }
  };
  addEventListener('scroll',requestUpdate,{passive:true});
  addEventListener('resize',requestUpdate);
  update();
}
