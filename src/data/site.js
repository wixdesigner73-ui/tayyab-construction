import raw from './services.json';

export const SITE = {
  name: 'Tayyab Construction Company',
  url: 'https://tayyabconstructioncompany.com',
  phone: '+92 321 8889004',
  phoneHref: 'tel:+923218889004',
  email: 'info@tayyabconstruction.com',
  locations: 'Lahore, Islamabad, Pakistan',
  year: new Date().getFullYear(),
};

export const NAV = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about-us/' },
  { label: 'Services', to: '/our-services/' },
  { label: 'Projects', to: '/projects/' },
  { label: 'Careers', to: '/careers/' },
];

export const IMG = (n) => `${import.meta.env.BASE_URL}img/${n}`;

// one image per service page (company photographs first, then stock)
const imgBySlug = {
  'our-services': 'crane.webp',
  'residential-construction-services': 'housenight.webp',
  'house-construction-services': 'site-brickwork.webp',
  'apartment-construction-services': 'apartments.webp',
  'villa-construction-services': 'villa.webp',
  'pent-house-construction-services': 'living.webp',
  'farmhouse-construction-services': 'field.webp',
  'commercial-construction-services': 'towers.webp',
  'commercial-plaza-construction-services': 'citynight.webp',
  'marquee-construction-services': 'archi.webp',
  'hospital-and-healthcare-construction-services': 'corridor.webp',
  'school-and-college-building-construction-services': 'renovation.webp',
  'hotel-and-restaurant-building-construction-services': 'site-tower.webp',
  'industrial-factory-construction-services': 'towercrane.webp',
  'textile-mill-construction-services': 'climb.webp',
  'pharmaceutical-factory-construction-services': 'inspector.webp',
  'flour-mill-construction-services': 'rebar.webp',
  'rice-mill-construction-services': 'team.webp',
  'warehouse-storage-construction-services': 'warehouse.webp',
  'warehouse-construction-services': 'project-storage.webp',
  'godown-construction-services': 'apartment.webp',
  'cold-storage-construction-services': 'project-coldstorage.webp',
  'agricultural-livestock-construction-services': 'agri.webp',
  'cattle-shed-construction-company': 'cattle.webp',
  'dairy-shed-construction-services': 'dairy.webp',
  'goat-shed-construction-company': 'livestock.webp',
  'poultry-farm-construction-service': 'poultry.webp',
  'technical-and-finishing-services': 'plans.webp',
  'building-material-analysis-services': 'site-foundation.webp',
  'building-quality-analysis-services': 'inspector.webp',
  'interior-finishing-services': 'interior.webp',
  'exterior-finishing-services': 'archi.webp',
  'map-drawing-services': 'blueprint.webp',
  'real-estate-consultancy': 'citynight.webp',
  'residential-real-estate-consultancy': 'housenight.webp',
  'commercial-real-estate-consultancy': 'towers.webp',
};
// avoid dupes that read wrong: inspector reused -> give quality analysis a different frame
imgBySlug['building-quality-analysis-services'] = 'team.webp';
imgBySlug['rice-mill-construction-services'] = 'crane.webp';
imgBySlug['exterior-finishing-services'] = 'apartment.webp';
imgBySlug['godown-construction-services'] = 'warehouse.webp';
imgBySlug['warehouse-storage-construction-services'] = 'project-storage.webp';
imgBySlug['warehouse-construction-services'] = 'warehouse.webp';
imgBySlug['real-estate-consultancy'] = 'plans.webp';
imgBySlug['technical-and-finishing-services'] = 'blueprint.webp';
imgBySlug['map-drawing-services'] = 'project-map.webp';

const nameFix = {
  'industrial-factory-construction-services': 'Industrial & Factory Construction Services',
  'warehouse-storage-construction-services': 'Warehouse & Storage Construction Services',
  'agricultural-livestock-construction-services': 'Agricultural & Livestock Construction Services',
  'pent-house-construction-services': 'Penthouse Construction Services',
};
export const SERVICES = raw.map((s) => {
  const slug = s.path.split('/').filter(Boolean).pop();
  return { ...s, name: nameFix[slug] || s.name, slug, image: IMG(imgBySlug[slug] || 'crane.webp') };
});
export const serviceByPath = (p) => SERVICES.find((s) => s.path === p);
export const categories = SERVICES.filter((s) => s.parent === '/our-services/');
export const childrenOf = (path) => SERVICES.filter((s) => s.parent === path);

export const CATEGORY_ORDER = [
  '/our-services/residential-construction-services/',
  '/our-services/commercial-construction-services/',
  '/our-services/industrial-factory-construction-services/',
  '/our-services/warehouse-storage-construction-services/',
  '/our-services/agricultural-livestock-construction-services/',
  '/our-services/technical-and-finishing-services/',
  '/our-services/real-estate-consultancy/',
];

export const FOUR = [
  { n: '01', title: 'Residential Construction', text: 'Homes, villas, farmhouses, apartments, and penthouses delivered with structured planning and professional execution.', to: '/our-services/residential-construction-services/' },
  { n: '02', title: 'Commercial Construction', text: 'Commercial plazas, offices, healthcare facilities, educational buildings, hotels, and restaurants.', to: '/our-services/commercial-construction-services/' },
  { n: '03', title: 'Industrial & Factory Construction', text: 'Industrial facilities, textile mills, pharmaceutical factories, flour mills, and rice mills.', to: '/our-services/industrial-factory-construction-services/' },
  { n: '04', title: 'Warehouses & Agricultural Facilities', text: 'Warehouses, godowns, cold storage, cattle sheds, dairy sheds, and livestock facilities.', to: '/our-services/warehouse-storage-construction-services/' },
];

export const TICKER = ['Residential Construction', 'Commercial Construction', 'Industrial Projects', 'Architectural Planning', 'Interior Finishing', 'Exterior Finishing', 'Structural Inspection', 'Real Estate Consultancy'];

export const STATS = [
  { n: 100, suffix: '+', label: 'Residential Projects' },
  { n: 30, suffix: '+', label: 'Commercial Projects' },
  { n: 11, suffix: '+', label: 'Industrial Projects' },
  { n: 5, suffix: '+', label: 'Government Projects' },
];

export const GALLERY = [
  { src: IMG('site-foundation.webp'), alt: 'Foundation reinforcement being inspected on a Tayyab Construction site', cap: 'Foundation reinforcement' },
  { src: IMG('site-tower.webp'), alt: 'Concrete placing bucket lifted beside a tower under construction', cap: 'Structure going up' },
  { src: IMG('rebar.webp'), alt: 'Workers on a reinforced concrete deck', cap: 'Concrete and steel' },
  { src: IMG('site-brickwork.webp'), alt: 'Brick masonry and plinth work in progress', cap: 'Masonry and plinth work' },
  { src: IMG('project-storage.webp'), alt: 'Storage facility under construction with cranes and machinery', cap: 'Storage facility' },
  { src: IMG('team.webp'), alt: 'Site supervisors reviewing a concrete deck', cap: 'Site supervision' },
  { src: IMG('climb.webp'), alt: 'Workers assembling reinforcement cages on a high-rise site', cap: 'Reinforcement works' },
  { src: IMG('project-coldstorage.webp'), alt: 'Interior of a cold storage building under construction', cap: 'Cold storage interior' },
  { src: IMG('project-villa.webp'), alt: 'Residential villa under construction', cap: 'Residential villa' },
];

export const SECTORS = [
  { title: 'Commercial', text: 'Plazas, offices, hospitals, schools, hotels and restaurants built to function from day one.', img: IMG('towers.webp'), to: '/our-services/commercial-construction-services/' },
  { title: 'Residential', text: 'Houses, villas, farmhouses, apartments and penthouses built for long-term living.', img: IMG('housenight.webp'), to: '/our-services/residential-construction-services/' },
  { title: 'Industrial', text: 'Factories, mills, warehouses and agricultural facilities, ready for operations.', img: IMG('warehouse.webp'), to: '/our-services/industrial-factory-construction-services/' },
];

// Only verified projects from tayyabconstructioncompany.com
export const PROJECTS = [
  { title: 'Residential Villa', cat: 'Residential', img: IMG('project-villa.webp'), text: 'A modern villa defined by clean lines, layered volumes and open terraces. The multi-level layout maximises natural light and ventilation while maintaining privacy, with premium construction standards and attention to structural detail.' },
  { title: 'Storage Facility', cat: 'Warehouse & Storage', img: IMG('project-storage.webp'), text: 'Storage facility construction by Tayyab Construction Company.' },
  { title: 'Cold Storage', cat: 'Warehouse & Storage', img: IMG('project-coldstorage.webp'), text: 'Cold storage building shown under construction.' },
  { title: 'Foundation Works', cat: 'Residential', img: IMG('site-foundation.webp'), text: 'Reinforcement inspection ahead of foundation concrete.' },
  { title: 'Map Drawing', cat: 'Architectural Planning', img: IMG('project-map.webp'), text: 'Recent map drawing completed by Tayyab Construction Company.' },
];

export const STAGES4 = [
  { n: 'Stage 1', t: 'Planning', d: 'Review project requirements, drawings, site conditions, and feasibility.' },
  { n: 'Stage 2', t: 'Estimation', d: 'Prepare cost estimates, material considerations, and project planning.' },
  { n: 'Stage 3', t: 'Construction', d: 'Manage construction activities, site coordination, supervision, and quality control.' },
  { n: 'Stage 4', t: 'Handover', d: 'Complete finishing, inspection, final quality checks, and project handover.' },
];

export const FAQS = [
  { q: 'What construction services do you provide?', a: 'Tayyab Construction Company provides residential, commercial, industrial and factory, warehouse and storage, and agricultural and livestock construction, along with technical and finishing services and real estate consultancy across Pakistan.' },
  { q: 'Do you handle residential and commercial construction?', a: 'Yes. The company builds houses, villas, farmhouses, apartments and penthouses, as well as commercial plazas, offices, healthcare facilities, educational buildings, hotels and restaurants.' },
  { q: 'Do you provide architectural planning?', a: 'Yes. Map drawing and architectural planning are part of our technical services, so drawings and construction planning can be handled before work starts on site.' },
  { q: 'Do you offer building material analysis?', a: 'Yes. Building material analysis and building quality analysis are offered as dedicated technical services to support structural integrity and informed material selection.' },
  { q: 'Which cities and regions do you serve?', a: 'We deliver projects across Pakistan, with offices in Lahore and Islamabad. Contact us with your location and we will confirm how we can support the project.' },
  { q: 'How can I request a construction quotation?', a: 'Use the Get a Quote button or the contact form, call +92 321 8889004, or email info@tayyabconstruction.com. Share your drawings or site details and the team will respond with next steps.' },
];

export const QUALITY_POINTS = ['Daily site supervision', 'Quality inspections', 'Material analysis', 'Structural evaluation', 'Construction standards', 'Professional workmanship'];

export const PRINCIPLES = [
  { t: 'Planning comes first.', d: 'Detailed site analysis, precise cost estimation and strategic material selection are integrated into the early stages to minimise risk.' },
  { t: 'Quality is controlled on site.', d: 'Skilled labour, experienced supervisors and structured workflows keep every phase monitored without compromising workmanship.' },
  { t: 'Communication stays open.', d: 'Transparent channels and regular updates align project milestones with client requirements.' },
];
