import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  origin, rentals, company, districtRoot, districtIndex, buildingsIndex, vacancies, districtUrl,
  companyPages, capabilities, districtNames, district, properties, featured, stories, articleUrl, legalPages,
} from './content.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const output = process.env.BUILD_DIR ? resolve(process.env.BUILD_DIR) : join(root, 'dist');
const routes = new Map();
const sourcePaths = Object.keys(JSON.parse(await readFile(join(root,'docs/source-routes.json'),'utf8')));
const pathFor = pathname => {
  const known = sourcePaths.find(route => route.toLowerCase() === pathname.toLowerCase()) || pathname;
  return known.endsWith('/') ? known : known + '/';
};
const image = (photo, alt = '', attr = '') => '<img src="/assets/' + (typeof photo === 'number' ? 'portfolio-'+photo : photo) + '.webp" alt="' + alt + '" ' + attr + '>';
const internal = (to, label, style='') => '<a href="' + pathFor(to) + '" class="' + style + '">' + label + '</a>';
const outward = (to,label) => '<a href="' + origin + to + '">' + label + ' <span aria-hidden="true">↗</span></a>';
const nameplate='<a class="brand" href="/" aria-label="Northline Living home">NORTHLINE<span> LIVING</span></a>';
const contact = rentals + '/contact';
const groupLinks = [
  ['Who we are', [[company+'/about','About'],[company+'/purpose','Purpose'],[company+'/approach','Approach'],[company+'/team','Team'],[company+'/careers','Careers']]],
  ['What we do', Object.entries(capabilities).map(([key,[title]])=>[company+'/capabilities/'+key,title])],
  ['Find a home', [[vacancies,'Available rentals'],[districtIndex,'Neighborhoods'],[buildingsIndex,'Building directory'],[rentals+'/rental-guide','Rental guide']]],
  ['Connect', [[company+'/news','News'],[contact,'Contact'],['/resident-portal','Resident portal']]],
];
function linkGroups() {
  return groupLinks.map(([group, links]) => '<div><h2>'+group+'</h2>'+links.map(([path,label])=>internal(path,label)).join('')+'</div>').join('');
}
const enquiry = '<section class="callout"><div class="shell"><div><p class="kicker">Contact</p><h2>Let’s talk about<br>your next move.</h2></div>'+internal(contact,'Contact us','button light')+'</div></section>';
const foot = '<footer class="footer"><div class="shell"><div class="footer-start">'+nameplate+'<p>Independent demonstration · Listings and prices are illustrative.</p></div><nav aria-label="Footer" class="link-groups">'+linkGroups()+'</nav><div class="fine">'+Object.keys(legalPages).map(k=>internal('/legal/'+k,k.replaceAll('-',' '))).join('')+'<a href="'+origin+'/">Official reference ↗</a></div></div></footer>';
const searchPanel = '<dialog id="rental-dialog"><div class="dialog-head"><h2>Find a rental</h2><button class="close" type="button" aria-label="Close rental search">×</button></div>'+filterForm('modal')+'</dialog>';

function page(title,body, includeEnquiry=true) {
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>'+title+' | Northline Living</title><link rel="stylesheet" href="/assets/site.css"><script src="/assets/site.js" defer></script></head><body><a href="#content" class="skip">Skip to content</a><header class="header"><div class="shell">'+nameplate+'<div class="header-actions"><button type="button" data-open-search>Find a rental</button><button type="button" data-open-menu aria-expanded="false" aria-controls="site-menu">Menu <span aria-hidden="true">☰</span></button></div></div></header><dialog id="site-menu" class="menu"><div class="dialog-head">'+nameplate+'<button class="close" type="button" aria-label="Close navigation">×</button></div><nav class="link-groups" aria-label="Main">'+linkGroups()+'</nav></dialog><main id="content">'+body+'</main>'+(includeEnquiry?enquiry:'')+foot+searchPanel+'</body></html>';
}
function register(path,title,body,includeEnquiry){
  const actual=pathFor(path);
  routes.set(actual,page(title,body,includeEnquiry));
}
function title(label,heading,desc,photo){
  return '<section class="intro shell"><div><p class="kicker">'+label+'</p><h1>'+heading+'</h1>'+(desc?'<p>'+desc+'</p>':'')+'</div>'+(photo?image(photo,'Illustrative New York architecture','loading="lazy"'):'')+'</section>';
}
function rail(label, heading, items) {
  return '<section class="rail shell"><div class="section-heading"><div><p class="kicker">'+label+'</p><h2>'+heading+'</h2></div><div class="rail-nav"><button type="button" data-rail-step="-1" aria-label="Scroll left">←</button><button type="button" data-rail-step="1" aria-label="Scroll right">→</button></div></div><div class="rail-track" tabindex="0" aria-label="'+heading+'">'+items.join('')+'</div></section>';
}
function propertyCard(property){
  return '<article class="property">'+internal(property.slug,image(property.image,'Illustrative exterior concept','loading="lazy"')+'<div><p class="kicker">'+property.area+'</p><h3>'+property.name+'</h3><p>Explore this sample property</p></div>')+'</article>';
}
function storyCard(s) {
  return '<article class="property">'+internal(articleUrl(s),image(s[3],'Illustrative architecture','loading="lazy"')+'<div><p class="kicker">'+s[1]+'</p><h3>'+s[2]+'</h3><p>'+s[4]+'</p></div>')+'</article>';
}
function filterForm(mode = 'page') {
  return '<form class="filter" action="'+pathFor(vacancies)+'" method="get" data-filter-form="'+mode+'"><label>Area<select name="area"><option value="">All neighborhoods</option>'+districtNames.map(d=>'<option>'+d+'</option>').join('')+'</select></label><label>Bedrooms<select name="bedrooms"><option value="">Any</option><option value="0">Studio</option><option value="1">1 bedroom</option><option value="2">2 bedrooms</option></select></label><label>Maximum rent<select name="max"><option value="">Any price</option><option value="3000">$3,000</option><option value="4000">$4,000</option><option value="5000">$5,000</option><option value="6000">$6,000</option></select></label><button type="submit" class="button">Show rentals</button></form>';
}
const boroughs=districtNames.slice(0,5);
const home='<section class="hero">'+image('hero','Morning sun illuminates an illustrative New York brownstone street','class="hero-photo" fetchpriority="high"')+'<div class="shell hero-content"><p class="kicker">Homes and places in New York</p><h1>Make a place<br>in the city.</h1><button class="button light" type="button" data-open-search>Find a rental</button></div></section>'
 +'<section class="editorial shell"><div><p class="kicker">At home in New York</p><h2>Good places.<br>Better days.</h2><p>Between a doorstep and the next block, everyday places make a city feel like yours. Explore rentals, the neighborhoods around them, and the work behind them.</p>'+internal(company+'/approach','Our approach','button')+'</div><figure>'+image(2,'Brick apartments on an urban street','loading="lazy"')+'</figure></section>'
 +rail('Neighborhoods','Explore the city',boroughs.map(area=>'<article class="property">'+internal(districtUrl(area),image(district[area][0],area+'-inspired illustration','loading="lazy"')+'<div><h3>'+area+'</h3></div>')+'</article>'))
 +'<section class="metrics"><div class="shell"><p class="kicker">Sample portfolio</p><h2>Homes across the map.</h2><dl><div><dt>5</dt><dd>Markets in this guide</dd></div><div><dt>'+districtNames.length+'</dt><dd>Area pages</dd></div><div><dt>'+properties.length+'</dt><dd>Illustrative properties</dd></div></dl></div></section>'
 +rail('Portfolio','Featured properties',featured.map(propertyCard))
 +'<section class="editorial shell reverse"><div><p class="kicker">Our purpose</p><h2>Good housing makes a city stronger.</h2><p>Long-term care for a property includes attention to the people who live there and the neighborhoods around it.</p>'+internal(company+'/purpose','Our housing approach','button')+'</div><figure>'+image(4,'An illustrative New York neighborhood park','loading="lazy"')+'</figure></section>'
 +rail('Capabilities','From plans to places',Object.entries(capabilities).map(([id,[heading,desc]],index)=>'<article class="property">'+internal(company+'/capabilities/'+id,image(index+1,'Illustrative New York architecture','loading="lazy"')+'<div><h3>'+heading+'</h3><p>'+desc+'</p></div>')+'</article>'))
 +rail('Journal','Latest news',stories.slice(0,3).map(storyCard));
register('/','Home',home);

const districtLinks=(names=districtNames)=>'<div class="district-grid">'+names.map(name=>propertyCard({slug:districtUrl(name),image:district[name][0],name,area:'Neighborhood'})).join('')+'</div>';
register(districtIndex,'Neighborhoods',title('Neighborhoods','Find your New York.', 'Explore destinations, local streets and the homes featured in this sample portfolio.',4)+'<section class="shell block">'+districtLinks()+'</section>');
for(const name of districtNames){
  const matching=properties.filter(item=>item.area===name||item.borough===name);
  register(districtUrl(name),name,title('Neighborhood',name,district[name][1],district[name][0])+'<section class="shell block"><div class="section-heading"><h2>Places to live</h2><a class="button" href="'+pathFor(vacancies)+'?area='+encodeURIComponent(name)+'">See rentals</a></div><div class="district-grid">'+matching.map(propertyCard).join('')+'</div>'+(matching.length?'':'<p>Explore other areas in the sample portfolio.</p>'+internal(districtIndex,'Browse neighborhoods'))+'</section>');
}
register(buildingsIndex,'Building directory',title('Properties','Building directory','Explore sample buildings by name and neighborhood.',6)+'<section class="shell block"><div class="section-heading"><h2>Sample portfolio</h2>'+internal(buildingsIndex+'/mapview','Neighborhood map view','button')+'</div><div class="district-grid">'+properties.map(propertyCard).join('')+'</div></section>');
register(buildingsIndex+'/mapview','Neighborhoods map guide',title('Map view','Explore by neighborhood.','This diagram groups areas for browsing. For the live geographic view, open the original map.',4)+'<section class="shell block">'+outward(buildingsIndex+'/mapview','Open official map')+districtLinks(boroughs)+'</section>');
register(vacancies,'Available rentals',title('Rentals','Available homes.','Try area, bedroom count and maximum price in an illustrative search.')+'<section class="shell block">'+filterForm()+'<p id="results" class="results" aria-live="polite"></p><div class="district-grid" id="rental-results"></div></section><script type="application/json" id="rental-data">'+JSON.stringify(properties.map(p=>({...p, href:pathFor(p.slug)}))).replaceAll('<','\\u003c')+'</script>');
for(const property of properties){
  const rows = property.units.map(([beds, rent])=>'<li><span>'+(beds ? beds+' bedroom'+(beds>1?'s':'') : 'Studio')+'</span><span>$'+rent.toLocaleString('en-US')+' / month</span></li>').join('');
  register(property.slug,property.name,title(property.area,property.name,'Sample building profile. Photos and rents represent fictional listings.',property.image)+'<section class="shell block detail-grid"><div><h2>Apartment options</h2><ul class="price-list">'+rows+'</ul>'+internal(contact,'Open inquiry demo','button')+'</div><div><h2>Get to know the area</h2><p>'+district[property.area][1]+'</p>'+internal(districtUrl(property.area),'Explore '+property.area,'button')+'</div></section>');
}
const extraProperty='/no-fee-NYC-rentals/new-york-city-neighborhoods/Manhattan-rental-apartment-listings-236-East-13th-Street';
register(extraProperty,'East Village property',title('Manhattan','An East Village address','The original property has its own availability and details.',2)+'<section class="shell block">'+outward(extraProperty,'Review the original property')+'</section>');
for(const [key,[heading,lead,parts]] of Object.entries(companyPages)){
  register(company+'/'+key,heading,title('Northline Living',heading,lead,4)+'<section class="shell block detail-grid">'+parts.map(([title,body])=>'<article><h2>'+title+'</h2><p>'+body+'</p></article>').join('')+'</section>');
}
for(const [key,[heading,lead,parts]] of Object.entries(capabilities)){
  register(company+'/capabilities/'+key,heading,title('Capabilities',heading,lead,6)+'<section class="shell block detail-grid">'+parts.map(part=>'<article><h2>'+part+'</h2><p>Explore this part of the building’s lifecycle in the context of leasing, construction and ongoing operations.</p></article>').join('')+'</section>');
}
register(company+'/news','News',title('News','Reports from the city.','Real-estate topics illustrated for this site review.',1)+'<section class="shell block district-grid">'+stories.map(storyCard).join('')+'</section>');
for(const s of stories){
  register(articleUrl(s),s[2],title(s[1],s[2],s[4],s[3])+'<section class="shell block prose"><h2>About this story</h2><p>Read the original reporting for names, dates and verified details. This page illustrates the news layout and routes.</p>'+outward(articleUrl(s),'Read the original press release')+'</section>');
}
register(rentals+'/rental-guide','Rental guide',title('Rental guide','Plan your next move.','A guide to browsing, enquiring and getting ready for a rental.',3)+'<section class="shell block prose"><h2>Before you apply</h2><p>Confirm availability and total monthly costs with the original listing. Review viewing arrangements, documentation and the property’s policies.</p>'+internal(vacancies,'Explore the sample listings','button')+'<h2>Accessible communication</h2>'+outward('/rental-guide/reasonable-accommodations','Official reasonable accommodations guide')+'</section>');
register('/rental-guide/reasonable-accommodations','Accessibility and accommodations',title('Rental guide','Reasonable accommodations','Find the original accommodation process and contact information.')+'<section class="shell block">'+outward('/rental-guide/reasonable-accommodations','Read official guidance')+'</section>');
register(contact,'Contact',title('Contact','Let’s hear from you.','Preview the inquiry form using sample data. This form does not send anything.')+'<section class="shell block prose"><form data-inquiry><label>Name<input required name="name" autocomplete="off"></label><label>Email<input required type="email" name="email" autocomplete="off"></label><label>Message<textarea required name="message" rows="5"></textarea></label><button class="button" type="submit">Validate sample inquiry</button><output aria-live="polite"></output></form>'+outward(contact,'Official contact information')+'</section>',false);
register('/resident-portal','Resident information',title('Resident information','For residents','Service requests and rent payments are handled by the official site.')+'<section class="shell block">'+outward('/resident-portal','Official resident portal')+'<p>'+outward('/resident_portal_maintenance.aspx','Official maintenance portal')+'</p></section>');
register('/brokers','Broker information',title('Broker information','For brokers','Use the official broker tools for registration and account access.')+'<section class="shell block">'+outward('/brokers/login.aspx','Official broker sign-in')+'<p>'+outward('/brokers/register.aspx','Official broker registration')+'</p></section>');
for(const [key,[heading,description]] of Object.entries(legalPages)){
  register('/legal/'+key,heading,title('Legal',heading,description)+'<section class="shell block">'+outward('/legal/'+key,'Open the original legal page')+'</section>',false);
}

await rm(output, {recursive:true,force:true});
await mkdir(output,{recursive:true});
await cp(join(root,'public'),output,{recursive:true});
for (const [route,html] of routes) {
  const filename = join(output, route.slice(1), 'index.html');
  await mkdir(dirname(filename),{recursive:true});
  await writeFile(filename,html);
}
console.log('Built '+routes.size+' review pages.');
