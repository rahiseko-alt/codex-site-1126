const root = '/en/';
const original = 'https://belgradearbor.rs';
const img = name => '/assets/' + name + '.webp';
const escape = text => String(text ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const link = (url, label, extra = '') => '<a class="button ' + extra + '" href="' + url + '">' + label + '</a>';
const image = (name, alt, className = '', eager = false) => '<img class="' + className + '" src="' + img(name) + '" alt="' + alt + '"' + (eager ? ' fetchpriority="high"' : ' loading="lazy"') + '>';
const nav = [
  ['Home', root], ['3D experience', root + '3d/'], ['Residences', root + 'residences/'],
  ['Business', root + 'business/'], ['Retail spaces', root + 'retail-spaces/'], ['Location', root + '#around'],
  ['Amenities', root + '#amenities'], ['Contact', root + 'contact/'], ['About the investor', root + 'about-the-investor/'],
  ['Privacy', root + 'privacy-policy/'],
];
const logo = '<a class="wordmark" href="/en/" aria-label="Canopy Quarter home"><span class="brand-mark" aria-hidden="true"></span><span>CANOPY<span>QUARTER</span></span></a>';
const navLinks = route => nav.map(([label, url]) => '<a href="' + url + '"' + (url === route + '/' ? ' aria-current="page"' : '') + '>' + label + '</a>').join('');

function footer(newsletter, route) {
  const form = newsletter === false ? '' : '<section class="newsletter shell"><div><p class="eyebrow">The Canopy letter</p><h2>Good things<br>take root.</h2><p>Preview the community signup. This demonstration does not send or save your information.</p></div><form data-demo-form><div class="form-row"><label>First name<input name="firstName" autocomplete="given-name" required></label><label>Last name<input name="lastName" autocomplete="family-name" required></label></div><label>Email<input type="email" name="email" autocomplete="email" required></label><label class="check"><input type="checkbox" required> I have read the <a href="/en/privacy-policy/">demo privacy note</a>.</label><button class="button" type="submit">Preview signup</button><output class="form-result" aria-live="polite"></output></form></section>';
  return '<footer>' + form + '<div class="footer-bottom shell">' + logo + '<nav aria-label="Footer">' + navLinks(route) + '</nav><div><p>Independent interface study</p><a href="' + original + '/en">Official Belgrade Arbor site</a><p>New Belgrade, Serbia</p></div></div></footer>';
}

export function page(title, main, route, newsletter = true) {
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>' + escape(title) + ' | Canopy Quarter</title><link rel="stylesheet" href="/assets/site.css"><script type="module" src="/assets/site.js"></script></head><body><a class="skip" href="#content">Skip to content</a><header class="mast"><div class="mast-inner">' + logo + '<div class="mast-actions"><a class="inquire" href="/en/contact/">Inquire</a><button type="button" class="menu-open" aria-controls="site-menu" aria-expanded="false">Menu <span aria-hidden="true">☰</span></button></div></div><span class="progress" aria-hidden="true"></span></header><dialog id="site-menu" class="site-menu"><div class="menu-header">' + logo + '<button type="button" class="menu-close">Close <span aria-hidden="true">×</span></button></div><nav aria-label="Primary">' + navLinks(route) + '</nav><div class="language"><span>EN</span><a href="' + original + '/">SR · original</a></div></dialog><main id="content">' + main + '</main>' + footer(newsletter, route) + '</body></html>';
}

function titleBlock(label, heading, lead = '', photo = '') {
  return '<section class="page-hero shell"><div><p class="eyebrow">' + label + '</p><h1>' + heading + '</h1>' + (lead ? '<p class="intro">' + lead + '</p>' : '') + '</div>' + (photo ? image(photo, 'Architectural concept rendering', '') : '') + '</section>';
}

const neighborhood = [
  ['Railway Station', '1 min by car · 3 min on foot', 'Tošin Bunar is a nearby station on the city rail network.'],
  ['Savremena Elementary School', '', 'A school serving the surrounding New Belgrade neighborhood.'],
  ['West 65', '', 'Neighborhood shops and everyday services along the street network.'],
  ['Airport City', '', 'An established collection of offices near the proposed quarter.'],
  ['Hangar Food Market', '', 'A nearby destination for food and events.'],
  ['Airport Nikola Tesla', '9 min by car', 'Belgrade’s international airport.'],
];
const buildingOptions = [
  ['Wing A', 'Eleven office spaces', 'Street-facing workspaces with deep windows and flexible floor areas.', 'Wing A'],
  ['Wing B', 'Eleven office spaces', 'Office and showroom approaches connected to the neighborhood.', 'Wing B'],
  ['Wing V', 'Nine office spaces', 'Larger floor plates for teams that need room to grow.', 'Wing V'],
  ['Retail', 'Eighteen spaces', 'Street-level units intended for neighborhood shops and hospitality.', 'Retail'],
];
const apartmentOptions = [
  ['Studio', 'Compact and open', 'An efficient footprint brings the kitchen and the living area together.', '1'],
  ['One bedroom', 'A room of your own', 'Separate places to rest, work and share the day.', '1.5'],
  ['Two bedrooms', 'Space to share', 'A flexible plan for households that need more than one bedroom.', '2'],
  ['Three bedrooms', 'More room to live', 'Larger homes with a balance of shared and private space.', '3'],
  ['Four bedrooms', 'Room to spread out', 'Explore the largest footprint in the published catalogue.', '4'],
];
const amenityOptions = [
  ['Rooftop parks', 'The city from above', 'Two planted roof spaces are described in the source project.'],
  ['Private fitness', 'A place to move', 'Two private gyms for the residents.'],
  ['Café restaurant', 'At the upper level', 'A top-floor meeting place as described in the official project information.'],
];
const milestone = [['20%', 'Pre-contract'], ['20%', 'Ground works'], ['20%', 'Structure complete'], ['30%', 'Building 80% complete'], ['10%', 'Technical acceptance']];
const introduction = [
  ['A porous edge to the city', 'The design links the street, planted spaces and the homes above.', root + '3d/', 'Explore in 3D'],
  ['A neighborhood in close reach', 'Work, a home and places to spend time are set within the same city block.', root + '3d/', 'Explore in 3D'],
  ['A home for the everyday', 'A range of layouts covers compact homes and larger apartments.', root + 'residences/', 'Explore residences'],
];

function switcher(label, id, items, asset, cta = null) {
  return '<section class="switcher shell" id="' + id + '" data-switcher><div class="switcher-controls"><p class="eyebrow">' + label + '</p><div role="tablist" aria-label="' + label + '">' + items.map(([tab], i) => '<button type="button" role="tab" id="' + id + '-tab-' + i + '" aria-controls="' + id + '-panel-' + i + '" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '">' + tab + '</button>').join('') + '</div><div class="switcher-arrows"><button type="button" data-step="-1" aria-label="Previous item">←</button><button type="button" data-step="1" aria-label="Next item">→</button></div></div><div class="switcher-body">' + image(asset, 'Independent architectural concept rendering', 'switch-img') + '<div class="switcher-panels">' + items.map((item, i) => {
    const action = cta ? cta(item) : '';
    return '<article class="switch-panel" id="' + id + '-panel-' + i + '" role="tabpanel" aria-labelledby="' + id + '-tab-' + i + '"' + (i ? ' hidden' : '') + '><p class="eyebrow">' + item[0] + '</p><h3>' + item[1] + '</h3><p>' + item[2] + '</p>' + action + '</article>';
  }).join('') + '</div></div></section>';
}

function chapterStack(label, items) {
  return '<section class="chapters shell" id="introduction"><div class="chapter-rail"><p class="eyebrow">' + label + '</p><nav aria-label="Introduction chapters">' + items.map((item, i) => '<a href="#chapter-' + (i + 1) + '">' + String(i + 1).padStart(2, '0') + '<span>' + item[0] + '</span></a>').join('') + '</nav></div><div class="chapter-stage">' + items.map(([title, text, url, action], i) => '<article class="chapter" id="chapter-' + (i + 1) + '"><p class="eyebrow">Chapter ' + String(i + 1).padStart(2, '0') + '</p><h2>' + title + '</h2><p>' + text + '</p>' + link(url, action) + '</article>').join('') + '</div></section>';
}

function panorama() {
  return '<section class="panorama" id="above" aria-label="Views from above" data-panorama><div class="panorama-sticky"><div class="panorama-bar shell"><h2>View from above</h2><p>Concept images · not verified views</p></div><div class="panorama-track"><figure>' + image('exterior', 'Concept view facing the New Belgrade skyline') + '<figcaption>Wing A · city edge</figcaption></figure><figure>' + image('courtyard', 'Concept view facing the planted court') + '<figcaption>Wing B · planted court</figcaption></figure></div></div></section>';
}

const home = '<section class="hero" aria-labelledby="hero-title">' + image('exterior', 'Independent concept rendering of two contemporary towers above a landscaped city block', 'hero-image', true) + '<div class="hero-content shell"><div><p class="eyebrow">New Belgrade · Residential &amp; commercial</p><h1 id="hero-title">Life under<br>the canopy.</h1></div><div><p class="hero-note">Homes, workplaces and green space together on one urban block.</p>' + link(root + '3d/', 'Explore in 3D') + '</div></div></section>'
  + chapterStack('Architecture & design', introduction)
  + '<section id="location" class="feature shell"><div><p class="eyebrow">Location</p><h2>New Belgrade,<br>within reach.</h2><p>The original development is on Bulevar heroja sa Košara, near local schools, business districts and railway connections.</p><a href="#around" class="text-link">Discover the neighborhood ↓</a></div>' + image('courtyard', 'Planting and a walking route at garden level') + '</section>'
  + switcher('What’s around', 'around', neighborhood.map(([title, distance, description]) => [title, title, [distance, description].filter(Boolean).join(' · ')]), 'exterior', ([title]) => link('https://www.google.com/maps/search/?api=1&amp;query=' + encodeURIComponent(title + ' New Belgrade Serbia'), 'Open in Maps'))
  + '<section id="residences" class="feature shell reverse"><div><p class="eyebrow">Residences</p><h2>Room for<br>the way you live.</h2><p>Explore studio and multi-room apartments from the published catalogue. The images illustrate the concept and do not represent the individual homes.</p>' + link(root + 'residences/', 'Browse residences') + '</div>' + image('courtyard', 'Contemporary planted courtyard with places to sit') + '</section>'
  + switcher('Residence options', 'residence-options', apartmentOptions, 'courtyard', ([,,,rooms]) => link(root + 'residences/?rooms=' + rooms, 'Find this layout'))
  + '<section id="business" class="feature shell"><div><p class="eyebrow">Offices &amp; retail</p><h2>The city<br>at work.</h2><p>Find street-level commercial units or upper-level workspaces, grouped by wing and use.</p>' + link(root + 'business/', 'Explore business') + '</div>' + image('exterior', 'Commercial frontage at the base of the towers') + '</section>'
  + switcher('Business space options', 'business-options', buildingOptions, 'exterior', ([,,,wing]) => link(root + 'retail-spaces/?' + (wing === 'Retail' ? 'type=retail' : 'wing=' + wing.slice(-1)), 'Browse spaces'))
  + '<section class="roots"><div class="shell"><p class="eyebrow">The way of living</p><h2>Your roots.</h2><p>Come home through a quieter part of the block, with planting, daylight and places to pause.</p>' + link(root + 'residences/', 'Explore residences') + '</div>' + image('courtyard', 'Planted canopy above a residential courtyard') + '</section>'
  + '<section class="feature shell reverse" id="amenities"><div><p class="eyebrow">Amenities</p><h2>Above<br>the everyday.</h2><p>Private fitness, planted roof spaces and a café bring different parts of the day into the same address.</p></div>' + image('courtyard', 'Independent concept of the landscaped outdoor spaces') + '</section>'
  + switcher('Shared spaces', 'amenity-options', amenityOptions, 'courtyard')
  + panorama()
  + '<section class="milestones shell" id="installments"><p class="eyebrow">Project milestones</p><h2>Installment plan</h2><ol>' + milestone.map(([amount, text]) => '<li><strong>' + amount + '</strong><span>' + text + '</span></li>').join('') + '</ol>' + link(original + '/pdf/gradjevinska-dozvola.pdf', 'Official building permit') + '<p class="muted">This is a description of the source information, not a sales offer.</p></section>';

const business = titleBlock('Commercial property', 'Better places<br>to work.', 'A workplace address in New Belgrade, with offices and street-level spaces across several wings.', 'exterior')
  + chapterStack('Business & design', [['An address with reach', 'A mix of workspaces and public-facing units makes it possible to work close to city services.', root + 'retail-spaces/', 'Explore spaces'], ['Daylight and flexibility', 'Look through the published catalogue by use, space and wing.', root + 'retail-spaces/', 'Explore spaces']])
  + switcher('Business spaces', 'business-options', buildingOptions, 'exterior', ([,,,wing]) => link(root + 'retail-spaces/?' + (wing === 'Retail' ? 'type=retail' : 'wing=' + wing.slice(-1)), 'Explore spaces'))
  + '<section class="feature shell"><div><p class="eyebrow">Panoramic setting</p><h2>A different view<br>of the workday.</h2><p>Rooftop gathering places and street-level services sit alongside the workspaces.</p>' + link(original + '/pdf/ba-pp-brosura-eng.pdf', 'Official brochure') + link(root + 'contact/?tab=business', 'Business inquiry') + '</div>' + image('courtyard', 'Independent rendering of outdoor gathering spaces') + '</section>';

const projects = [
  ['Belgrade Arbor', 'New Belgrade', 'The source mixed-use project represented in this independent study.'],
  ['AD Residence', 'Zemun', 'A residential project listed by the investor.'],
  ['Harmony Homes', 'Kragujevac', 'An investor portfolio entry for residential development.'],
  ['Stari Mlin', 'Serbia', 'A project named in the source portfolio.'],
  ['Old City Residence', 'Kragujevac', 'A residential development in the source portfolio.'],
  ['Red Cross Center', 'Serbia', 'A project named in the source portfolio.'],
];
const investor = titleBlock('Source project background', 'About the<br>investor.', 'Perose Property Group is identified by the source as the developer and investor behind the residential and commercial project.', 'exterior')
  + '<section class="shell editorial"><h2>Projects from the portfolio</h2><p>These entries identify the developments listed on the official investor page. The imagery on this demo is illustrative.</p></section>'
  + switcher('Portfolio', 'portfolio', projects, 'exterior')
  + '<section class="shell editorial"><h2>Long-term stewardship</h2><p>The source presents its portfolio around design quality and long-term value.</p>' + link(root + 'contact/?tab=business', 'Open business inquiry') + link(original + '/en/about-the-investor', 'Official investor page') + '</section>';

function field(label, name, type = 'text', required = true) {
  return '<label>' + label + '<input type="' + type + '" name="' + name + '"' + (required ? ' required' : '') + '></label>';
}
const nameFields = '<div class="form-row">' + field('First name', 'firstName') + field('Last name', 'lastName') + '</div>';
const contacts = [
  ['request', 'Request', nameFields + field('Email', 'email', 'email') + field('Phone', 'phone', 'tel')],
  ['callback', 'Callback', nameFields + field('Phone', 'phone', 'tel') + '<label>Preferred time<select required name="time"><option value="">Choose a time</option><option>Morning</option><option>Afternoon</option></select></label>'],
  ['business', 'Business', field('Full name', 'fullName') + field('Company name', 'companyName') + field('Email', 'email', 'email') + field('Phone', 'phone', 'tel')],
];
const contact = '<section class="contact shell"><div><p class="eyebrow">Contact</p><h1>Tell us what<br>you’re looking for.</h1><p>This is a form demonstration. For a real inquiry, use the <a href="' + original + '/en/contact">official project contact page</a>.</p><p data-unit-context aria-live="polite"></p></div><div data-switcher data-contact class="contact-panel"><div role="tablist" aria-label="Inquiry type">' + contacts.map(([type, name], i) => '<button type="button" role="tab" id="contact-' + type + '-tab" aria-controls="contact-' + type + '" data-tab="' + type + '" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '">' + name + '</button>').join('') + '</div><div>' + contacts.map(([type,,fields], i) => '<article class="switch-panel" id="contact-' + type + '" role="tabpanel" aria-labelledby="contact-' + type + '-tab"' + (i ? ' hidden' : '') + '><form data-demo-form>' + fields + '<label class="check"><input type="checkbox" required> I have read the <a href="/en/privacy-policy/">demo privacy note</a>.</label><button type="submit" class="button">Validate ' + (type === 'callback' ? 'callback' : 'request') + '</button><output class="form-result" aria-live="polite"></output></form></article>').join('') + '</div></div></section>';

const privacy = titleBlock('Legal information', 'Privacy note.', 'This independent demonstration does not transmit or retain the information entered into forms.')
  + '<section class="shell editorial"><h2>What this demonstration does</h2><p>Forms use local browser validation and display a local completion message. A share link or an official brochure opens a separate action only when requested.</p><h2>Official policy</h2><p>For the data practices, controller information, retention and rights applicable to the actual development, read the official policy.</p>' + link(original + '/en/privacy-policy', 'Read the official privacy policy') + '</section>';

const threeD = '<section class="explore shell"><div class="explore-heading"><p class="eyebrow">Interactive model</p><h1>Explore the quarter.</h1><p>A schematic model demonstrates the browsing controls. It does not show the original building geometry or exact unit placement.</p></div><div class="model-layout"><div class="model-view"><canvas id="model" width="960" height="540" aria-label="Schematic model of the property wings"></canvas><div class="model-camera"><button type="button" data-rotate="-1" aria-label="Rotate left">←</button><button type="button" data-rotate="1" aria-label="Rotate right">→</button><button type="button" id="reset-view">Reset view</button></div><label class="model-time" for="daylight">Time of day <output id="clock">10:00</output><input type="range" id="daylight" min="6" max="22" value="10"></label></div><aside class="model-targets"><div class="model-tabs" aria-label="Property type"><button type="button" data-model-type="residences" aria-pressed="true">Residences</button><button type="button" data-model-type="retail-spaces" aria-pressed="false">Business</button></div><details id="model-filters"><summary>Filters</summary><label>Wing<select id="model-wing"><option value="">All wings</option><option>A</option><option>B</option><option>V</option></select></label><label id="model-rooms-label">Room count<select id="model-rooms"><option value="">All rooms</option><option>1</option><option>1.5</option><option>2</option><option>2.5</option><option>3</option><option>4</option></select></label></details><label>Properties<select id="model-properties"></select></label><output id="model-result" aria-live="polite"></output><a class="button" id="model-detail" href="/en/residences/">Open property details</a></aside></div></section>';

export const pages = {
  '/en': { title: 'Mixed-use architectural study', main: home },
  '/en/3d': { title: '3D experience', main: threeD, newsletter: false },
  '/en/business': { title: 'Business spaces', main: business },
  '/en/contact': { title: 'Inquire', main: contact, newsletter: false },
  '/en/about-the-investor': { title: 'About the investor', main: investor },
  '/en/privacy-policy': { title: 'Privacy', main: privacy },
};

function card(type, record, i) {
  const info = [record.rooms ? ' · ' + record.rooms + ' rooms' : '', record.floor === 0 ? 'Ground floor' : 'Floor ' + record.floor].join(' · ').replace(/^ ·  · /, '');
  return '<article class="unit-card" data-card data-index="' + i + '" data-size="' + record.size + '" data-rooms="' + (record.rooms ?? '') + '" data-wing="' + (record.letter ?? record.name[0]) + '" data-type="' + (record.type ?? '') + '" data-garden="' + Boolean(record.garden) + '" data-balcony="' + Boolean(record.balcony) + '"><a href="' + root + type + '/' + record.slug + '/"><span class="unit-art" aria-hidden="true"><span></span><span></span><span></span><span></span></span><div><p class="eyebrow">' + escape(record.type || 'Residence') + '</p><h3>' + escape(record.name) + '</h3><p>' + record.size + ' m²' + (info.startsWith(' · ') ? info : ' · ' + info) + '</p><span class="text-link">See details</span></div></a></article>';
}

const filterChips = (group, options) => '<fieldset><legend>' + group + '</legend><div class="filter-chips">' + options.map(([name, value]) => '<button type="button" data-filter="' + group.toLowerCase() + '" data-value="' + value + '" aria-pressed="false">' + name + '</button>').join('') + '</div></fieldset>';

export function catalogPage(type, entries) {
  const residence = type === 'residences';
  const name = residence ? 'Residences' : 'Business spaces';
  const kind = residence ? filterChips('Rooms', [1, 1.5, 2, 2.5, 3, 4].map(x => [x + ' BR', x])) : filterChips('Type', [['Offices', 'office'], ['Retail', 'retail']]);
  const wing = filterChips('Wing', (residence ? ['A', 'B'] : ['A', 'B', 'V']).map(x => ['Wing ' + x, x]));
  const extra = residence ? filterChips('Features', [['Garden', 'garden'], ['Balcony', 'balcony']]) : '';
  const max = Math.ceil(Math.max(...entries.map(record => record.size)));
  const filter = '<div class="filters" id="property-filters"><div class="filters-top"><h2>Filters</h2><button type="button" class="button secondary" data-close-filters>Close</button></div>' + kind + '<fieldset><legend>Area in m²</legend><div class="form-row"><label>From<input type="number" min="0" max="' + max + '" id="size-min" placeholder="0"></label><label>To<input type="number" min="0" max="' + max + '" id="size-max" placeholder="' + max + '"></label></div></fieldset>' + extra + wing + '<button type="button" class="button secondary" data-reset>Reset filters</button></div>';
  return { title: name, main: titleBlock('Property catalogue', name + '.', residence ? 'Find your layout by room count, area, features and wing.' : 'Compare office and retail options by use, area and wing.', residence ? 'courtyard' : 'exterior') + '<section class="catalog shell" data-catalog><button type="button" class="button filter-toggle" aria-controls="property-filters" aria-expanded="false">Filters</button>' + filter + '<p class="catalog-status" aria-live="polite">' + entries.length + ' results</p><div class="unit-grid">' + entries.map((record, i) => card(type, record, i)).join('') + '</div><button type="button" class="button more" data-more>See more</button></section>' };
}

function measurements(record) {
  if (!record.roomSizes) return '';
  return '<details><summary>Room dimensions</summary><dl class="room-sizes">' + Object.entries(record.roomSizes).map(([key, size]) => '<div><dt>' + escape(key.replace(/[A-Z\d]/g, char => ' ' + char.toLowerCase())) + '</dt><dd>' + escape(size) + ' m²</dd></div>').join('') + '</dl></details>';
}

export function detailPage(type, record, entries) {
  const heading = escape(record.name);
  const ward = escape(record.letter ?? record.name[0]);
  const features = [record.rooms ? record.rooms + ' rooms' : '', record.garden ? 'Garden' : '', record.balcony ? 'Balcony' : ''].filter(Boolean);
  const similar = entries.filter(x => x.slug !== record.slug && (x.letter ?? x.name[0]) === (record.letter ?? record.name[0])).slice(0, 8);
  const official = original + root + type + '/' + record.slug;
  const inquiry = root + 'contact/?tab=' + (type === 'residences' ? 'request' : 'business') + '&amp;unit=' + encodeURIComponent(record.name);
  const tabs = '<div class="plan" data-switcher><div role="tablist" aria-label="Property views"><button type="button" role="tab" id="plan-tab" aria-controls="plan-view" aria-selected="true">Layout</button><button type="button" role="tab" id="floor-tab" aria-controls="floor-view" aria-selected="false" tabindex="-1">Floor</button></div><div><article class="switch-panel" role="tabpanel" id="plan-view" aria-labelledby="plan-tab"><div class="unit-art plan-art" aria-hidden="true"><span></span><span></span><span></span><span></span></div><p>Independent diagram. Use the official listing for the measured plan.</p>' + link(official, 'View official floor plan') + '</article><article class="switch-panel" role="tabpanel" id="floor-view" aria-labelledby="floor-tab" hidden><p class="floor-number">' + record.floor + '</p><p>Wing ' + ward + ' · ' + (record.floor === 0 ? 'Ground floor' : 'Floor ' + record.floor) + '</p>' + link(root + '3d/?type=' + type + '&amp;unit=' + record.slug, 'Open schematic model') + '</article></div></div>';
  return { title: heading, main: '<section class="unit-hero shell"><div><a class="text-link" href="' + root + type + '/">← Back to the catalogue</a><p class="eyebrow">' + escape(record.type || 'Residence') + ' · Wing ' + ward + '</p><h1>' + heading + '</h1><dl class="unit-facts"><div><dt>Floor area</dt><dd>' + record.size + ' m²</dd></div><div><dt>Level</dt><dd>' + (record.floor === 0 ? 'Ground floor' : record.floor) + '</dd></div></dl><p>' + features.map(escape).join(' · ') + '</p>' + measurements(record) + '<div class="unit-actions">' + link(inquiry, 'Inquire about this property') + '<button type="button" class="button secondary" data-share>Share link</button>' + (record.pdf ? link(escape(record.pdf), 'Official PDF', 'secondary') : '') + '<output class="share-result" aria-live="polite"></output></div></div>' + tabs + '</section><section class="feature shell"><div><p class="eyebrow">Property context</p><h2>' + (type === 'residences' ? 'Designed around everyday life.' : 'Room for your business.') + '</h2><p>Confirm availability and property-specific imagery with the official source.</p></div>' + image(type === 'residences' ? 'courtyard' : 'exterior', 'Independent architectural rendering, not an image of this specific unit') + '</section><section class="detail-gallery shell"><p class="eyebrow">Architectural concepts</p><h2>Gallery</h2><div>' + image('exterior', 'Independent exterior concept') + image('courtyard', 'Independent courtyard concept') + '</div></section><section class="similar shell"><h2>Similar properties</h2><div class="unit-grid">' + similar.map((item, i) => card(type, item, i)).join('') + '</div>' + link(root + type + '/', 'See all properties') + '</section>' };
}
