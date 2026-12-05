import catalog from "./catalog.json" with { type: "json" };
const residencesPath = '/en/residences';
const businessPath = '/en/retail-spaces';
const official = 'https://belgradearbor.rs';
const records = Object.entries(catalog);
const groups = {
  [residencesPath]: records.filter(([path]) => path.startsWith(residencesPath + '/')),
  [businessPath]: records.filter(([path]) => path.startsWith(businessPath + '/')),
};
const number = new Intl.NumberFormat('en', { maximumFractionDigits: 2 });
const area = size => number.format(size) + ' m²';
const esc = value => String(value).replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;',
})[char]);
const floorLabel = floor => floor === 0 ? 'Ground floor' : 'Floor ' + floor;
const kind = unit => unit.rooms ? unit.rooms + ' rooms' : unit.type === 'retail' ? 'Retail' : 'Office';
const btn = (path, label, cls = '') => `<a class="ba-action ${cls}" href="${esc(path)}">${esc(label)} <span class="ba-arrow" aria-hidden="true"></span></a>`;
const header = (label, title, deck = '') => `<header class="ba-page-head"><p class="ba-kicker">${label}</p><h1>${title}</h1>${deck ? '<p class="ba-lead">' + deck + '</p>' : ''}</header>`;
const definition = (term, text) => `<div><dt>${esc(term)}</dt><dd>${esc(text)}</dd></div>`;
const chip = (value, label) => `<button type="button" class="ba-chip" data-value="${value}" aria-pressed="${value === ''}">${label}</button>`;
const status = 'Source catalogue snapshot. For current availability, contact the project team.';
const categories = {
  [residencesPath]: [['','All'],['1','1 room'],['1.5','1.5 rooms'],['2','2 rooms'],['2.5','2.5 rooms'],['3','3 rooms'],['4','4 rooms']],
  [businessPath]: [['','All'],['office','Offices'],['retail','Retail']],
};

function diagram(name, view = 'card', variant = 0) {
  const lineA = 26 + variant % 4 * 5;
  const lineB = 86 + variant % 5 * 7;
  let art = `<path d="M18 26H${lineB}V19H199V139H147V151H18Z M${lineA} 26V151 M${lineA} 89H199 M147 89V139 M${lineB} 26V89 M92 89V151"/><path class="ba-diagram-accent" d="M18 129H${lineA} M${lineA} 151H92 M147 19H199"/>`;
  if (view === 'floor') art = '<path d="M20 32H202V133H20Z M20 62H202 M20 105H202 M57 32V62 M102 32V62 M153 32V62 M59 105V133 M111 105V133 M157 105V133"/><path class="ba-diagram-accent" d="M20 32H57V62H20Z"/>';
  if (view === 'volume') art = '<path d="M20 62 112 15 199 60 108 107Z M20 62V116L108 161 199 113V60 M108 107V161 M63 40 152 84V137 M65 86V139 M19 80 109 125 199 78 M19 99 109 143 199 95"/><path class="ba-diagram-accent" d="M20 62 112 15 199 60 108 107Z"/>';
  return `<svg class="ba-diagram" viewBox="0 0 220 172" role="img" aria-label="${esc(name)}. Illustrative diagram"><defs><pattern id="ba-grid-${view}-${variant}" width="11" height="11" patternUnits="userSpaceOnUse"><path d="M11 0H0V11"/></pattern></defs><rect width="220" height="172" class="ba-diagram-grid" fill="url(#ba-grid-${view}-${variant})"/><g>${art}</g></svg>`;
}

function card(path, unit, index, filtering = false) {
  const tags = filtering ? `data-catalog-card data-category="${unit.rooms || unit.type}" data-wing="${unit.letter || ''}" data-size="${unit.size}" data-garden="${!!unit.garden}" data-balcony="${!!unit.balcony}" ${index >= 12 ? 'hidden' : ''}` : '';
  return `<article class="ba-unit" ${tags}><a href="${path}">
    <div class="ba-unit-visual">${diagram(unit.name, 'card', index)}${unit.soldOut ? '<span class="ba-unit-tag">Sold</span>' : ''}</div>
    <div class="ba-unit-body"><h3>${esc(unit.name)}</h3><p>${area(unit.size)} <span>·</span> ${kind(unit)} <span>·</span> ${floorLabel(unit.floor)}</p><strong>View space <span class="ba-arrow" aria-hidden="true"></span></strong></div></a></article>`;
}

function listing(path) {
  const isHome = path === residencesPath;
  const units = groups[path];
  const title = isHome ? 'Residences' : 'Business spaces';
  const sizes = units.map(([, row]) => row.size);
  const min = Math.floor(Math.min(...sizes));
  const max = Math.ceil(Math.max(...sizes));
  const wings = isHome ? ['A','B'] : ['A','B','V'];
  return {title,html: `
    ${header('Property index', title, isHome ? 'Explore the homes by room count, area and outdoor space.' : 'Browse offices and retail spaces by type, area and wing.')}
    <div class="ba-catalog" data-catalog>
      <form class="ba-filter" aria-label="Property filters">
        <fieldset data-categories><legend>${isHome ? 'Room count' : 'Space type'}</legend><div class="ba-chips">${categories[path].map(args => chip(...args)).join('')}</div></fieldset>
        <fieldset class="ba-area"><legend>Area (m²)</legend><div class="ba-area-inputs">
          <label>Minimum <input aria-label="Minimum area" type="number" data-area-min min="${min}" max="${max}" value="${min}"></label>
          <label>Maximum <input aria-label="Maximum area" type="number" data-area-max min="${min}" max="${max}" value="${max}"></label>
        </div>
        <div class="ba-area-sliders"><input aria-label="Minimum area slider" type="range" data-range-min min="${min}" max="${max}" value="${min}"><input aria-label="Maximum area slider" type="range" data-range-max min="${min}" max="${max}" value="${max}"></div></fieldset>
        ${isHome ? '<fieldset><legend>Outdoor space</legend><div class="ba-checks"><label><input data-check type="checkbox" name="garden"> Garden</label><label><input data-check type="checkbox" name="balcony"> Balcony</label></div></fieldset>' : ''}
        <fieldset><legend>Wing</legend><div class="ba-checks">${wings.map(wing => `<label><input data-wing-choice type="checkbox" value="${wing}"> ${wing}</label>`).join('')}</div></fieldset>
        <button type="reset" class="ba-link-button">Reset filters</button>
      </form>
      <section class="ba-catalog-results" aria-label="Matching properties">
        <p class="ba-count" data-catalog-count aria-live="polite">Showing 12 of ${units.length} spaces</p>
        <div class="ba-unit-grid">${units.map(([url, unit], index) => card(url, unit, index, true)).join('')}</div>
        <button class="ba-action ba-more" data-load type="button">Show more spaces <span aria-hidden="true">↓</span></button>
        <p class="ba-caption">${status}</p>
      </section>
    </div>`};
}

const roomNames = {
  entrance: 'Entrance', laundry: 'Laundry', bathroom1: 'Bathroom', kitchen: 'Kitchen',
  terrace: 'Terrace', livingDining: 'Living and dining', hallway1: 'Hallway', bedroom1: 'Bedroom 1',
  toilet: 'WC', masterBedroom: 'Main bedroom', masterTerrace: 'Main bedroom terrace',
  bedroom2: 'Bedroom 2', gardenTerrace: 'Garden terrace', bedroom3: 'Bedroom 3',
  livingRoom: 'Living room', bedroomTerrace: 'Bedroom terrace', hallway2: 'Second hallway',
  bedroomsTerrace: 'Shared bedroom terrace',
};

function details(path, unit) {
  const isHome = path.startsWith(residencesPath + '/');
  const group = isHome ? residencesPath : businessPath;
  const all = groups[group];
  const index = all.findIndex(([url]) => url === path);
  const family = all.filter(([, item]) => item.floor === unit.floor);
  const rail = family.concat(all.filter(([,item]) => item.floor !== unit.floor)).slice(0,10);
  const views = [isHome && ['volume','3D'], ['layout','Layout'], ['floor','Floor']].filter(Boolean);
  const contact = isHome ? '/en/contact' : '/en/contact?tab=business';
  const lens = isHome ? ['Living and dining','Kitchen','Bedroom','Terrace'] : ['Street approach','Work area','Building floor'];
  return {title: unit.name,html:`
    <a class="ba-back" href="${group}">← ${isHome ? 'All residences' : 'All business spaces'}</a>
    <div class="ba-detail-grid">
      <section>
        ${header(isHome ? 'Residence details' : 'Business space details', esc(unit.name))}
        <dl class="ba-facts">
          ${definition('Area',area(unit.size))}${definition('Type',kind(unit))}
          ${definition('Level',floorLabel(unit.floor))}${unit.letter ? definition('Wing',unit.letter) : ''}
          ${unit.soldOut ? definition('Catalogue status','Sold') : ''}
          ${unit.balcony ? definition('Outdoor space','Balcony') : ''}
          ${unit.garden ? definition('Outdoor space','Garden') : ''}
        </dl>
        ${unit.roomSizes ? `<details class="ba-rooms"><summary>Room areas</summary><dl>${Object.entries(unit.roomSizes).map(([name,size])=>definition(roomNames[name] || name,area(size))).join('')}</dl></details>` : ''}
        <div class="ba-controls">${btn(contact,'Submit a request')}<button class="ba-action ba-ghost" type="button" data-share>Share</button></div>
        <p class="ba-caption" data-share-status aria-live="polite"></p>
        <p class="ba-caption">${status}</p>
      </section>
      <section class="ba-viewer" aria-label="Plans and diagrams" data-panels>
        <div role="tablist" aria-label="Drawing type" class="ba-chips">
          ${views.map(([view,label],i) => `<button id="tab-${view}" role="tab" type="button" aria-controls="view-${view}" aria-selected="${!i}" tabindex="${i ? '-1' : '0'}">${label}</button>`).join('')}
        </div>
        ${views.map(([view,label],i) => `<figure role="tabpanel" id="view-${view}" aria-labelledby="tab-${view}" ${i ? 'hidden' : ''}>${diagram(unit.name,view,index)}<figcaption>${label} study for ${esc(unit.name)}. Illustrative, with no surveyed dimensions or orientation.</figcaption></figure>`).join('')}
        ${btn(official + path, 'View official drawings', 'ba-ghost')}
      </section>
    </div>
    <section class="ba-related" data-gallery><p class="ba-kicker">Visual studies</p><h2>Gallery</h2>
      <div class="ba-gallery-frame">
        ${lens.map((label,i) => `<figure ${i ? 'hidden' : ''}>${diagram(label,i % 2 === 0 ? 'volume' : 'layout',index + 500+i)}<figcaption>${label} · original diagram study</figcaption></figure>`).join('')}
      </div>
      <div class="ba-gallery-nav"><button class="ba-chip" type="button" data-step="-1" aria-label="Previous gallery image">←</button>
      <span data-gallery-count aria-live="polite">1 / ${lens.length}</span><button class="ba-chip" type="button" data-step="1" aria-label="Next gallery image">→</button></div>
    </section>
    <section class="ba-related">
      <div class="ba-between"><div><p class="ba-kicker">Property index</p><h2>Related spaces</h2></div>${btn(group,'See all','ba-ghost')}</div>
      <div class="ba-unit-rail">${rail.map(([url,item],i) => card(url,item,index + 1000 + i)).join('')}</div>
      ${btn(group,'See more','ba-ghost')}
    </section>`};
}

const faqEntries = [
  ['Where is the development?', 'The address is Bulevar heroja sa Košara 13 in New Belgrade, near Tošin bunar and Omladinskih brigada. Airport City and Savremena Primary School are nearby.'],
  ['What are the transport connections?', 'The developer lists Tošin bunar railway station at about 300 metres and Novi Beograd station at around one kilometre. The E-75 and the bridge at Ada provide road connections.'],
  ['When is it expected to be finished?', 'The developer lists summer 2029 as the planned completion and move-in period. The scheme is scheduled as one construction phase. <a href="https://belgradearbor.rs/pdf/gradjevinska-dozvola.pdf">Official building permit</a>.'],
  ['How are the buildings organised?', 'Three wings (A, B and V) contain the homes and business spaces. Residential and office circulation is separated, with its own entrances and lifts. A and B each contain 104 homes.'],
  ['Which way do the spaces face?', 'Homes mainly face south. Some face east or west, and corner homes may admit daylight from three sides. The offices face north. Ground-level retail units are on the south side.'],
  ['What glazing is planned?', 'The apartment specification lists triple-glazed windows with gas-filled gaps between panes to improve insulation from both temperatures and outside noise.'],
  ['What sizes and layouts are listed?', 'The catalogue includes homes in six room-count categories, ranging from one to four, including the two half-room categories. See the <a href="/en/residences">residences index</a> for the measurements of each unit.'],
  ['What funding options are listed?', 'The developer describes funding from personal funds, a mortgage, or a combination. Milestone payments are available, and terms vary with the financing method.'],
  ['How do milestone payments for cash purchases work?', 'The published schedule lists 20% at the preliminary contract, 20% at the ground-level slab, 20% at structural-frame completion, 30% when construction reaches 80%, and 10% at technical inspection. Confirm current terms with the sales team.'],
  ['What schedule is listed for a mortgage?', 'The standard schedule described by the developer is 20% at the preliminary contract and the other 80% at 80% construction completion, subject to lender approval and disbursement conditions.'],
  ['What does the AikBank arrangement offer?', 'The developer says qualified buyers can apply for early-stage mortgage financing through AikBank, with eligibility and amounts determined by the bank.'],
  ['Does a home purchase require a parking space?', 'Parking is optional. The project lists 611 spaces over three underground levels, including spaces with electrical provision for EV charging.'],
];

function faq() {
  return {title:'Frequently asked questions',html:`
    ${header('Project information','Frequently asked questions','Location, construction, specifications and purchase terms.')}
    <div class="ba-faq">${faqEntries.map(([question,answer]) => `<details name="ba-faq"><summary>${question}</summary><p>${answer}</p></details>`).join('')}</div>`};
}

const textInput = (name, label, type = 'text', autocomplete = 'off') => `<label>${label}<input type="${type}" name="${name}" autocomplete="${autocomplete}" required></label>`;
const telephone = textInput('phone','Phone','tel','tel');
const email = textInput('email','Email','email','email');
const names = textInput('firstName','First name','text','given-name') + textInput('lastName','Last name','text','family-name');
const contactTabs = [
  ['request','Request',names + email + telephone,'Submit a request'],
  ['callback','Callback',names + telephone + `<label>Call time<select name="time" required>${['9:00 – 12:00','12:00 – 15:00','15:00 – 18:00','18:00 – 21:00'].map(slot => `<option>${slot}</option>`).join('')}</select></label>`,'Request a callback'],
  ['business','Business',textInput('fullName','Full name','text','name') + textInput('company','Company name','text','organization') + email + telephone,'Submit a request'],
];

function contact() {
  return {title:'Contact',html:`
    ${header('Contact','Submit a request')}
    <div class="ba-contact" data-panels data-contact>
      <div class="ba-contact-intro"><p class="ba-kicker">Sales enquiries</p><h2>Talk through the details.</h2><p>Bulevar heroja sa Košara 13<br>New Belgrade, Serbia</p><a href="tel:+38169684444">+381 69 68 44 44</a></div>
      <div class="ba-contact-forms">
        <div class="ba-chips" role="tablist" aria-label="Inquiry type">
          ${contactTabs.map(([name,label],i) => `<button type="button" role="tab" id="tab-${name}" aria-controls="contact-${name}" aria-selected="${!i}" tabindex="${i ? '-1' : '0'}">${label}</button>`).join('')}
        </div>
        ${contactTabs.map(([name,,fields,label],i) => `<section role="tabpanel" id="contact-${name}" aria-labelledby="tab-${name}" ${i ? 'hidden' : ''}><form data-demo-form>
          <div class="ba-form-grid">${fields}</div>
          <div class="ba-form-consent">
            <label><input type="checkbox" name="privacy" required> <span>I have read the <a href="/en/privacy-policy">privacy information</a>.</span></label>
            <label><input type="checkbox" name="group"> Keep me informed about other Perose Property Group projects.</label>
            <label><input type="checkbox" name="messaging"> Allow notices by WhatsApp or Viber.</label>
          </div>
          <button type="submit" class="ba-action">${label} <span class="ba-arrow" aria-hidden="true"></span></button>
          <p class="ba-caption" data-form-status aria-live="polite">This form is a local demonstration. For direct inquiries, use the sales number.</p>
        </form></section>`).join('')}
      </div>
    </div>`};
}

function business() {
  return {title:'Business spaces',html:`
    ${header('Office and retail','Room to do business.','Commercial spaces at Belgrade Arbor in New Belgrade.')}
    <div class="ba-editorial">
      <section class="ba-editorial-pair"><div><p class="ba-kicker">01 / Offices</p><h2>A workplace with an address of its own.</h2><p>Offices are arranged within the mixed-use development, with access independent of the residential wings.</p></div><div class="ba-editorial-visual">${diagram('An office building volume', 'volume', 2)}</div></section>
      <section class="ba-editorial-pair"><div class="ba-editorial-visual">${diagram('Workplace organisation', 'layout', 3)}</div><div><p class="ba-kicker">02 / Architecture</p><h2>Contemporary spaces for a working day.</h2><p>Explore the business wing layouts and the areas of individual spaces.</p>${btn(official + '/en/business','Official project film','ba-ghost')}</div></section>
      <section class="ba-business-action"><div><p class="ba-kicker">03 / Available space</p><h2>Compare offices and retail spaces.</h2></div><div class="ba-controls">${btn(businessPath + '?type=office','Offices','ba-ghost')}${btn(businessPath + '?type=retail','Retail','ba-ghost')}${btn(official + '/pdf/ba-pp-brosura-eng.pdf','Official brochure','ba-ghost')}${btn('/en/contact?tab=business','Inquire')}</div></section>
      <section class="ba-editorial-pair"><div><p class="ba-kicker">04 / Retail</p><h2>Daily stops on the ground floor.</h2><p>Retail units are at street level within the development. Open the catalogue to compare their areas.</p>${btn(businessPath,'Explore spaces')}</div><div class="ba-editorial-visual">${diagram('Street-level volume', 'volume', 4)}</div></section>
    </div>`};
}

const investorProjects = [
  ['Belgrade Arbor','New Belgrade','Residential and commercial development in New Belgrade.'],
  ['AD Residence','Zemun, Belgrade','A residential and commercial complex in Zemun.'],
  ['Harmony Homes','Kragujevac','Two residential buildings near Gavrila Principa and Daničićeva.'],
  ['Stari Mlin','Kragujevac','A mixed-use project on the former mill site.'],
  ['Old City Residence','Kragujevac','A planned mixed-use scheme in the city.'],
  ['Red Cross Center','Kragujevac','A purpose-built space for the local Red Cross organisation.'],
];

function investor() {
  return {title:'About the investor',html:`
    ${header('Development team','About the investor','Perose Property Group develops and manages residential and commercial property in Serbia.')}
    <section class="ba-editorial-pair"><div><p class="ba-kicker">Development approach</p><h2>Places for living and working.</h2><p>The portfolio combines housing, commercial property and facilities serving the community.</p></div><div class="ba-editorial-visual">${diagram('Development portfolio study','volume',5)}</div></section>
    <section class="ba-related"><p class="ba-kicker">Portfolio</p><h2>Selected projects</h2><div class="ba-projects">
      ${investorProjects.map(([name,place,desc],i) => `<article><div class="ba-editorial-visual">${diagram(name,'volume',i+10)}</div><div><p class="ba-kicker">${place}</p><h3>${name}</h3><p>${desc}</p></div></article>`).join('')}
    </div></section>
    <section class="ba-business-action"><div><p class="ba-kicker">Project team</p><h2>Contact the developer.</h2></div>${btn('/en/contact?tab=business','Contact us')}</section>`};
}

const policyTopics = [
  ['Controller and contact information', 'How to reach the organisation responsible for the project’s collection and handling of personal data.'],
  ['Scope of the policy', 'The people and activities covered by the original website’s privacy notice.'],
  ['Personal information covered', 'The notice covers website visitors, marketing contacts, real-estate buyers, information provided through other interactions, and social-media users.'],
  ['Who can access the information', 'The notice explains who may receive personal information and the conditions for access.'],
  ['International transfers', 'The section addresses transfers of personal information across jurisdictions.'],
  ['Safeguards and retention', 'The notice discusses information security and how long data is held.'],
  ['Personal information rights', 'Access, correction, completion, deletion, restriction, portability, withdrawal of consent, objection and contacting the Serbian supervisory authority.'],
  ['Changes to the notice', 'The official site describes how its published privacy information is maintained.'],
];

function privacy() {
  return {title:'Privacy information',html:`
    ${header('Project information','Privacy information','A subject index for the developer’s published privacy notice.')}
    <section class="ba-policy">${policyTopics.map(([topic,desc])=>`<article><h2>${topic}</h2><p>${desc}</p></article>`).join('')}
      <div class="ba-controls">${btn(official + '/en/privacy-policy','Read the official notice')}${btn('https://www.poverenik.rs/','Serbian supervisory authority','ba-ghost')}</div>
    </section>`};
}

function experience() {
  return {title:'3D experience',html:`
    ${header('Building explorer','Explore in 3D','An interactive architectural study of the three wings. Drag to orbit. Use the controls to view catalogue units.')}
    <section class="ba-experience" data-experience>
      <div class="ba-scene" aria-label="Rotatable building study" data-scene tabindex="0"></div>
      <div class="ba-selected-fact" data-selected-space hidden></div>
      <p class="ba-caption" data-scene-status>Building geometry is illustrative. Catalogue links identify actual published units.</p>
      <div class="ba-experience-controls">
        <label>Properties <select data-view><option value="project">Whole project</option><option value="residences">Residences</option><option value="retail-spaces">Business</option></select></label>
        <button type="button" class="ba-chip" data-open-explorer>Filter</button>
        <label class="ba-time">Time of day <output data-time-output>10:00</output><input data-time aria-label="Time of day" type="range" min="300" max="1200" step="15" value="600"></label>
        <button type="button" class="ba-chip" data-reset-view>Reset view</button>
      </div>
      <fieldset class="ba-camera-views"><legend>View angle</legend>
        ${Array.from({length:12},(_,index) => `<button type="button" class="ba-chip" aria-label="View angle ${index+1}" aria-pressed="${index === 3}" data-camera="${index}">${String(index+1).padStart(2,'0')}</button>`).join('')}
      </fieldset>
      <dialog class="ba-explorer-dialog" data-explorer-filter>
        <form method="dialog" class="ba-explorer-form"><div class="ba-between"><h2>Filter spaces</h2><button value="close" class="ba-chip">Close</button></div>
          <label>Wing <select data-explore-wing><option value="">All</option><option>A</option><option>B</option><option>V</option></select></label>
          <label>Floor <select data-explore-floor><option value="">All</option>${Array.from({length:8},(_,floor)=>`<option value="${floor}">${floorLabel(floor)}</option>`).join('')}</select></label>
          <label>Minimum area (m²) <input type="number" min="0" data-explore-area value="0"></label>
          <label>Maximum area (m²) <input type="number" min="0" placeholder="Any size" data-explore-maximum></label>
          <div class="ba-checks"><label><input type="checkbox" data-explore-feature value="garden"> Garden</label><label><input type="checkbox" data-explore-feature value="balcony"> Balcony</label></div>
          <label>Space type <select data-explore-type><option value="">All</option><option value="1">1 room</option><option value="1.5">1.5 rooms</option><option value="2">2 rooms</option><option value="2.5">2.5 rooms</option><option value="3">3 rooms</option><option value="4">4 rooms</option><option value="office">Offices</option><option value="retail">Retail</option></select></label>
          <div class="ba-controls"><button type="reset" class="ba-chip">Reset filters</button><button class="ba-action" value="apply">View results</button></div>
        </form>
      </dialog>
      <section class="ba-explore-results" data-explore-results><h2>Explore by wing</h2><p data-explore-count aria-live="polite"></p><div data-explore-list></div></section>
    </section>`};
}

const standardPages = {
  '/en/3d': experience,
  [residencesPath]: () => listing(residencesPath),
  [businessPath]: () => listing(businessPath),
  '/en/business': business,
  '/en/contact': contact,
  '/en/faq': faq,
  '/en/about-the-investor': investor,
  '/en/privacy-policy': privacy,
};

export const secondaryRoutes = [...Object.keys(standardPages), ...Object.keys(catalog)];
export function renderSecondary(path) {
  const match = Object.hasOwn(standardPages,path) ? standardPages[path]() : Object.hasOwn(catalog,path) ? details(path,catalog[path]) : null;
  return match ? {...match,html:`<main class="ba-secondary">${match.html}</main>`} : null;
}

function connectListing(root) {
  const form = root.querySelector('form');
  const buttons = [...form.querySelectorAll('[data-value]')];
  const cards = [...root.querySelectorAll('[data-catalog-card]')];
  const min = form.querySelector('[data-area-min]');
  const max = form.querySelector('[data-area-max]');
  const rangeMin = form.querySelector('[data-range-min]');
  const rangeMax = form.querySelector('[data-range-max]');
  const count = root.querySelector('[data-catalog-count]');
  const more = root.querySelector('[data-load]');
  const types = new Set();
  let limit = 12;

  function render(reset = false) {
    if (reset) limit = 12;
    let matching = 0;
    const chosenWings = [...form.querySelectorAll('[data-wing-choice]:checked')].map(input => input.value);
    const features = [...form.querySelectorAll('[data-check]:checked')].map(input => input.name);
    const minValue = min.value === '' ? Number(min.min) : Number(min.value);
    const maxValue = max.value === '' ? Number(max.max) : Number(max.value);
    for (const card of cards) {
      const unit = card.dataset;
      const valid = (
        (types.size === 0 || types.has(unit.category)) &&
        (chosenWings.length === 0 || unit.category === 'retail' || chosenWings.includes(unit.wing)) &&
        (features.length === 0 || features.some(feature => unit[feature] === 'true')) &&
        Number(unit.size) >= minValue && Number(unit.size) <= maxValue
      );
      card.hidden = !valid || matching >= limit;
      if (valid) matching++;
    }
    count.textContent = matching ? `Showing ${Math.min(limit, matching)} of ${matching} spaces` : 'No spaces match these filters.';
    more.hidden = matching <= limit;
  }

  function markCategories() {
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.value ? types.has(button.dataset.value) : types.size === 0));
  }

  const initialType = new URLSearchParams(location.search).get('type');
  if (initialType && buttons.some(button => button.dataset.value === initialType)) types.add(initialType);
  markCategories();
  render();

  for (const button of buttons) button.addEventListener('click', () => {
    const type = button.dataset.value;
    if (!type) types.clear();
    else if (types.has(type)) types.delete(type);
    else types.add(type);
    markCategories();
    render(true);
  });
  form.addEventListener('input', event => {
    if (event.target === rangeMin) {
      rangeMin.value = String(Math.min(Number(rangeMin.value), Number(rangeMax.value)));
      min.value = rangeMin.value;
    }
    if (event.target === rangeMax) {
      rangeMax.value = String(Math.max(Number(rangeMax.value), Number(rangeMin.value)));
      max.value = rangeMax.value;
    }
    if (event.target === min) rangeMin.value = min.value;
    if (event.target === max) rangeMax.value = max.value;
    render(true);
  });
  form.addEventListener('reset', () => {
    types.clear();
    markCategories();
    requestAnimationFrame(() => render(true));
  });
  form.addEventListener('submit', event => event.preventDefault());
  more.addEventListener('click', () => {
    limit += 12;
    render();
  });
}

function connectPanels(root) {
  const tabs = [...root.querySelectorAll('[role=tab]')];
  const tabList = root.querySelector('[role=tablist]');
  if (!tabList || tabs.length === 0) return;
  function activate(tab, focus = false) {
    for (const item of tabs) {
      const selected = tab === item;
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
      root.querySelector('#' + item.getAttribute('aria-controls')).hidden = !selected;
    }
    if (focus) tab.focus();
  }
  for (const tab of tabs) tab.addEventListener('click', () => activate(tab));
  const initial = new URLSearchParams(location.search).get('tab');
  const matchingTab = root.hasAttribute('data-contact') && tabs.find(tab => tab.id === 'tab-' + initial);
  if (matchingTab) activate(matchingTab);
  tabList.addEventListener('keydown', event => {
    const index = tabs.indexOf(document.activeElement);
    if (index < 0) return;
    const next = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    activate(tabs[next], true);
  });
}

function connectGallery(root) {
  const frame = root.querySelector('.ba-gallery-frame');
  const images = [...frame.querySelectorAll('figure')];
  const count = root.querySelector('[data-gallery-count]');
  let index = 0;
  let origin;
  function move(direction) {
    index = (index + direction + images.length) % images.length;
    images.forEach((image,i) => { image.hidden = i !== index; });
    count.textContent = `${index+1} / ${images.length}`;
  }
  for (const button of root.querySelectorAll('[data-step]')) button.addEventListener('click', () => move(Number(button.dataset.step)));
  frame.addEventListener('pointerdown', event => { origin = {x:event.clientX,y:event.clientY}; });
  frame.addEventListener('pointerup', event => {
    if (!origin) return;
    const width = event.clientX - origin.x;
    const height = event.clientY - origin.y;
    if (Math.abs(width) > 38 && Math.abs(width) > Math.abs(height)) move(width > 0 ? -1 : 1);
    origin = undefined;
  });
}

async function connectExplorer(root) {
  const panel = root.querySelector('[data-explorer-filter]');
  const host = root.querySelector('[data-scene]');
  const mode = root.querySelector('[data-view]');
  const floor = panel.querySelector('[data-explore-floor]');
  const wing = panel.querySelector('[data-explore-wing]');
  const size = panel.querySelector('[data-explore-area]');
  const maximum = panel.querySelector('[data-explore-maximum]');
  const cameraButtons = [...root.querySelectorAll('[data-camera]')];
  const type = panel.querySelector('[data-explore-type]');
  const result = root.querySelector('[data-explore-list]');
  const selected = root.querySelector('[data-selected-space]');
  const count = root.querySelector('[data-explore-count]');
  const time = root.querySelector('[data-time]');
  const clock = root.querySelector('[data-time-output]');
  let limit = 12;
  let selectScene;

  function renderResults(reset = true) {
    if (reset) limit = 12;
    const outdoor = [...panel.querySelectorAll('[data-explore-feature]:checked')].map(control => control.value);
    const valid = records.filter(([path, unit]) => (
      (mode.value === 'project' || path.startsWith('/en/' + mode.value + '/')) &&
      (wing.value === '' || unit.letter === wing.value || unit.type === 'retail') &&
      (floor.value === '' || unit.floor === Number(floor.value)) &&
      (type.value === '' || String(unit.rooms || unit.type) === type.value) &&
      unit.size >= Number(size.value) && (maximum.value === '' || unit.size <= Number(maximum.value)) &&
      (outdoor.length === 0 || outdoor.some(choice => unit[choice]))
    ));
    count.textContent = valid.length === 1 ? '1 matching space' : `${valid.length} matching spaces`;
    result.innerHTML = valid.slice(0,limit).map(([path,unit]) => `<a href="${path}">${esc(unit.name)} <span>${area(unit.size)} · ${floorLabel(unit.floor)}</span> <span class="ba-arrow" aria-hidden="true"></span></a>`).join('')
      + (valid.length > limit ? '<button type="button" data-show-index class="ba-chip">Show more</button>' : '');
    result.querySelector('[data-show-index]')?.addEventListener('click', () => { limit += 12; renderResults(false); });
    selectScene?.(new Set(valid.map(([url]) => url)));
  }
  renderResults();
  root.querySelector('[data-open-explorer]').addEventListener('click', () => panel.showModal());
  mode.addEventListener('input', () => {
    selected.hidden = true;
    renderResults();
  });
  panel.addEventListener('input', () => renderResults());
  panel.addEventListener('reset', () => requestAnimationFrame(() => renderResults()));

  try {
    const THREE = await import('three');
    const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');
    const scene = new THREE.Scene();
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio,2));
    renderer.shadowMap.enabled = true;
    host.append(renderer.domElement);
    const camera = new THREE.PerspectiveCamera(40,1,.1,160);
    camera.position.set(17,11,21);
    const orbit = new OrbitControls(camera,renderer.domElement);
    orbit.target.set(0,2,0);
    orbit.enableDamping = true;
    orbit.minDistance = 7;
    orbit.maxDistance = 37;
    orbit.maxPolarAngle = Math.PI * .49;
    orbit.update();
    orbit.saveState();
    const settledCamera = new THREE.Vector3();
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let easeCamera = false;
    function markAngle(selected) {
      cameraButtons.forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.camera) === selected)));
    }
    for (const button of cameraButtons) button.addEventListener('click', () => {
      const index = Number(button.dataset.camera);
      const angle = Math.atan2(17,21) + (index-3) * Math.PI / 6;
      settledCamera.set(27*Math.sin(angle),11,27*Math.cos(angle));
      easeCamera = !reducedMotion.matches;
      if (!easeCamera) camera.position.copy(settledCamera);
      markAngle(index);
    });
    orbit.addEventListener('start', () => { easeCamera = false; markAngle(-1); });

    const ambient = new THREE.HemisphereLight(0xfff1da,0x8b7968,2.0);
    const sunlight = new THREE.DirectionalLight(0xffecd2,3.0);
    sunlight.position.set(8,13,7);
    sunlight.castShadow = true;
    scene.add(ambient,sunlight);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(30,.24,19),new THREE.MeshStandardMaterial({color:0x847263,roughness:.92}));
    plinth.position.y = -.13;
    plinth.receiveShadow = true;
    scene.add(plinth);
    const grid = new THREE.GridHelper(36,36,0x937c73,0xa19284);
    scene.add(grid);
    const floors = [];
    const unitMeshes = [];
    const blocks = [
      {id:'A',x:-5.9,z:1.2,w:4.6,d:5.2},
      {id:'B',x:5.9,z:1.2,w:4.6,d:5.2},
      {id:'V',x:0,z:-2.3,w:5.0,d:4.1},
    ];
    const baseColors = {A:0xd38468, B:0xe2a875, V:0x83a7aa};
    for (const block of blocks) {
      const available = records.filter(([,row]) => row.letter === block.id).map(([,row]) => row.floor);
      const tallest = Math.max(...available);
      for (let level = 0; level <= tallest; level++) {
        const shape = new THREE.BoxGeometry(block.w,.67,block.d);
        const shell = new THREE.Mesh(shape,new THREE.MeshStandardMaterial({color:baseColors[block.id], roughness:.7}));
        shell.position.set(block.x,level*.77+.39,block.z);
        shell.castShadow = true;
        shell.receiveShadow = true;
        const lines = new THREE.LineSegments(new THREE.EdgesGeometry(shape),new THREE.LineBasicMaterial({color:0x543d3d,transparent:true,opacity:.5}));
        shell.add(lines);
        const pane = new THREE.Mesh(new THREE.BoxGeometry(block.w*.82,.29,.025),new THREE.MeshStandardMaterial({color:0x273940,roughness:.3,metalness:.05}));
        pane.position.z = block.d/2+.014;
        shell.add(pane);
        shell.userData = {wing:block.id,floor:level,color:baseColors[block.id]};
        floors.push(shell);
        scene.add(shell);
        for (const spaceType of ['residences','retail-spaces']) {
          const onLevel = records.filter(([url,row]) => url.startsWith('/en/' + spaceType + '/') && row.letter === block.id && row.floor === level);
          onLevel.forEach(([url,row],index) => {
            const slot = block.w / onLevel.length;
            const geometry = new THREE.BoxGeometry(slot*.8,.36,.14);
            const material = new THREE.MeshStandardMaterial({color:0x633851,roughness:.68});
            const marker = new THREE.Mesh(geometry,material);
            marker.position.set(block.x - block.w/2 + slot*(index+.5), shell.position.y, block.z + block.d/2+.12);
            marker.userData = {url,row,spaceType};
            marker.visible = false;
            unitMeshes.push(marker);
            scene.add(marker);
          });
        }
      }
    }
    selectScene = valid => {
      for (const layer of floors) {
        const info = layer.userData;
        const picked = (!wing.value || wing.value === info.wing) && (!floor.value || Number(floor.value) === info.floor);
        layer.material.color.setHex(picked ? info.color : 0x938579);
      }
      for (const marker of unitMeshes) {
        marker.visible = mode.value === marker.userData.spaceType;
        marker.material.color.setHex(valid.has(marker.userData.url) ? 0x8a3053 : 0x9c8c84);
      }
    };
    renderResults();
    function setTime() {
      const total = Number(time.value);
      const angle = (total - 300) / 900 * Math.PI;
      const hours = String(Math.floor(total/60)).padStart(2,'0');
      const minutes = String(total % 60).padStart(2,'0');
      clock.textContent = hours + ':' + minutes;
      const daylight = Math.sin(angle);
      sunlight.position.set(Math.cos(angle)*13, Math.max(2,daylight*15), 8);
      sunlight.intensity = 1.1 + daylight*2.9;
      ambient.intensity = 1 + daylight;
    }
    setTime();
    time.addEventListener('input', setTime);
    root.querySelector('[data-reset-view]').addEventListener('click', () => {
      orbit.reset();
      easeCamera = false;
      selected.hidden = true;
      markAngle(3);
      wing.value = '';
      floor.value = '';
      renderResults();
    });
    const ray = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let origin;
    renderer.domElement.addEventListener('pointerdown', event => { origin = [event.clientX,event.clientY]; });
    renderer.domElement.addEventListener('pointerup', event => {
      if (!origin || Math.hypot(event.clientX-origin[0],event.clientY-origin[1]) > 5) return;
      const bounds = renderer.domElement.getBoundingClientRect();
      pointer.set((event.clientX-bounds.left)/bounds.width*2-1,-(event.clientY-bounds.top)/bounds.height*2+1);
      ray.setFromCamera(pointer,camera);
      const unitHit = ray.intersectObjects(unitMeshes.filter(marker => marker.visible),false)[0]?.object;
      if (unitHit) {
        const {url,row} = unitHit.userData;
        selected.hidden = false;
        selected.innerHTML = `<p><strong>${esc(row.name)}</strong> · ${area(row.size)} · ${floorLabel(row.floor)}</p>${btn(url,'View details','ba-ghost')}`;
        return;
      }
      selected.hidden = true;
      const hit = ray.intersectObjects(floors,false)[0]?.object;
      if (!hit) return;
      wing.value = hit.userData.wing;
      floor.value = String(hit.userData.floor);
      renderResults();
    });
    const resize = new ResizeObserver(() => {
      const {clientWidth,clientHeight} = host;
      camera.aspect = clientWidth / Math.max(1,clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(clientWidth,clientHeight);
    });
    resize.observe(host);
    renderer.setAnimationLoop(() => {
      if (easeCamera) {
        camera.position.lerp(settledCamera,.095);
        if (camera.position.distanceTo(settledCamera) < .03) easeCamera = false;
      }
      orbit.update();
      renderer.render(scene,camera);
    });
  } catch {
    host.innerHTML = diagram('Development volume','volume',3000);
    root.querySelector('[data-scene-status]').textContent = 'Interactive graphics are unavailable in this browser. Use the catalogue controls below.';
    time.disabled = true;
    for (const button of cameraButtons) button.disabled = true;
    root.querySelector('[data-reset-view]').addEventListener('click', () => {
      wing.value = '';
      floor.value = '';
      renderResults();
    });
  }
}

export function connectSecondary() {
  const main = document.querySelector('.ba-secondary');
  if (!main) return;
  for (const root of main.querySelectorAll('[data-panels]')) connectPanels(root);
  const listing = main.querySelector('[data-catalog]');
  if (listing) connectListing(listing);
  const gallery = main.querySelector('[data-gallery]');
  if (gallery) connectGallery(gallery);
  const experience = main.querySelector('[data-experience]');
  if (experience) connectExplorer(experience);
  const share = main.querySelector('[data-share]');
  share?.addEventListener('click', async () => {
    const live = main.querySelector('[data-share-status]');
    if (navigator.share) {
      try { await navigator.share({ title: document.title, url: location.href }); return; }
      catch (error) { if (error.name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(location.href); live.textContent = 'Link copied.'; }
    catch { live.textContent = location.href; }
  });
  for (const form of main.querySelectorAll('[data-demo-form]')) form.addEventListener('submit', event => {
    event.preventDefault();
    form.querySelector('[data-form-status]').textContent = 'The form is complete. To send this inquiry, contact the sales team directly.';
  });
}
