export const origin = 'https://www.stellarmanagement.com';
export const rentals = '/no-fee-NYC-rentals';
export const company = rentals + '/real-estate-developer';
export const districtRoot = rentals + '/new-york-city-neighborhoods/';
export const districtIndex = rentals + '/new-york-city-Neighborhoods';
export const buildingsIndex = rentals + '/new-york-city-apartment-listings';
export const vacancies = '/availabilities';
export const districtUrl = name => districtRoot + name.replaceAll(' ', '-') + '-rental-apartment-listings';

export const companyPages = {
  about: ['About Northline', 'Across New York, a building is part of a much bigger place. Northline Living is a sample property company centered on that idea.', [
    ['A city of neighborhoods', 'Every block has its own pace. We look at the everyday things that make a place useful: the entrance, the street, the nearest train.'],
    ['Making places work better', 'Our model brings building operations, leasing and long-term planning together.'],
    ['A focus on the long term', 'Existing buildings deserve just as much attention as new ones. See how our teams approach each property.'],
    ['The people behind the work', 'Get to know the roles that connect property decisions with the people who live and work there.']
  ]],
  purpose: ['Housing that serves the city', 'Good housing keeps a neighborhood open to the people who make it work.', [
    ['A long view of affordability', 'Affordable housing requires patient stewardship and reliable day-to-day operations.'],
    ['Partnerships', 'Housing agencies, nonprofits and local groups can bring complementary expertise to a property.'],
    ['Access and care', 'Tenant communication, building access and reasonable accommodations matter at every step.'],
    ['From plans to homes', 'See the housing capabilities represented in this demonstration.']
  ]],
  approach: ['One team across the life of a property', 'From an early feasibility review to the first maintenance request, building work is connected.', [
    ['Understand the property', 'Review the local housing context, how the building is used and the improvements it needs.'],
    ['Plan together', 'Bring property operations and leasing into the project before construction begins.'],
    ['Stay involved', 'Follow outcomes over time and adapt the plan as tenants and neighborhoods change.']
  ]],
  team: ['The people behind Northline', 'Building stewardship brings together teams with different points of view.', [
    ['Leadership', 'Sets the long-term goals for each property and coordinates planning.'],
    ['Housing operations', 'Connects residents to building services and local property teams.'],
    ['Development and construction', 'Turns project plans into work that can be staged around the life of a building.'],
    ['Leasing and resident services', 'Helps people understand the terms, timing and steps involved in finding a home.'],
    ['Asset management', 'Reviews performance and helps prioritize investments over time.']
  ]],
  careers: ['Work on the places people call home', 'Property work takes attention, judgment and an interest in how neighborhoods grow.', [
    ['Working across teams', 'See how roles in operations, leasing and planning connect.'],
    ['Early careers', 'Explore the kinds of work represented by this demonstration.'],
    ['Current openings', 'This independent demonstration does not accept applications. Use the original website to check roles there.']
  ]]
};

export const capabilities = {
  'acquisitions-and-investments': ['Acquisitions & investment', 'Read a neighborhood, a building and an investment on their own terms.', ['Property review', 'Investment planning', 'Long-term stewardship']],
  'asset-management': ['Asset management', 'Make building decisions with a clear view of both costs and the people they affect.', ['Operating review', 'Capital planning', 'Portfolio performance', 'Resident experience']],
  'leasing-and-operations': ['Leasing & operations', 'Connect the search for a home with clear leasing and dependable everyday service.', ['Leasing teams', 'Property operations', 'Resident support']],
  'development-and-construction': ['Development & construction', 'Plan renovations and new housing around the life of the surrounding block.', ['Project planning', 'Construction coordination', 'Building improvements', 'Completion and handover']],
  'affordable-housing': ['Affordable housing', 'Preserve a place for different incomes in the neighborhoods people already know.', ['Preservation', 'Public and nonprofit partners', 'Resident services', 'New housing opportunities']]
};

export const districtNames = ['Manhattan', 'Brooklyn', 'Queens', 'Bronx', 'Westchester', 'Upper West Side', 'Lower Manhattan', 'Upper Manhattan', 'Tribeca', 'Midtown Manhattan', 'Upper East Side', 'Greenpoint'];
export const district = {
  Manhattan: [1,'Subway lines, pocket parks and an extraordinary range of apartment buildings within a short walk.'],
  Brooklyn: [3,'Brownstone blocks and waterfront walks sit beside a changing collection of new apartment buildings.'],
  Queens: [4,'Many kinds of neighborhood, each with a different balance of gardens, shops and express trains.'],
  Bronx: [2,'Apartment avenues and generous parks are part of the same daily routine.'],
  Westchester: [6,'Regional rail and a greener setting offer a different pace within reach of the city.'],
  'Upper West Side': [5,'A familiar grid between Riverside Park and Central Park.'],
  'Lower Manhattan': [1,'Old commercial streets run to neighborhood piers and the waterfront.'],
  'Upper Manhattan': [2,'A mix of established apartment houses, campuses and long stretches of parkland.'],
  Tribeca: [5,'Warehouse streets, loft forms and the Hudson River edge.'],
  'Midtown Manhattan': [6,'A dense mix of offices, homes and transit connections.'],
  'Upper East Side': [1,'Quiet residential streets set between Central Park and the East River.'],
  Greenpoint: [3,'Low-rise blocks, working waterfront history and a growing network of parks.']
};

const prop = (name, area, borough, slug, image, units) => ({ name, area, borough, slug, image, units });
export const properties = [
  prop('The Tern', 'Greenpoint', 'Brooklyn', districtRoot + 'Brooklyn-rental-apartment-listings-OTTO', 3, [[0,2850],[1,3490],[2,4750]]),
  prop('The Linden', 'Upper West Side', 'Manhattan', districtRoot + 'Manhattan-rental-apartment-listings-The-Willard', 5, [[1,3925],[2,5780]]),
  prop('Haven Works', 'Lower Manhattan', 'Manhattan', districtRoot + 'Manhattan-rental-apartment-listings-IP-Collection', 1, [[0,3260],[2,5620]]),
  prop('Riverside Row', 'Upper Manhattan', 'Manhattan', districtRoot + 'Manhattan-rental-apartment-listings-1795-Riverside-Drive', 4, [[1,2980],[2,4290]]),
  prop('Second Avenue House', 'Lower Manhattan', 'Manhattan', districtRoot + 'Manhattan-rental-apartment-listings-223-Second-Avenue', 2, [[1,3730]]),
  prop('West Park', 'Upper West Side', 'Manhattan', districtRoot + 'Manhattan-rental-apartment-listings-50-West-93rd-Street', 5, [[0,2960]]),
  prop('Ninety-Seventh Court', 'Upper West Side', 'Manhattan', districtRoot + 'Manhattan-rental-apartment-listings-50-West-97th-Street', 2, [[1,3380]]),
  prop('Cathedral Terrace', 'Upper Manhattan', 'Manhattan', districtRoot + 'Manhattan-rental-apartment-listings-501-West-110th-Street', 3, [[0,2700],[1,3250]]),
  prop('Parkline House', 'Upper West Side', 'Manhattan', districtRoot + 'Manhattan-rental-apartment-listings-70-West-93rd-Street', 1, [[2,4850]]),
  prop('Eastline', 'Midtown Manhattan', 'Manhattan', districtRoot + 'Manhattan-rental-apartment-listings-Embassy-House', 6, [[0,3190],[1,3880]]),
  prop('West End Court', 'Upper West Side', 'Manhattan', districtRoot + 'Manhattan-rental-apartment-listings-The-Paris', 5, [[1,4280]]),
  prop('The Riverside', 'Upper West Side', 'Manhattan', districtRoot + 'Manhattan-rental-apartment-listings-Windermere-West-End', 4, [[2,5850]]),
  prop('Yorkview House', 'Upper East Side', 'Manhattan', districtRoot + 'Manhattan-rental-apartment-listings-Yorkshire-Towers', 1, [[1,3900],[2,5300]]),
  prop('Slope Court', 'Brooklyn', 'Brooklyn', districtRoot.toLowerCase() + 'brooklyn-rental-apartment-listings-341_274-9th-street', 3, [[1,3300]]),
  prop('West Eighty-One', 'Upper West Side', 'Manhattan', districtRoot.toLowerCase() + 'manhattan-rental-apartment-listings-167_175-west-81st-street', 5, [[1,4180]]),
  prop('Fifty-Second House', 'Midtown Manhattan', 'Manhattan', districtRoot.toLowerCase() + 'manhattan-rental-apartment-listings-320-east-52nd-street', 6, [[0,3090]]),
  prop('Plaza House', 'Queens', 'Queens', districtRoot.toLowerCase() + 'queens-rental-apartment-listings-court-plaza', 2, [[0,2400],[2,3970]])
];
export const featured = properties.slice(0,3);

export const stories = [
  ['45/stellar-management-names-matthew-lembo-ryan-jackson-as-co-ceos', 'Company', 'What it takes to look after an entire portfolio', 1, 'A clear division of responsibility helps property teams move from a plan to work on the ground.'],
  ['38/new-agreement-cements-park-slope-building-to-be-affordable-for-all-tenants', 'Housing', 'Keeping homes affordable in Park Slope', 3, 'Long-term housing protections are one way to maintain room for people with different incomes.'],
  ['42/stellar-management-and-fifth-avenue-committee-to-bring-over-300-affordable-apartments-to-park-slope', 'Development', 'Planning new affordable homes in Brooklyn', 2, 'A new housing project brings design, public partners and long-term operations into the same conversation.'],
  ['39/stellar-management-celebrates-the-completion-of-astoria-pointe-and-announces-first-tenant-in-astoria-queens', 'Development', 'Office space comes online in Astoria', 6, 'Completion is only the start of a building’s working life.'],
  ['43/stellar-management-completes-astoria-pointe--53748-sf-office-building', 'Development', 'A completed commercial project in Queens', 4, 'Commercial property work includes planning for the first day occupants move in.'],
  ['44/international-workplace-group-iwg-has-signed-on-as-the-anchor-tenant-at-a-brand-new-office-building-in-astoria-queens', 'Leasing', 'Finding a first tenant for a new workplace', 5, 'An anchor tenant helps shape how a new workplace will fit into a neighborhood.']
];
export const articleUrl = s => company + '/news/' + s[0];

export const legalPages = {
  'terms': ['Terms of this demonstration', 'This is a sample interface for reviewing public real-estate browsing patterns. Listings, prices and property imagery are illustrative. An inquiry made here does not establish any tenancy, transaction or service.'],
  'privacy-policy': ['Privacy in this demonstration', 'Rental searches are reflected in the page address. Contact fields are processed locally for interface testing and are not sent to a server. Do not enter personal information.'],
  'credits': ['Credits', 'Northline Living is an independent interface study with original styling, illustrative property imagery and locally managed sample data.'],
  'dhr-notice': ['Reasonable accommodations', 'For the formal notice and the original company’s process, use the corresponding page on the original website. This review has no housing operations.']
};
