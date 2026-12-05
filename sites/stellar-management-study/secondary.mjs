const base = '/no-fee-NYC-rentals';
const company = `${base}/real-estate-developer`;
const neighborhoods = `${base}/new-york-city-Neighborhoods`;
const areaBase = `${base}/new-york-city-neighborhoods`;
const searchPath = `${base}/new-york-city-apartment-listings`;
const contact = `${base}/contact`;
const official = 'https://www.stellarmanagement.com';

const areas = [
  ['Manhattan','Manhattan',1,'street','A network of distinct neighborhoods extending from the Battery to Inwood.'],
  ['Upper West Side','Upper-West-Side',16,'brownstones','Prewar architecture and broad avenues frame the stretch between Central Park and the Hudson River.'],
  ['Brooklyn','Brooklyn',3,'brownstones','Across the East River, brownstone blocks open onto parks, cultural venues and busy neighborhood streets.'],
  ['Queens','Queens',4,'street','A diverse collection of neighborhoods linked to Midtown by subway and to the city by its waterfront.'],
  ['Bronx','Bronx',5,'river','A borough of parkland, cultural history and residential streets north of the Harlem River.'],
  ['Lower Manhattan','Lower-Manhattan',6,'tower','Dense streets, open waterfront and New York’s earliest commercial districts meet at the end of the island.'],
  ['Upper Manhattan','Upper-Manhattan',7,'brownstones','Hillside parks and historic blocks give northern Manhattan a distinct feeling.'],
  ['Tribeca','Tribeca',11,'street','Wide cobbled streets and adapted warehouse buildings define one of downtown’s historic districts.'],
  ['Westchester','Westchester',14,'river','Communities just beyond the city offer walkable centers, green space and commuter service.'],
  ['Midtown Manhattan','Midtown-Manhattan',15,'tower','New York’s busiest transit hubs sit beside theater, workplaces and quieter side streets.'],
  ['Upper East Side','Upper-East-Side',17,'brownstones','Museum Mile and tree-lined blocks sit between Central Park and the East River.'],
  ['Greenpoint','Greenpoint',22,'street','Brooklyn’s northern tip mixes local shops and historic streets with an open waterfront.'],
];
const areaUrl = slug => `${areaBase}/${slug}-rental-apartment-listings`;
const areaSearch = id => `${searchPath}?neighborhoods=${id}`;

const capabilities = [
  ['acquisitions-and-investments','Acquisitions & Investments','tower','Consider the potential of a building and its surroundings before deciding how to invest.'],
  ['asset-management','Asset Management','interior','Use operating data and direct observation to guide improvements across a property.'],
  ['leasing-and-operations','Leasing & Operations','street','Coordinate resident services, leasing and ongoing care at the building level.'],
  ['development-and-construction','Development & Construction','tower','Adapt existing buildings and develop new ones around the needs of the neighborhood.'],
  ['affordable-housing','Affordable Housing','brownstones','Explore ways to keep housing accessible through preservation, development and partnership.'],
];

const news = [
  ['45','stellar-management-names-matthew-lembo-ryan-jackson-as-co-ceos','Commercial Observer','Stellar names Matthew Lembo and Ryan Jackson co-CEOs','2026','tower','A leadership transition at the New York firm.','https://commercialobserver.com/2026/03/stellar-management-matthew-lembo-ryan-jackson-ceos/'],
  ['38','new-agreement-cements-park-slope-building-to-be-affordable-for-all-tenants','News 12 Brooklyn','Park Slope agreement preserves affordable apartments','2024','brownstones','News 12 covered plans to renovate the building while retaining affordable homes.','https://brooklyn.news12.com/new-agreement-cements-park-slope-building-to-be-affordable-for-all-tenants'],
  ['43','stellar-management-completes-astoria-pointe--53748-sf-office-building','New York Business Journal','Astoria Pointe office development reaches completion','2025','street','The mixed-use project is in Astoria, Queens.'],
  ['44','international-workplace-group-iwg-has-signed-on-as-the-anchor-tenant-at-a-brand-new-office-building-in-astoria-queens','Commercial Observer','IWG signs as an anchor tenant at Astoria Pointe','2025','interior','A workspace operator announced a lease at the newly developed building.'],
  ['39','stellar-management-celebrates-the-completion-of-astoria-pointe-and-announces-first-tenant-in-astoria-queens','Bloomberg','Astoria Pointe announces its first tenant','2025','tower','The announcement followed completion of the Queens office and retail project.'],
  ['42','stellar-management-and-fifth-avenue-committee-to-bring-over-300-affordable-apartments-to-park-slope','The Real Deal','Park Slope housing plan advances with affordable units','2024','brownstones','The developer and Fifth Avenue Committee advanced a plan for more than 300 homes.','https://therealdeal.com/new-york/2024/05/16/stellar-management-gets-green-light-to-build-park-slope-apartments/'],
];
const newsBase = `${company}/news`;
const newsUrl = ([id, slug]) => `${newsBase}/${id}/${slug}`;

const properties = [
  ['70 West 93rd Street','Manhattan','70-West-93rd-Street',1,5595,'brownstones'],
  ['50 West 93rd Street','Manhattan','50-West-93rd-Street',0,0,'street'],
  ['223 Second Avenue','Manhattan','223-Second-Avenue',0,0,'tower'],
  ['IP Collection','Manhattan','IP-Collection',1,6095,'tower'],
  ['1795 Riverside Drive','Manhattan','1795-Riverside-Drive',2,3239,'river'],
  ['Yorkshire Towers','Manhattan','Yorkshire-Towers',0,4395,'tower'],
  ['167–175 West 81st Street','Manhattan','167_175-West-81st-Street',2,4600,'street'],
  ['501 West 110th Street','Manhattan','501-West-110th-Street',2,5300,'brownstones'],
  ['The Paris','Manhattan','The-Paris',2,5375,'interior'],
  ['Court Plaza','Queens','Court-Plaza',1,2555,'tower'],
  ['341–274 9th Street','Brooklyn','341_274-9th-Street',1,3250,'brownstones'],
  ['OTTO','Brooklyn','OTTO',0,0,'interior'],
  ['320 East 52nd Street','Manhattan','320-East-52nd-Street',2,5625,'tower'],
  ['50 West 97th Street','Manhattan','50-West-97th-Street',3,7645,'brownstones'],
  ['Embassy House','Manhattan','Embassy-House',2,7400,'tower'],
  ['Windermere West End','Manhattan','Windermere-West-End',3,10995,'street'],
  ['The Willard','Manhattan','The-Willard',0,0,'brownstones'],
  ['236 East 13th Street','Manhattan','236-East-13th-Street',0,0,'street'],
];
const propertyUrl = ([,area,slug]) => `${areaBase}/${area}-rental-apartment-listings-${slug}`;
const subareaProperties = {
  'Upper West Side':['70-West-93rd-Street','50-West-93rd-Street','50-West-97th-Street','167_175-West-81st-Street','The-Paris','The-Willard'],
  'Lower Manhattan':['IP-Collection','236-East-13th-Street'],
  'Upper Manhattan':['1795-Riverside-Drive','501-West-110th-Street'],
  Tribeca:['IP-Collection'],
  'Midtown Manhattan':['320-East-52nd-Street','Embassy-House'],
  'Upper East Side':['Yorkshire-Towers'],
};
const featuredByArea = {
  Manhattan:['1795-Riverside-Drive','Embassy-House','IP-Collection','Windermere-West-End'],
  Brooklyn:['OTTO'],
  'Upper West Side':['50-West-93rd-Street','50-West-97th-Street','70-West-93rd-Street','The-Willard'],
  'Lower Manhattan':['236-East-13th-Street','IP-Collection'],
  'Upper Manhattan':['1795-Riverside-Drive','501-West-110th-Street'],
  Tribeca:['IP-Collection'],
  'Midtown Manhattan':['Embassy-House'],
  'Upper East Side':['Yorkshire-Towers'],
};
function areasForProperty(property) {
  const [,area,slug] = property;
  return [area,...Object.entries(subareaProperties).filter(([,slugs])=>slugs.includes(slug)).map(([name])=>name)];
}
const money = value => `$${value.toLocaleString('en-US')}`;

function escape(value) {
  return String(value ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
}
function image(asset, alt = '', priority = false) {
  return `<img class="st-image" src="/media/${asset}.webp" alt="${escape(alt)}" ${priority ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}
function link(href, label, extra = '') {
  const external = href.startsWith('https:') ? ' target="_blank" rel="noopener noreferrer"' : '';
  return `<a class="st-button" href="${escape(href)}"${external}${extra}>${escape(label)}<span aria-hidden="true">↗</span></a>`;
}
function section(id, content, extra = '') {
  return `<section class="st-section ${extra}" data-section="${id}">${content}</section>`;
}
function heading(eyebrow, title, text = '') {
  return `<div class="st-heading">${eyebrow ? `<p class="st-eyebrow">${escape(eyebrow)}</p>` : ''}<h2>${escape(title)}</h2>${text ? `<p class="st-copy">${escape(text)}</p>` : ''}</div>`;
}
function hero(kicker, title, text, photo, action = '', id = 'hero') {
  return section(id, `<div class="st-hero-copy"><p class="st-eyebrow">${escape(kicker)}</p><h1>${escape(title)}</h1>${text ? `<p class="st-copy">${escape(text)}</p>` : ''}${action}</div>${photo ? `<div class="st-hero-art">${image(photo,'',true)}</div>` : ''}`, photo ? 'st-hero' : 'st-title-only');
}
function split(id, kicker, title, text, asset, action = '', reverse = false) {
  return section(id, `<div class="st-split-art">${image(asset)}</div><div class="st-split-copy">${heading(kicker,title,text)}${action}</div>`, `st-split${reverse ? ' st-reverse' : ''}`);
}
function cta(title = 'Let’s talk real estate', href = contact, label = 'Contact us') {
  return section('next-step', `${heading('',title)}${link(href,label)}`, 'st-cta');
}
function rail(id, title, cards, more = '') {
  return section(id, `<div class="st-head-row">${heading('',title)}${more}</div><div class="st-rail" tabindex="0" aria-label="${escape(title)}">${cards.join('')}</div><div class="st-rail-actions"><button type="button" data-rail="-1" aria-label="Previous item">←</button><button type="button" data-rail="1" aria-label="Next item">→</button></div>`, 'st-collection');
}
function accordion(id, title, rows) {
  return section(id, `${heading('',title)}<div class="st-accordion">${rows.map(([name,answer]) => `<details><summary>${escape(name)}</summary><p>${escape(answer)}</p></details>`).join('')}</div>`);
}
function textSection(id, title, paragraph) {
  return section(id, heading('',title,paragraph), 'st-statement');
}
function boxes(id, title, items) {
  return section(id, `${heading('',title)}<div class="st-grid st-grid--text">${items.map(([name,description])=>`<article><h3>${escape(name)}</h3><p>${escape(description)}</p></article>`).join('')}</div>`);
}
function card(href, asset, title, meta = '', text = '', extra = '') {
  return `<article class="st-card"${extra}><a href="${escape(href)}"><div class="st-card-picture">${image(asset)}</div><div class="st-card-body">${meta ? `<p class="st-eyebrow">${escape(meta)}</p>` : ''}<h3>${escape(title)}</h3>${text ? `<p>${escape(text)}</p>` : ''}<span aria-hidden="true">↗</span></div></a></article>`;
}
function capabilityNav() {
  return section('capabilities', `${heading('', 'Our capabilities')}<div class="st-related">${capabilities.map(([slug,name])=>link(`${company}/capabilities/${slug}`,name)).join('')}</div>`);
}
function newsCard(article, extra = '') {
  const [,,outlet,title,year,asset,text] = article;
  return card(newsUrl(article),asset,title,`${outlet} · ${year}`,text,extra);
}
function latestNews() {
  return rail('news-latest','Latest news',news.slice(0,2).map(row=>newsCard(row)),link(newsBase,'View all news'));
}
function propertyCard(property, unit = false) {
  const [name,area,,beds,price,asset] = property;
  const details = price ? `${beds ? `${beds} bed` : 'Studio'} · ${money(price)}` : '';
  return card(propertyUrl(property),asset,name,area,details,` data-property data-area="${escape(areasForProperty(property).join('|'))}" data-beds="${beds}" data-price="${price}"${unit ? ' data-unit' : ''}`);
}

const areaOptions = [['','All neighborhoods'], ...areas.map(([name,,id])=>[id,name])];
const bedOptions = [['','Any size'],[0,'Studio'],...Array.from({length:5},(_,i)=>[i+1,`${i+1} bedroom${i ? 's' : ''}`])];
const select = (name,label,options) => `<label><span>${label}</span><select name="${name}">${options.map(([value,text])=>`<option value="${value}">${escape(text)}</option>`).join('')}</select></label>`;
function rentalSearch() {
  return `<form class="st-rental-search" action="${searchPath}" data-rental-search>${select('neighborhoods','Neighborhood',areaOptions)}${select('beds','Bedrooms',bedOptions)}<fieldset><legend>Monthly budget</legend><div class="st-budget"><label><span class="st-screen-reader">Minimum rent</span><input type="number" name="priceFrom" min="0" step="50" placeholder="From"></label><label><span class="st-screen-reader">Maximum rent</span><input type="number" name="priceTo" min="0" step="50" placeholder="To"></label></div></fieldset><button class="st-button" type="submit">Search <span aria-hidden="true">↗</span></button><button class="st-reset" type="reset">Reset filters</button></form>`;
}
function availability() {
  return hero('Rentals','Find your next home in New York','Browse an apartment by neighborhood, size and budget.','interior',`<a class="st-button" href="#rental-search">Start search <span aria-hidden="true">↘</span></a>`)
    + section('rental-search',`<div id="rental-search">${rentalSearch()}</div>`,'st-search-section')
    + rail('featured-properties','Featured properties',properties.slice(0,4).map(item=>propertyCard(item)))
    + rail('featured-apartments','Featured apartments',properties.filter(item=>item[4]).slice(0,6).map(item=>propertyCard(item,true)))
    + rail('neighborhoods','Explore by neighborhood',areas.filter((_,i)=>[0,2,3,4,8].includes(i)).map(([name,slug,,asset])=>card(areaUrl(slug),asset,name)),link(neighborhoods,'View all neighborhoods'))
    + boxes('rental-benefits','Make your home here', [['Well-maintained apartments','Discover homes across multiple New York communities.'],['Established local experience','Work with teams based in the city.'],['Clear leasing process','Check the requirements before applying.']])
    + section('rental-panorama',image('street'),'st-panorama')
    + boxes('rental-process','How to rent with Stellar',[['Contact','Ask about the apartment and its current availability.'],['Book a tour','Arrange a visit before applying.'],['Apply','Review the application documents.'],['Sign','Read the lease and ask about any outstanding questions.'],['Move in','Agree on timing with the building team.']])
    + cta('Find your space',searchPath,'Search apartments');
}
function listings() {
  return hero('Rentals','Find an apartment','Explore a snapshot of published listings. Confirm current prices, dates and amenities on the original site.',null)
    + section('listing-filters',rentalSearch(),'st-search-section')
    + section('listing-results',`<div class="st-head-row">${heading('','Apartments')}<p data-result-count aria-live="polite"></p><label>Sort <select data-sort><option value="">Recommended</option><option value="low">Price low to high</option><option value="high">Price high to low</option></select></label><button class="st-button st-mobile-map" type="button" data-show-map aria-expanded="false" aria-controls="listing-map">View map</button></div><div class="st-listing-panes"><aside class="st-listing-sidebar"><label>Property or address<input type="search" data-property-query placeholder="Search an address"></label>${link(official+searchPath,'Search live dates and amenities')}<aside class="st-map st-listing-map" id="listing-map"><p class="st-eyebrow">Across the city</p><div class="st-map-grid">${areas.map(([name,,id])=>`<button type="button" data-area-pin="${id}">${escape(name)}</button>`).join('')}</div></aside></aside><div class="st-grid st-result-grid" data-results>${properties.filter(x=>x[4]).map(item=>propertyCard(item,true)).join('')}</div></div><p data-results-empty hidden>No matching examples. Try a different neighborhood or budget.</p>`, 'st-listing');
}
function directory() {
  return hero('Neighborhoods','Find your place in New York','Explore twelve distinct areas across New York and nearby Westchester.','river')
    + section('neighborhood-map',`${heading('', 'Select a location to explore')}<div class="st-map"><p class="st-eyebrow">New York City and Westchester</p><div class="st-map-grid">${areas.map(([name,slug])=>link(areaUrl(slug),name)).join('')}</div></div>`,'st-map-section')
    + section('neighborhood-directory',`${heading('', 'Explore locations')}<div class="st-grid">${areas.map(([name,slug,,asset,,])=>card(areaUrl(slug),asset,name)).join('')}</div>`)
    + cta('Ready to find home?',searchPath,'Start searching');
}
function neighborhood(area) {
  const [name,,id,asset,intro] = area;
  const stock = properties.filter(item=>areasForProperty(item).includes(name));
  const featured = properties.filter(item=>featuredByArea[name]?.includes(item[2]));
  const units = stock.filter(item=>item[4]);
  return hero('New York neighborhoods',name,intro,asset,link(areaSearch(id),'Explore apartments'))
    + (units.length ? rail('select-apartments',`Select ${name} apartments`,units.map(item=>propertyCard(item,true)),link(areaSearch(id),'Explore all')) : '')
    + split('about-area','Neighborhood profile',`Life in ${name}`,intro,asset)
    + (featured.length ? rail('featured-properties','Featured properties',featured.map(item=>propertyCard(item))) : '')
    + boxes('neighborhood-highlights',`${name} highlights`,[['Food & dining','Explore local restaurants, groceries and neighborhood markets.'],['Transportation','Check MTA or Metro-North routes for the building you are considering.'],['Parks & green space','Look for parks, waterfront paths and open public spaces nearby.'],['Culture & lifestyle','Learn about destinations and events connected to the neighborhood.']])
    + cta('Ready to find home?',searchPath,'Start searching');
}
function property(property) {
  const [name,area,,beds,price,asset] = property;
  const officialProperty = official+propertyUrl(property);
  return hero(area,name,'New York rental property.',asset,link(officialProperty,'Open official listing',' data-actual-unit'))
    + section('apartment-details',`${heading('', 'Available apartments',price ? `Published example: ${beds ? `${beds} bed` : 'Studio'} at ${money(price)}. Confirm pricing and availability on the original site.` : 'Confirm unit details and current availability on the original site.')}${link(officialProperty,'View floor plans and contact the leasing team',' data-actual-unit')}`)
    + split('property-overview',area,`About ${name}`,'Building and interior imagery in this study is illustrative. View the source listing for photographs, amenities and floor plans.',asset,link(officialProperty,'See official building details',' data-actual-unit'))
    + section('property-location',`${heading('', 'Location and leasing hours','The official listing provides the building address, transit, and leasing contact details.')}${link(officialProperty,'View official location',' data-actual-unit')}`)
    + accordion('property-faq',`${name} FAQs`,[['How can I see an apartment?','Check the source listing for current availability and contact the leasing team.'],['Where can I check the lease terms?','Ask the property’s leasing team to verify policies and requirements.']])
    + cta('Explore other apartments',searchPath,'Back to search');
}

function about() {
  return hero('Company','Rooted in New York, built for city life','How a place is designed and managed shapes the day-to-day lives of the people around it.','street')
    + split('company-intro','About', 'Building for New Yorkers', 'Stellar develops, restores and operates commercial and residential properties across the city.','brownstones')
    + boxes('vision-approach','Building for today, planning for tomorrow',[['Our vision','Make spaces that serve people over the long term.'],['Our approach','Put operating and development decisions in conversation.']])
    + section('approach-link',link(`${company}/approach`,'Discover our approach'),'st-inline-action')
    + section('city-panorama',image('river'),'st-panorama')
    + split('founder','Company history','A tribute to our founder','Laurence Gluck founded Stellar Management in 1985. The company’s purpose page includes more about his approach and legacy.','studio',link(`${company}/purpose#story`,'About our founder'),true)
    + section('company-purpose',`${heading('', 'Four decades across New York')}${link(`${company}/purpose`,'Our purpose')}`,'st-statement')
    + capabilityNav() + latestNews() + cta();
}
function approach() {
  return hero('Company','Real estate operations, brought together','Development, leasing and long-term property care inform one another.','tower')
    + split('approach-intro','Approach','Thinking beyond the building','A property’s success also depends on how it serves residents, businesses and the surrounding streets.','interior')
    + boxes('business-approach','Our business approach',[['Vertical integration','Bring operating and investment teams together.'],['Long-term ownership','Plan improvements around the future of each property.'],['Data-led decisions','Combine performance data with knowledge of how the building is used.'],['Resourceful design','Consider how a project can adapt as demands change.']])
    + split('vision','A longer view','Build for today, design for the future','Make decisions that consider both immediate needs and long-term use.','brownstones','',true)+cta();
}
function purpose() {
  return hero('Company','Committed to New York’s real estate needs','Places to live and work are also part of a wider community.','river')
    + split('purpose-intro','Purpose','Exceptional spaces for daily life','The company’s stated purpose links development and ongoing operation with neighborhood needs.','interior')
    + boxes('people-first','Real estate that puts people first',[['Spaces for real life','Create homes and workplaces with everyday use in mind.'],['Accessible housing','Consider financing approaches that can widen access.'],['City collaboration','Work with public and community partners.']])
    + section('purpose-panorama',image('street'),'st-panorama')
    + boxes('values','Our core values',[['People first','Start with the people who use the building.'],['Integrity','Set expectations clearly and follow through.'],['Enduring quality','Choose work that holds up over time.'],['Forward thinking','Be ready for changing needs.']])
    + section('founder',`<div id="story" class="st-split-art">${image('studio')}</div><div class="st-split-copy">${heading('Our founder','Laurence Gluck','Gluck established Stellar Management in 1985. His work shaped the company’s focus on New York apartments and neighborhood investment.')}</div>`,'st-split')
    + textSection('foundation','Community beyond the building','The Gluck Family Foundation supports causes connected to the family and its communities.')
    + cta();
}

const leadership = ['Jeremy Campbell','Barbara Glick','Amanda Gluck','Ryan Jackson','Lyle Kamesaki','Matthew Lembo','Eric Odegaard','Adam Roman','Francine Schiff','Smajlje Srdanovic'];
const teamCategories = [
  ['Accounting',['Mercedes Bodon','Daniel Hamer Jr.','Monica Jimenez','Rohan Lundy','Darlene Romero','Samuel Weiss','Laura Zayas Dominguez']],
  ['Asset Management, Acquisitions, Investments',['Emily Blythe','Zach Frank','Domenick Gioia','Doreen He','James Hotard III','Kyle Leitner','Andrew McNulty','Leal Saada','Ethan Shalam','Kevin Sweeney','Yuncheng Wang']],
  ['Corporate Operations',['Kelly Burgos','Letitia O’Neal','Darlene Porcelli','William Wallace Jr.']],
  ['Development & Construction',['Gianna Arata','Sarah Ellis','William Eng','Karen Hernandez','Brendan Ince','Gzim Lajqi','Matthew Morgan','Benjamin Rubenstein','Inderjeet Singh','Mark Smith']],
];
function team() {
  const person = name=>`<article class="st-person"><div class="st-initial" aria-hidden="true">${escape(name.split(' ').slice(0,2).map(x=>x[0]).join(''))}</div><h3>${escape(name)}</h3></article>`;
  return hero('Company','Meet the people behind Stellar','Teams across investment, development and building operations support the work.','studio')
    + textSection('team-intro','Real estate is about people','The work is shared across teams that see different parts of the same neighborhood firsthand.')
    + section('leadership',`${heading('','Meet our leadership')}<div class="st-people">${leadership.map(person).join('')}</div>`)
    + section('departments',`${heading('','Our team')}<div class="st-teams">${teamCategories.map(([category,members])=>`<details><summary>${escape(category)}</summary><ul>${members.map(name=>`<li>${escape(name)}</li>`).join('')}</ul></details>`).join('')}</div>`)
    + split('building-staff','Building operations','People you meet every day','On-site staff help residents with the practical details of living in a building.','interior')
    + latestNews() + cta('Work with the team','https://stellarmanagement.pinpointhq.com/','View open positions');
}
function careers() {
  return hero('Company','Work in the places that shape New York','Work across properties, projects and the teams that look after them.','studio')
    + split('mentorship','Careers','Learning from people who do the work','The company describes mentoring and development as part of its approach to building careers.','interior')
    + boxes('career-growth','Grow your real estate career',[['Hands-on experience','See how leasing, development and operations fit together.'],['Career advancement','Explore roles as your experience grows.'],['Collaborative work','Work alongside teams with different specialties.']])
    + section('career-panorama',image('tower'),'st-panorama')
    + textSection('career-perspective','The pace of New York real estate','Each project brings together the specific needs of its building, its team and its neighborhood.')
    + cta('Want to join the team?','https://stellarmanagement.pinpointhq.com/','View open positions');
}

const acquisitionFacts = [
  ['Financial expertise','Investing takes an understanding of the building, its capital needs and the surrounding market.'],
  ['Scalable investment','Projects vary from single buildings to larger portfolios.'],
];
function capability(item) {
  const [slug,title,asset,intro] = item;
  const start = hero('Capabilities',title,intro,asset) + split('capability-intro',title,intro,'See how the teams’ work connects on properties across the city.', asset);
  const endings = capabilityNav() + cta('Let’s build the future');
  switch(slug) {
    case 'acquisitions-and-investments':
      return start + textSection('investment-strategy','Building value through strategic acquisitions','Consider what a property could become and what the project would require.') + boxes('financial-approach','Investment and financial expertise',acquisitionFacts) + split('partnerships','Investment','Strategic partnerships','Work with partners whose goals align with the needs of the project.','studio') + endings;
    case 'asset-management':
      return start + boxes('asset-process','How we do it',[['Performance planning','Set clear objectives using building performance.'],['Cross-team collaboration','Share context across operating and investment teams.'],['Resident-centered improvements','Prioritize the ways people use the buildings.'],['Ongoing oversight','Review outcomes and adjust plans.']]) + textSection('asset-vision','Strategic stewardship','Look beyond spreadsheets to the building itself and how its people experience it.') + rail('featured-properties','Featured properties',[propertyCard(properties[11]),propertyCard(properties[3])]) + endings;
    case 'leasing-and-operations':
      return start + boxes('leasing-services','Service at the building level',[['Residential leasing','Support prospective residents throughout the leasing process.'],['Retail and commercial operations','Operate spaces used by businesses and their customers.']]) + split('resident-experience','Leasing','Places to live and work','Look for a home or learn about the next steps.','street',link(searchPath,'Explore availabilities')) + endings;
    case 'development-and-construction':
      return start + textSection('delivery','From concept to completion','Coordinate early planning and the work on site.') + rail('featured-properties','Featured properties',[propertyCard(properties[11])]) + split('development-planning','Construction','From insight to delivery','Consider the setting, the existing buildings and how new work will be used.','street') + endings;
    default:
      return start + boxes('affordable-overview','Housing accessibility',[['Preservation','Look for ways to protect affordable housing in existing buildings.'],['Development','Use financing and partnerships to deliver more homes.']]) + split('affordable-commitment','Housing','A long-term commitment','Combine property operations and development with the needs of local communities.','brownstones') + textSection('affordable-solutions','Options for affordable living','Direct inquiries about eligibility and available homes to the official channels.') + endings;
  }
}
function newsPage() {
  const years = [...new Set(news.map(row=>row[4]))].sort().reverse();
  return hero('Company','Latest company news and insights','Recent coverage, project announcements and company updates.',null)
    + section('news-index',`<div class="st-head-row">${heading('','News & insights')}<label>Filter by year <select data-news-filter><option value="">All time</option>${years.map(year=>`<option>${year}</option>`).join('')}</select></label></div><div class="st-grid" data-news-items>${news.map((item,index)=>newsCard(item,` data-news-year="${item[4]}"${index>4?' hidden':''}`)).join('')}</div><div class="st-head-row st-news-actions">${link(contact+'?service=Press+Inquiries','Press inquiries')}<button class="st-button" data-load-news type="button">Load more</button></div>`)
    + cta();
}
function newsArticle(row) {
  const [,,outlet,title,year,asset,text,articleUrl] = row;
  return hero(`${outlet} · ${year}`,title,'',asset)
    + section('news-detail',`<p class="st-copy">${escape(text)}</p><div class="st-article-actions">${link(articleUrl || official+newsUrl(row),'Read original article')}${link(contact+'?service=Press+Inquiries','Contact for press inquiries')}${link(newsBase,'Back to news')}<button class="st-button" type="button" data-share>Copy article link</button><span class="st-share-status" role="status"></span></div>`)
    + cta();
}

const questions = [
  ['Who manages the building?','Check the contact details on the official property page for its on-site team.'],
  ['Are pets allowed?','Pet terms vary by building. Confirm the current rules with the leasing office.'],
  ['How does the application work?','Select a home and review the documents and instructions linked by the building’s leasing team.'],
  ['Which payment methods are accepted?','Ask the leasing office about application payments. Residents can use the official payment portal.'],
  ['How do I report a maintenance issue?','Use the maintenance link in the resident portal.'],
  ['How are apartments prepared between residents?','Ask the leasing team about inspection and cleaning before move-in.'],
  ['What happens before signing?','Review the contract, deposit details and any move-in requirements.'],
  ['How do I schedule a move-in?','Coordinate the date and access with building staff after signing.'],
];
function rentalGuide() {
  return hero('Rentals','Rental guide','What to check before applying or moving into a New York apartment.','interior')
    + boxes('application','Application requirements',[['Identity and contact information','Have current identification and basic contact details available.'],['Work and income','Check which income and employment documents the leasing team asks for.'],['Rental history','Prepare previous addresses and any landlord information required.']])
    + accordion('leasing-details','Leasing details',['Application fee','Income requirements','Guarantors','Application timeline','Credit guidelines','Lease signing','Security deposit','Direct leasing','Payment requirements','Resident referral program'].map(name=>[name,'See the official rental guide for current terms and confirm any building-specific details with the leasing team.']))
    + section('rental-disclaimer', heading('','Disclaimer','This study does not set application terms. For requirements and obligations, refer to the official site.'))
    + accordion('rental-faq','FAQs',questions) + cta('Ready to find home?',searchPath,'Start searching');
}
function portal() {
  return hero('Residents','Residential portal','Use the original service for your building. This study does not collect account details.','interior')
    + section('portal-services',`<div class="st-grid st-grid--text"><article>${heading('','Online payment','Access the original payment service.')}${link('https://www.clickpay.com/custom/stellar/login.html','Make payment')}</article><article>${heading('','Maintenance requests','Open the official resident-services portal.')}${link('https://stellarmanagement.securecafe.com/residentservices/apartmentsforrent/userlogin.aspx','Make request')}<details><summary>How to log in</summary><p>Use the account instructions provided by your building. Contact the management office for help with your access.</p></details></article></div>`);
}
function contactPage() {
  const services = ['Corporate Inquiries','Careers/HR','Resident Services','Acquisitions','Retail Leasing','Press Inquiries','Other'];
  return section('contact-form',`<div class="st-split-copy"><p class="st-eyebrow">Contact</p><h1>Let’s get in touch</h1><address>44 W 28th St, 6th Floor<br>New York, NY 10001</address>${link('https://maps.app.goo.gl/g7SyhaTez6vyCkgZA','Open map')}<p><a href="tel:+12124060030">+1 212 406 0030</a></p></div><form class="st-contact-form" data-contact-preview><label>Name<input autocomplete="name"></label><label>Email<input type="email" autocomplete="email"></label><label>Phone<input type="tel" autocomplete="tel"></label>${select('service','Service',[['','Select service'],...services.map(service=>[service,service])])}<label>Message<textarea rows="4"></textarea></label><p>No messages are sent from this study. The official form opens in a separate tab.</p><button type="submit" class="st-button">Open official contact form</button></form>`,'st-contact');
}
const legal = {
  '/legal/terms':['Terms & conditions','Website terms of use','Review the official terms for conditions of use and the handling of content and links.'],
  '/legal/privacy-policy':['Privacy policy','Personal information','Read the official notice for information about data collection, use and privacy rights.'],
  '/legal/credits':['The team','Website credits','The original site lists Silver Creative Group, CTC Creative and Talking Box DMG.'],
  '/legal/dhr-notice':['Reasonable accommodations','Housing accommodation notice','Read the official notice for requests and contact details regarding reasonable accommodations.'],
};
function legalPage(path) {
  const [title, topic, copy] = legal[path];
  const credits = path.endsWith('credits') ? `<div class="st-related">${link('https://www.silvercreativegroup.com','Silver Creative Group')}${link('https://www.ctccreative.com/','CTC Creative')}${link('https://talkingboxdmg.com/aboutus/aboutus/about-matt.html','Talking Box DMG')}</div>` : '';
  return hero('Site information',title,'',null) + section('legal-copy',`${heading('',topic,copy)}${credits}${link(official+path,'Read original')}`) + (path.endsWith('terms') || path.endsWith('privacy-policy') ? cta('Let’s build the future') : '');
}

const pages = {
  '/availabilities': ['Availabilities',availability],
  [searchPath]: ['Apartment listings',listings],
  [neighborhoods]: ['Neighborhoods',directory],
  [contact]: ['Contact',contactPage],
  [`${base}/rental-guide`]: ['Rental guide',rentalGuide],
  '/resident-portal': ['Residential portal',portal],
  [`${company}/about`]: ['About',about],
  [`${company}/purpose`]: ['Purpose',purpose],
  [`${company}/approach`]: ['Approach',approach],
  [`${company}/team`]: ['Team',team],
  [`${company}/careers`]: ['Careers',careers],
  [newsBase]: ['News',newsPage],
  ...Object.fromEntries(areas.map(area=>[areaUrl(area[1]),[area[0],()=>neighborhood(area)]])),
  ...Object.fromEntries(properties.map(item=>[propertyUrl(item),[item[0],()=>property(item)]])),
  ...Object.fromEntries(capabilities.map(item=>[`${company}/capabilities/${item[0]}`,[item[1],()=>capability(item)]])),
  ...Object.fromEntries(news.map(row=>[newsUrl(row),[row[3],()=>newsArticle(row)]])),
  ...Object.fromEntries(Object.keys(legal).map(path=>[path,[legal[path][0],()=>legalPage(path)]])),
};
const normalizedPaths = new Map(Object.keys(pages).map(path=>[path.toLowerCase(),path]));
export const secondaryRoutes = Object.keys(pages);

export function renderSecondary(path) {
  const pathname = path.split(/[?#]/,1)[0].replace(/\/+$/,'') || '/';
  const route = normalizedPaths.get(pathname.toLowerCase());
  if(!route) return null;
  const [title, render] = pages[route];
  return { title, html: `<div class="st-page" data-secondary-page="${escape(route)}">${render()}</div>` };
}

function filterListings(form, results, current, sort) {
  const configuredArea = areas.find(area=>String(area[2])===form.elements.neighborhoods.value)?.[0];
  const bedrooms = form.elements.beds.value;
  const minPrice = Number(form.elements.priceFrom.value);
  const maxPrice = Number(form.elements.priceTo.value);
  const query = current.querySelector('[data-property-query]').value.toLowerCase().trim();
  const children = [...results.querySelectorAll('[data-property]')];
  const cards = children.sort((a,b)=>{
    if (sort.value==='low') return Number(a.dataset.price)-Number(b.dataset.price);
    if (sort.value==='high') return Number(b.dataset.price)-Number(a.dataset.price);
    return Number(a.dataset.order)-Number(b.dataset.order);
  });
  let count = 0;
  for (const card of cards) {
    const included = (!configuredArea || card.dataset.area.split('|').includes(configuredArea))
      && (!bedrooms || card.dataset.beds===bedrooms)
      && (!minPrice || Number(card.dataset.price)>=minPrice)
      && (!maxPrice || Number(card.dataset.price)<=maxPrice);
    const matches = included && (!query || card.querySelector('h3').textContent.toLowerCase().includes(query));
    card.hidden = !matches;
    count += Number(matches);
    results.append(card);
  }
  current.querySelector('[data-result-count]').textContent = `${count} ${count===1 ? 'property' : 'properties'}`;
  current.querySelector('[data-results-empty]').hidden = count>0;
}

export function connectSecondary() {
  const current = document.querySelector('[data-secondary-page]');
  if (!current) return;
  const signal = new AbortController();
  const on = (element,event,callback)=>element.addEventListener(event,callback,{signal:signal.signal});
  current.querySelectorAll('[data-rail]').forEach(button=>on(button,'click',()=>{
    const rail = button.closest('.st-collection').querySelector('.st-rail');
    const cardWidth = rail.firstElementChild.getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(rail).columnGap);
    rail.scrollBy({left:Number(button.dataset.rail)*(cardWidth+gap),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }));
  const search = current.querySelector('[data-rental-search]');
  const results = current.querySelector('[data-results]');
  const params = new URLSearchParams(location.search);
  if(search && results) {
    for(const key of ['neighborhoods','beds','priceFrom','priceTo']) if(params.has(key)) search.elements[key].value=params.get(key);
    const sort = current.querySelector('[data-sort]');
    [...results.children].forEach((child,index)=>{child.dataset.order=index;});
    const apply = ()=>filterListings(search,results,current,sort);
    on(search,'submit',event=>{event.preventDefault(); apply();});
    on(search,'reset',()=>requestAnimationFrame(apply));
    on(sort,'change',apply);
    on(current.querySelector('[data-property-query]'),'input',apply);
    const mapToggle = current.querySelector('[data-show-map]');
    const map = current.querySelector('#listing-map');
    on(mapToggle,'click',()=>{
      const open = mapToggle.getAttribute('aria-expanded')==='false';
      mapToggle.setAttribute('aria-expanded',String(open));
      mapToggle.textContent = open ? 'Hide map' : 'View map';
      map.classList.toggle('is-open',open);
    });
    current.querySelectorAll('[data-area-pin]').forEach(pin=>on(pin,'click',()=>{
      search.elements.neighborhoods.value=pin.dataset.areaPin;
      current.querySelectorAll('[data-area-pin]').forEach(other=>other.setAttribute('aria-pressed',String(other===pin)));
      apply();
    }));
    apply();
  }
  if(/^\d+$/.test(params.get('unit')||'')) {
    current.querySelectorAll('[data-actual-unit]').forEach(a=>{
      const href = new URL(a.href);
      href.searchParams.set('unit',params.get('unit'));
      a.href = href.href;
    });
  }
  const loadNews = current.querySelector('[data-load-news]');
  if(loadNews) {
    const filter = current.querySelector('[data-news-filter]');
    const articles = [...current.querySelectorAll('[data-news-year]')];
    let limit=5;
    const update=()=>{
      const matching = articles.filter(article=>!filter.value||article.dataset.newsYear===filter.value);
      for (const article of articles) article.hidden = !matching.slice(0,limit).includes(article);
      loadNews.hidden = matching.length<=limit;
    };
    on(filter,'change',()=>{limit=5; update();});
    on(loadNews,'click',()=>{limit+=5; update();});
    update();
  }
  const contact = current.querySelector('[data-contact-preview]');
  if(contact) {
    contact.elements.service.value=params.get('service')||'';
    on(contact,'submit',event=>{
      event.preventDefault();
      const url=new URL('/no-fee-NYC-rentals/contact',official);
      if(contact.elements.service.value) url.searchParams.set('service',contact.elements.service.value);
      window.open(url.href,'_blank','noopener,noreferrer');
    });
  }
  const share = current.querySelector('[data-share]');
  if(share) on(share,'click',async()=>{
    const status=current.querySelector('.st-share-status');
    try {await navigator.clipboard.writeText(location.href); status.textContent='Link copied.';}
    catch {status.textContent='Copy the address from your browser.';}
  });
  return ()=>signal.abort();
}
