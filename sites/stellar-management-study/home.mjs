const base='/no-fee-NYC-rentals';
const development=base+'/real-estate-developer';
export const company=[['About','about'],['Purpose','purpose'],['Approach','approach'],['Team','team'],['Careers','careers'],['News','news']];
export const rental=[['Availabilities','/availabilities'],['Neighborhoods',base+'/new-york-city-Neighborhoods'],['Rental guide',base+'/rental-guide']];
export const caps=[
  ['Acquisitions & investments','acquisitions-and-investments','tower'],
  ['Asset management','asset-management','street'],['Leasing & operations','leasing-and-operations','interior'],
  ['Development & construction','development-and-construction','studio'],['Affordable housing','affordable-housing','brownstones'],
];
export const places=[
  ['Manhattan','tower'],['Brooklyn','brownstones'],['Queens','river'],['Bronx','street'],['Westchester','interior'],
];
const articles=[
  ['New leadership for Stellar Management','Commercial Observer','Matthew Lembo and Ryan Jackson were named co-CEOs of the New York company.','studio','45/stellar-management-names-matthew-lembo-ryan-jackson-as-co-ceos','2 min read'],
  ['Preserving affordability in Park Slope','News 12 Brooklyn','An agreement for a property on 10th Street included plans for renovation.','brownstones','38/new-agreement-cements-park-slope-building-to-be-affordable-for-all-tenants','1 min read'],
];
const highlights=[
  ['Our approach','A long view of stewardship',development+'/approach','studio'],
  ['Affordable housing','Homes that serve more New Yorkers',development+'/capabilities/affordable-housing','interior'],
  ['New development','More than 300 affordable apartments planned for Park Slope',development+'/news/42/stellar-management-and-fifth-avenue-committee-to-bring-over-300-affordable-apartments-to-park-slope','brownstones'],
];
const projects=[
  ['OTTO','Rental residences in Greenpoint','street','interior','211 McGuinness Blvd','Brooklyn',8,197,2023,'https://ottogreenpoint.com/'],
  ['The Willard','Apartments on the Upper West Side','brownstones','studio','252 W. 76th Street','Upper West Side',11,52,1903,'https://www.stellarmanagement.com/thewillard'],
  ['IP Collection','Waterfront residences in Tribeca','river','tower','40 Harrison Street','Tribeca',39,1332,1975,'https://www.stellarmanagement.com/ipapts'],
];
const figures=[
  ['40+','Years in business'],['12,000+','Apartments'],['100+','Properties'],
  ['3M+','Office and retail sq. ft.'],['$2B+','Acquisitions since 2011'],['500+','Employees'],
];
const photo=(id,alt='',cls='',loading='lazy')=>`<img src="/media/${id}.webp" alt="${alt}" class="${cls}" loading="${loading}" decoding="async">`;
const action=(url,text,style='')=>`<a class="button ${style}" href="${url}">${text}</a>`;
const locationURL=name=>base+'/new-york-city-neighborhoods/'+name+'-rental-apartment-listings';
const newsURL=slug=>development+'/news/'+slug;
const rentButton=(className,text='Rent now')=>`<button type="button" class="button ${className}" data-open-rent>${text}</button>`;

export function home(){
 return `<main class="home">
  <section class="hero" id="hero">
    <div class="hero-media">
      <video autoplay muted loop playsinline poster="/media/hero.webp" preload="metadata" aria-hidden="true">
        <source src="/media/skyline.webm" type="video/webm"><source src="/media/skyline.mp4" type="video/mp4">
      </video>
    </div>
    <div class="hero-grid">
      <div class="hero-copy">
        <h1><span><span>Room for</span></span><span><span>New York</span></span><span><em>to live.</em></span></h1>
        <p>Homes, workplaces and neighbourhoods across New York.</p>
      </div>
      <div class="hero-side">
        <div class="highlights" aria-label="Highlights">
          ${highlights.map(([label,text,href,im],i)=>`<a class="highlight" href="${href}" data-highlight="${i}" ${i?'hidden':''}><span><small>${label}</small><strong>${text}</strong></span>${photo(im,'','','eager')}</a>`).join('')}
          <div class="highlight-dots">${highlights.map((_,i)=>`<button type="button" data-highlight-button="${i}" aria-label="Show highlight ${i+1}" aria-current="${i===0}"></button>`).join('')}</div>
          <button class="highlight-pause" type="button" data-pause-highlights aria-pressed="false">Pause</button>
        </div>
        ${rentButton('paper')}
      </div>
    </div>
  </section>
  <section id="statement" class="statement section-space" data-reveal>
    <p class="eyebrow">New York, block by block</p>
    <h2>From <em>historic</em> streets ${photo('brownstones','','inline-photo')} to new addresses, we shape the places ${photo('studio','','inline-photo')} where a city ${photo('street','','inline-photo')} makes a <em>life.</em></h2>
  </section>
  <section class="neighborhoods section-space" id="neighborhoods">
    <div class="neighborhood-copy">
      <h2>At home in <em>New York.</em></h2>
      <ul>${places.map(([name,id],i)=>`<li><a data-place="${i}" href="${locationURL(name)}"><span>${name}</span><span aria-hidden="true">+</span>${photo(id,'','mobile-neighborhood-photo')}</a></li>`).join('')}</ul>
      <p>Explore the places that make up our rental portfolio, from the city’s boroughs to Westchester.</p>
      ${action(rental[1][1],'View all neighbourhoods')}
    </div>
    <figure class="neighborhood-images" aria-label="Neighbourhood photography">
      ${places.map(([name,id],i)=>photo(id,`Illustrative image for ${name}`,'place-image'+(i===0?' active':''),i===0?'eager':'lazy')).join('')}
    </figure>
  </section>
  <section class="facts section-space" id="facts" data-reveal>
    <div class="facts-title"><p class="eyebrow">Portfolio figures</p><h2>Our work in <em>numbers.</em></h2></div>
    <dl>${figures.map(([number,title])=>`<div><dt>${number}</dt><dd>${title}</dd></div>`).join('')}</dl>
  </section>
  <section id="featured" class="featured">
    <div class="featured-frame">
      <div class="feature-bg">${projects.map(([, ,id],i)=>photo(id,'','feature-layer'+(i===0?' feature-base':''),'eager')).join('')}</div>
      <div class="featured-card">
        <h2>Selected <em>properties.</em></h2>
        <div class="feature-image">${projects.map(([, ,id],i)=>photo(id,'','feature-layer'+(i===0?' feature-base':''),'eager')).join('')}</div>
        <div class="feature-rows" aria-live="off">
          ${projects.map(([name,desc],i)=>`<div data-feature-row="${i}" ${i?'aria-hidden="true"':''}><h3>${name}</h3><p>${desc}</p></div>`).join('')}
        </div>
        <div class="feature-counter"><span data-feature-counter>01</span><span aria-hidden="true">/</span><span>03</span></div>
        <button class="property-trigger" type="button" data-open-property>View property details</button>
      </div>
    </div>
  </section>
  <dialog class="drawer" id="property-drawer" aria-labelledby="property-title">
    <div class="drawer-head"><h2 id="property-title">Property details</h2><button type="button" data-close-drawer>Close</button></div><div data-property-details></div>
  </dialog>
  <section class="about-cta" id="about">
    <div class="about-copy section-space" data-reveal>
      <p class="eyebrow">About the company</p><h2>Investing in the places <em>people call home.</em></h2>
      <p>We manage and develop residential and commercial properties with a focus on the life of their neighbourhoods.</p>
      ${action(development+'/about','Learn more','filled')}
    </div>
    <div class="parallax" data-parallax>${photo('brownstones','Illustrative brownstone street')}</div>
  </section>
  <section id="capabilities" class="capabilities section-space">
    <div class="cap-header">
      <div><h2>What we <em>do.</em></h2><p>Find out how the work comes together.</p></div>
      <div class="rail-buttons"><button type="button" data-rail-step="-1" aria-label="Previous capability">←</button><button type="button" data-rail-step="1" aria-label="Next capability">→</button></div>
    </div>
    <div class="cap-rail" tabindex="0" aria-label="Capabilities gallery">
      ${caps.map(([label,slug,id])=>`<a href="${development}/capabilities/${slug}">${photo(id)}<span>${label}</span></a>`).join('')}
    </div>
    <div class="cap-track" aria-hidden="true"><i></i></div>
  </section>
  <section class="press section-space" id="press">
    <div class="press-header"><h2>Recent <em>news.</em></h2>${action(development+'/news','View all news')}</div>
    ${articles.map(([title,publication,desc,id,slug,time])=>`<article class="press-article" data-reveal>
      <a href="${newsURL(slug)}" class="press-image">${photo(id,'Illustrative architecture photograph')}</a>
      <div class="press-copy"><p class="eyebrow">${publication}</p><h3><a href="${newsURL(slug)}">${title}</a></h3><p>${desc}</p><a class="read-time" href="${newsURL(slug)}">${time}</a></div>
    </article>`).join('')}
  </section>
  <section class="closing" id="closing">
    <div class="closing-wing w-left">${photo('tower')}</div><div class="closing-wing w-right">${photo('street')}</div>
    <div class="closing-copy" data-reveal><h2>Let’s talk <em>real estate.</em></h2><p>Get in touch about rentals, property operations or development.</p>${action(base+'/contact','Contact us','filled')}</div>
  </section>
  <div class="floating-rent">${rentButton('filled')}</div>
 </main>`;
}

const clamp=(v,min=0,max=1)=>Math.min(max,Math.max(min,v));
const motion=matchMedia('(prefers-reduced-motion: reduce)');

export function connectHome(){
 const get=sel=>document.querySelector(sel);
 const all=sel=>Array.from(document.querySelectorAll(sel));
 const hero=get('.hero');
 const video=get('.hero video');
 if(motion.matches) video.pause();
 const highlight=get('.highlights');
 let activeHighlight=0;
 const highlightButtons=all('[data-highlight-button]');
 const highlightItems=all('[data-highlight]');
 const pauseButton=get('[data-pause-highlights]');
 let manualPause=false;
 let heroVisible=true;
 let highlightFocused=false;
 let highlightHovered=false;
 const showHighlight=index=>{
  activeHighlight=index;
  highlightItems.forEach((item,i)=>item.hidden=i!==index);
  highlightButtons.forEach((button,i)=>button.setAttribute('aria-current',String(i===index)));
 };
 highlightButtons.forEach((button,i)=>button.addEventListener('click',()=>showHighlight(i)));
 pauseButton.addEventListener('click',()=>{
  manualPause=!manualPause;
  pauseButton.textContent=manualPause?'Play':'Pause';
  pauseButton.setAttribute('aria-pressed',String(manualPause));
 });
 highlight.addEventListener('pointerenter',()=>{highlightHovered=true;});
 highlight.addEventListener('pointerleave',()=>{highlightHovered=false;});
 highlight.addEventListener('focusin',()=>{highlightFocused=true;});
 highlight.addEventListener('focusout',event=>{highlightFocused=highlight.contains(event.relatedTarget);});
 setInterval(()=>{
   if(heroVisible&&!manualPause&&!highlightFocused&&!highlightHovered&&!motion.matches)showHighlight((activeHighlight+1)%highlightItems.length);
 },5400);
 new IntersectionObserver(([entry])=>{
   heroVisible=entry.isIntersecting;
   if (heroVisible&&!motion.matches) video.play().catch(()=>{});
   else video.pause();
 },{threshold:.11}).observe(hero);

 const neighborhoodPictures=all('.place-image');
 const neighborhoodLinks=all('[data-place]');
 let neighborhoodIndex=0;
 function choosePlace(next){
  if(next===neighborhoodIndex)return;
  const old=neighborhoodPictures[neighborhoodIndex];
  const img=neighborhoodPictures[next];
  old.classList.remove('active');
  old.classList.add('previous');
  img.classList.remove('previous');
  img.classList.add('active');
  for(const other of neighborhoodPictures) if(other!==old&&other!==img)other.classList.remove('previous');
  neighborhoodIndex=next;
 }
 neighborhoodLinks.forEach((link,i)=>{
  link.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse')choosePlace(i);});
  link.addEventListener('focusin',()=>choosePlace(i));
 });

 const featured=get('.featured');
 const featuredCard=get('.featured-card');
 const stage=get('.featured-frame');
 const layers=[all('.feature-bg .feature-layer'),all('.feature-image .feature-layer')];
 const rows=all('[data-feature-row]');
 const counter=get('[data-feature-counter]');
 const property=get('#property-drawer');
 const entrance=new IntersectionObserver(([entry])=>{
  if(entry.isIntersecting){
   featuredCard.classList.add('feature-entered');
   entrance.disconnect();
  }
 },{rootMargin:'0px 0px -40% 0px'});
 entrance.observe(stage);
 let current=0;
 let progress=0,target=0,pending=0,previousTick=0;
 function progressRender(now){
  const max=Math.max(1,featured.offsetHeight-stage.offsetHeight);
  target=clamp(-featured.getBoundingClientRect().top/max);
  const milliseconds=previousTick?clamp(now-previousTick,8,50):16;
  previousTick=now;
  progress=motion.matches?target:progress+(target-progress)*(1-Math.exp(-milliseconds/153));
  const stable=Math.abs(progress-target)<.003;
  if(stable)progress=target;
  const active=Math.min(projects.length-1,Math.round(progress*(projects.length-1)));
  for(const stack of layers) {
    stack.forEach((layer,i)=>{
      const phase=clamp(progress*(projects.length-1)-(i-1));
      const eased=phase<.5?4*phase**3:1-(-2*phase+2)**3/2;
      layer.style.clipPath=i===0?'none':`inset(${(1-eased)*100}% 0 0 0)`;
      const baseShift=i===0&&stack===layers[0]?(target-1)*11:0;
      layer.style.transform=`translateY(${baseShift}%) scale(${1+(1-eased)*.1+(i===0&&stack===layers[0] ? 0.09 : 0)})`;
    });
  }
  featuredCard.style.setProperty('--feature-zoom',String(1+.1*progress));
  if(current!==active){
    const direction=active>current?1:-1;
    current=active;
    rows.forEach((row,i)=>{
      row.setAttribute('aria-hidden',String(i!==current));
      row.style.transform=`translateY(${(i-current)*106}%)`;
    });
    counter.textContent=String(current+1).padStart(2,'0');
    if(!motion.matches)counter.animate(
      [{transform:`translateY(${direction*95}%)`},{transform:'translateY(0)'}],
      {duration:680,easing:'cubic-bezier(.2,.72,.19,1)'},
    );
  }
  pending=stable?0:requestAnimationFrame(progressRender);
 }
 const step=()=>{if(!pending)pending=requestAnimationFrame(progressRender);};
 stage.addEventListener('click',()=>{
  const [name,desc,,image,address,area,floors,units,built,link]=projects[current];
  const facts=[['Address',address],['Neighborhood',area],['Type','Residential rental'],['Floors',floors],['Units',units.toLocaleString('en-US')],['Year built',built]];
  get('[data-property-details]').innerHTML=`${photo(image,'Illustrative view')}<h3>${name}</h3><p>${desc}</p><dl>${facts.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>${action(link,'Explore property','filled')}`;
  if(!property.open)property.showModal();
 });
 const parallax=get('[data-parallax]');
 const floating=get('.floating-rent');
 function onScroll(){
  step();
  const rect=parallax.getBoundingClientRect();
  if(!motion.matches&&rect.bottom>0&&rect.top<innerHeight){
    const phase=clamp((innerHeight-rect.top)/(innerHeight+rect.height));
    parallax.style.setProperty('--parallax-y',`${(phase-.5)*18}%`);
  }
  floating.classList.toggle('visible',hero.getBoundingClientRect().bottom<80);
 }
 addEventListener('scroll',onScroll,{passive:true});
 addEventListener('resize',onScroll);
 onScroll();

 const rail=get('.cap-rail');
 const railTrack=get('.cap-track i');
 all('[data-rail-step]').forEach(button=>button.addEventListener('click',()=>rail.scrollBy({
   left:Number(button.dataset.railStep)*rail.clientWidth*.53,behavior:motion.matches?'instant':'smooth',
 })));
 let drag=null,dragged=false;
 rail.addEventListener('pointerdown',event=>{
  if(event.pointerType==='mouse'&&event.button===0){
    drag={x:event.clientX,left:rail.scrollLeft};
    dragged=false;
  }
 });
 addEventListener('pointermove',event=>{
  if(!drag) return;
  const change=event.clientX-drag.x;
  if(Math.abs(change)>7||dragged){
    dragged=true;
    rail.classList.add('dragged');
    rail.scrollLeft=drag.left-change;
  }
 },{passive:true});
 addEventListener('pointerup',()=>{drag=null;rail.classList.remove('dragged');});
 rail.addEventListener('dragstart',event=>event.preventDefault());
 rail.addEventListener('click',event=>{if(dragged){event.preventDefault();dragged=false;}},true);
 rail.addEventListener('scroll',()=>{
   railTrack.style.setProperty('--rail-position',rail.scrollLeft/Math.max(1,rail.scrollWidth-rail.clientWidth));
 },{passive:true});

 const reveals=new IntersectionObserver(entries=>entries.forEach(entry=>{
   if(entry.isIntersecting){
     entry.target.classList.add('revealed');
     reveals.unobserve(entry.target);
   }
 }),{threshold:.18});
 all('[data-reveal]').forEach(node=>reveals.observe(node));
}
