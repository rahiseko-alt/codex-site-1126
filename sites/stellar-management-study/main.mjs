import './style.css';
import './secondary.css';
import { home, connectHome, company, caps, rental, places } from './home.mjs';
import { renderSecondary, connectSecondary } from './secondary.mjs';

export const prefix='/no-fee-NYC-rentals';
const siteName='Borough & Block';
const companyLinks=company.map(([title,slug])=>[title,`${prefix}/real-estate-developer/${slug}`]);
const capsLinks=caps.map(([title,slug])=>[title,`${prefix}/real-estate-developer/capabilities/${slug}`]);
const rentals=rental.map(([title,slug])=>[title,slug]);
const socials=[
  ['Instagram','https://www.instagram.com/stellarmanagement'],['LinkedIn','https://www.linkedin.com/company/stellar-management'],
  ['Facebook','https://www.facebook.com/stellarmgmtnyc'],['X','https://x.com/StellarMgmtNYC'],
];
const legal=[['Terms & conditions','/legal/terms'],['Privacy policy','/legal/privacy-policy'],['Credits','/legal/credits'],['Accommodation notice','/legal/dhr-notice']];
const contact=prefix+'/contact';
const nav=[['Company',companyLinks],['Capabilities',capsLinks],['Rentals',rentals.slice(0,3)]];
const logo='<span class="wordmark">Borough <i>&amp;</i> Block</span>';
const a=([label,link])=>`<a href="${link}">${label}</a>`;
const group=(name,links)=>`<div class="footer-group"><h3>${name}</h3>${links.map(a).join('')}</div>`;
const header=`<header class="header is-light" id="masthead"><div class="header-row">
  <a href="/" class="brand" aria-label="Borough and Block home">${logo}</a>
  <nav class="desktop-nav" aria-label="Main navigation">
    ${nav.map(([label],i)=>`<button type="button" data-nav="${i}" aria-expanded="false" aria-controls="nav-section-${i}">${label}<span aria-hidden="true">+</span></button>`).join('')}
    <button type="button" data-portal>Portal</button>
  </nav>
  <button type="button" class="mobile-menu-trigger" aria-expanded="false" aria-controls="mobile-menu">Menu</button>
</div>
<div class="nav-drop" hidden>
  ${nav.map(([label,links],i)=>`<nav aria-label="${label}" id="nav-section-${i}" hidden>${links.map(a).join('')}</nav>`).join('')}
  <div class="nav-bottom"><div class="social-links">${socials.map(a).join('')}</div><a href="${contact}">Contact us</a></div>
</div></header>
<dialog class="mobile-menu" id="mobile-menu">
  <div class="mobile-menu-top"><a class="brand" href="/">${logo}</a><button type="button" data-close-menu>Close</button></div>
  <nav aria-label="Mobile navigation">
    ${nav.slice(0,2).map(([label,links])=>`<details><summary>${label}</summary><div>${links.map(a).join('')}</div></details>`).join('')}
    ${rentals.slice(0,3).map(a).join('')}<button type="button" data-portal>Portal</button>
  </nav>
  <div class="nav-bottom"><div class="social-links">${socials.map(a).join('')}</div><a href="${contact}">Contact us</a></div>
</dialog>`;
const footer=`<footer class="footer">
  <div class="footer-main">
    <div class="footer-brand">
      <a class="brand" href="/" aria-label="Borough and Block home">${logo}</a>
      <p>Independent website study based on Stellar Management's public rental and portfolio information.</p>
      <a href="https://maps.app.goo.gl/g7SyhaTez6vyCkgZA">44 W 28th Street, New York</a>
      <a href="tel:+12124060030">+1 212 406 0030</a>
      <a href="https://www.stellarmanagement.com/brokers/login.aspx">Broker login</a><a href="/resident-portal">Resident portal</a>
    </div>
    ${group('Company',companyLinks)}${group('Rentals',rentals)}${group('Capabilities',capsLinks)}
  </div>
  <div class="footer-tail"><nav aria-label="Site information">${legal.map(a).join('')}</nav><div class="social-links">${socials.map(a).join('')}</div></div>
  <p class="video-credit">Opening video: <a href="https://commons.wikimedia.org/wiki/File:Time-lapse_above_10th_Avenue,_New_York.ogv">Time-lapse above 10th Avenue, New York</a> by Vincent Lim Show Chen, <a href="https://creativecommons.org/licenses/by-sa/2.0/">CC BY-SA 2.0</a>. Trimmed, cropped, colour-adjusted and muted.</p>
</footer>`;
const portal=`<dialog id="portal-selection" class="drawer" aria-labelledby="portal-title">
  <div class="drawer-head"><h2 id="portal-title">Portal</h2><button type="button" data-close-drawer>Close</button></div>
  <div class="portal-links"><a class="button" href="/resident-portal">Resident portal</a><a class="button" href="https://www.stellarmanagement.com/brokers/login.aspx">Broker login</a></div>
</dialog>`;
const filter=`<dialog id="rental-filter" class="drawer" aria-labelledby="rental-title">
  <div class="drawer-head"><h2 id="rental-title">Find a rental</h2><button type="button" data-close-drawer>Close</button></div>
  <form action="${prefix}/new-york-city-apartment-listings" method="get">
    <label>Location<select name="location"><option value="">All areas</option>${places.map(([label])=>`<option>${label}</option>`).join('')}</select></label>
    <label>Bedrooms<select name="bedrooms"><option value="">Any</option><option value="0">Studio</option><option>1</option><option>2</option><option>3</option></select></label>
    <label>Minimum rent (USD)<input type="number" name="minRent" min="0" step="100" inputmode="numeric"></label>
    <label>Maximum rent (USD)<input type="number" name="maxRent" min="0" step="100" inputmode="numeric"></label>
    <div class="drawer-actions"><button type="reset">Reset filters</button><button type="submit" class="button filled">Search rentals</button></div>
  </form>
</dialog>`;
const path=location.pathname.replace(/\/$/,'')||'/';
const isHome=path==='/';
const screen=isHome ? {title:'Borough & Block',html:home()} : renderSecondary(path) ?? {title:'Page unavailable',html:'<main class="missing"><h1>Page unavailable</h1><a href="/">Return home</a></main>'};
document.title=screen.title;
document.getElementById('app').innerHTML=header+screen.html+footer+portal+(isHome?filter:'');
document.body.classList.toggle('home-page',isHome);

const masthead=document.querySelector('#masthead');
const dropdown=masthead.querySelector('.nav-drop');
const tabs=[...masthead.querySelectorAll('[data-nav]')];
const topNav=masthead.querySelector('.desktop-nav');
let activeNav=-1;
function setNav(index) {
  activeNav=index;
  dropdown.hidden=index<0;
  masthead.classList.toggle('is-open',index>=0);
  tabs.forEach((tab,i)=>{
    tab.setAttribute('aria-expanded',String(i===index));
    document.getElementById(tab.getAttribute('aria-controls')).hidden=i!==index;
  });
}
for(const [index,tab] of tabs.entries()) {
  tab.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse')setNav(index);});
  tab.addEventListener('click',event=>{
    setNav(activeNav===index&&event.detail!==0?-1:index);
  });
}
masthead.addEventListener('pointerleave',event=>{if(event.pointerType==='mouse')setNav(-1);});
topNav.querySelector('[data-portal]').addEventListener('pointerenter',()=>setNav(-1));
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&activeNav>=0){const active=tabs[activeNav];setNav(-1);active.focus();}});
document.addEventListener('pointerdown',event=>{if(activeNav>=0&&!masthead.contains(event.target))setNav(-1);});

const mobile=document.querySelector('#mobile-menu');
const mobileTrigger=document.querySelector('.mobile-menu-trigger');
mobileTrigger.addEventListener('click',()=>{
  mobile.showModal();
  mobileTrigger.setAttribute('aria-expanded','true');
});
mobile.querySelector('[data-close-menu]').addEventListener('click',()=>mobile.close());
mobile.addEventListener('close',()=>mobileTrigger.setAttribute('aria-expanded','false'));
mobile.addEventListener('click',event=>{if(event.target===mobile||event.target.closest('a'))mobile.close();});

document.querySelectorAll('[data-portal]').forEach(button=>button.addEventListener('click',()=>{
  if(mobile.open)mobile.close();
  setNav(-1);
  document.querySelector('#portal-selection').showModal();
}));
document.querySelectorAll('dialog').forEach(dialog=>{
  dialog.querySelector('[data-close-drawer]')?.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target===dialog&&dialog.classList.contains('drawer'))dialog.close();});
});
if(isHome){
  document.addEventListener('click',event=>{
    if(event.target.closest('[data-open-rent]'))document.querySelector('#rental-filter').showModal();
  });
  const indicator=document.querySelector('#hero');
  const paint=()=>masthead.classList.toggle('is-light',indicator.getBoundingClientRect().bottom>62);
  addEventListener('scroll',paint,{passive:true});
  addEventListener('resize',paint);
  paint();
  connectHome();
}else{
  masthead.classList.remove('is-light');
  connectSecondary(path);
}
