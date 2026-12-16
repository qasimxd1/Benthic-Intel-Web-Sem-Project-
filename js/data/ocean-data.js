/* Converted from src/data/oceanData.js (ES module -> classic script). Logic unchanged. */
(function (BI) {
'use strict';
/**
 * Bundled reference data (offline-safe).
 * Figures are approximate, for teaching and demonstration, and must be checked against
 * the sources listed in docs/API_AND_DATA.md before any real-world use. All user-entered
 * records in this app are dummy or test data.
 */

const DISCOVERED_LIMIT_M = 10935; // Challenger Deep, approximate maximum depth

const DEPTH_ZONES = [
  {
    id: 'sunlight',
    name: 'Sunlight zone (epipelagic)',
    from: 0,
    to: 200,
    tempBand: '20 to 28 °C (approx.)',
    creatures: ['Sea turtles', 'Tuna', 'Dolphins', 'Sardine schools'],
    fact: 'Enough sunlight reaches here for photosynthesis, so most ocean food webs start in this layer.',
  },
  {
    id: 'twilight',
    name: 'Twilight zone (mesopelagic)',
    from: 200,
    to: 1000,
    tempBand: '5 to 20 °C (approx.)',
    creatures: ['Lanternfish', 'Hatchetfish', 'Giant squid (sightings)'],
    fact: 'Dim light only. Many animals here migrate upward at night to feed.',
  },
  {
    id: 'midnight',
    name: 'Midnight zone (bathypelagic)',
    from: 1000,
    to: 4000,
    tempBand: '2 to 5 °C (approx.)',
    creatures: ['Anglerfish', 'Vampire squid', 'Gulper eels'],
    fact: 'No sunlight. Many animals here produce their own light, called bioluminescence.',
  },
  {
    id: 'abyssal',
    name: 'Abyssal zone',
    from: 4000,
    to: 6000,
    tempBand: '1 to 3 °C (approx.)',
    creatures: ['Sea cucumbers', 'Tripod fish', 'Xenophyophores'],
    fact: 'Cold, dark plains covered in sediment. Food arrives mostly as slowly falling "marine snow".',
  },
  {
    id: 'hadal',
    name: 'Hadal zone (trenches)',
    from: 6000,
    to: DISCOVERED_LIMIT_M,
    tempBand: '1 to 3 °C (approx.)',
    creatures: ['Amphipods', 'Snailfish', 'Holothurians'],
    fact: 'Found only in deep trenches. Pressure here is more than 600 times surface pressure.',
  },
];

const SUBMERSIBLES = [
  { name: 'Trieste', year: 1960, depthM: 10911, crew: 'Jacques Piccard and Don Walsh', note: 'First crewed descent to Challenger Deep, 23 January 1960.' },
  { name: 'Deepsea Challenger', year: 2012, depthM: 10908, crew: 'James Cameron', note: 'Solo crewed descent to Challenger Deep in 2012.' },
  { name: 'Limiting Factor', year: 2019, depthM: 10925, crew: 'Victor Vescovo', note: 'Full-depth dives during the 2019 Five Deeps campaign.' },
  { name: 'Alvin', year: 1964, depthM: 4500, crew: 'Woods Hole Oceanographic Institution', note: 'Long-serving research submersible; rated to 4,500 m.' },
];

const OCEANS = [
  { id: 'pacific', name: 'Pacific', lat: 0, lon: -150, areaKm2: 165250000, meanDepthM: 4280, maxDepthM: 10935, meanTempC: 13.0, biodiversity: 9, shippingLanes: 8 },
  { id: 'atlantic', name: 'Atlantic', lat: 0, lon: -30, areaKm2: 106460000, meanDepthM: 3646, maxDepthM: 8376, meanTempC: 16.9, biodiversity: 7, shippingLanes: 9 },
  { id: 'indian', name: 'Indian', lat: -20, lon: 80, areaKm2: 70560000, meanDepthM: 3741, maxDepthM: 7725, meanTempC: 17.1, biodiversity: 8, shippingLanes: 8 },
  { id: 'southern', name: 'Southern', lat: -60, lon: 0, areaKm2: 20327000, meanDepthM: 3270, maxDepthM: 7432, meanTempC: 5.0, biodiversity: 6, shippingLanes: 3 },
  { id: 'arctic', name: 'Arctic', lat: 85, lon: 0, areaKm2: 14060000, meanDepthM: 1205, maxDepthM: 5550, meanTempC: -1.5, biodiversity: 4, shippingLanes: 4 },
];

const WORLD_OCEAN_AREA_KM2 = 361000000; // approximate total ocean area

const SEAFLOOR_MAPPING = {
  mappedPct: 25,
  yearLabel: '2026 (reported)',
  note: 'Seabed 2030 reporting places roughly a quarter of the global seafloor at high-resolution mapping. Treat as approximate and check the live project pages.',
  sourceUrl: 'https://seabed2030.org',
};

const MPA_COVERAGE = {
  currentPct: 10,
  targetPct: 30,
  note: 'IUCN Protected Planet reporting puts roughly one-tenth of the ocean inside protected areas. The 30 by 30 target is for 2030.',
  sourceUrl: 'https://www.iucn.org',
};

const TREATIES = [
  {
    id: 'unclos',
    name: 'UNCLOS (UN Convention on the Law of the Sea)',
    year: 1982,
    status: 'In force',
    scope: 'Maritime zones and the legal order of the seas',
    note: 'Entered into force in 1994. It is the base legal framework for the oceans.',
    sourceUrl: 'https://www.un.org/depts/los/convention_agreements/convention_overview_convention.htm',
  },
  {
    id: 'paris',
    name: 'Paris Agreement',
    year: 2015,
    status: 'In force',
    scope: 'Climate change, including ocean warming and sea-level rise',
    note: 'Entered into force in November 2016. Sea-level rise scenarios in Module 6 relate to this goal.',
    sourceUrl: 'https://unfccc.int/process-and-meetings/the-paris-agreement',
  },
  {
    id: 'kmgbf',
    name: 'Kunming-Montreal Global Biodiversity Framework (30x30)',
    year: 2022,
    status: 'Adopted',
    scope: 'Global biodiversity, including 30% protection of land and sea by 2030',
    note: 'Adopted in December 2022. Used as the 30 percent target in Module 9.',
    sourceUrl: 'https://www.cbd.int/gbf',
  },
  {
    id: 'bbnj',
    name: 'BBNJ High Seas Treaty',
    year: 2023,
    status: 'In force',
    scope: 'Biodiversity beyond national jurisdiction (the high seas)',
    note: 'Reported to have reached 60 ratifications and entered into force in January 2026. Verify the date against the UN treaty records.',
    sourceUrl: 'https://www.un.org/',
  },
];

const DIVE_SITES = [
  { id: 'd1', name: 'Maldives Hanifaru Bay', region: 'Indian Ocean', clarityM: 25, conditions: 'Calm', safety: 4.5, type: 'Reef' },
  { id: 'd2', name: 'Red Sea Ras Mohammed', region: 'Red Sea', clarityM: 30, conditions: 'Moderate', safety: 4.6, type: 'Reef wall' },
  { id: 'd3', name: 'Sindh Coast Shelf', region: 'Arabian Sea', clarityM: 6, conditions: 'Variable', safety: 3.0, type: 'Shelf' },
  { id: 'd4', name: 'Great Barrier Reef, Ribbon Reefs', region: 'Coral Sea', clarityM: 20, conditions: 'Good', safety: 4.4, type: 'Reef' },
  { id: 'd5', name: 'Bay of Bengal Sundarbans Edge', region: 'Bay of Bengal', clarityM: 4, conditions: 'Strong currents', safety: 2.8, type: 'Estuary' },
];

const SPECIES_PRESETS = [
  { id: 'whale-shark', name: 'Whale shark', scientific: 'Rhincodon typus' },
  { id: 'green-turtle', name: 'Green sea turtle', scientific: 'Chelonia mydas' },
  { id: 'humpback', name: 'Humpback whale', scientific: 'Megaptera novaeangliae' },
  { id: 'dugong', name: 'Dugong', scientific: 'Dugong dugon' },
];

// Used when the OBIS API cannot be reached. Coordinates are approximate.
const SAMPLE_SIGHTINGS = [
  { species: 'Whale shark', lat: 4.2, lon: 73.5, date: '2026-10-02', depthM: 12 },
  { species: 'Green sea turtle', lat: 24.7, lon: 37.1, date: '2026-09-18', depthM: 6 },
  { species: 'Humpback whale', lat: -33.8, lon: 151.2, date: '2026-08-30', depthM: 0 },
  { species: 'Dugong', lat: 24.9, lon: 67.0, date: '2026-07-11', depthM: 3 },
  { species: 'Whale shark', lat: 25.1, lon: -80.4, date: '2026-06-14', depthM: 18 },
  { species: 'Green sea turtle', lat: -12.5, lon: 130.8, date: '2026-05-03', depthM: 4 },
];

const COASTAL_CITIES = [
  { id: 'karachi', name: 'Karachi', country: 'Pakistan', lat: 24.86, lon: 67.01, population: 20000000, elevationM: 8 },
  { id: 'alexandria', name: 'Alexandria', country: 'Egypt', lat: 31.2, lon: 29.92, population: 5500000, elevationM: 4 },
  { id: 'mumbai', name: 'Mumbai', country: 'India', lat: 19.07, lon: 72.87, population: 21000000, elevationM: 10 },
  { id: 'dhaka', name: 'Dhaka Delta', country: 'Bangladesh', lat: 22.3, lon: 90.2, population: 23000000, elevationM: 9 },
];

const FISHING_ZONES = [
  { id: 'fz1', name: 'Sindh shelf trawl limit', status: 'Restricted', rule: 'Closed season for juvenile protection. No catch allowed in this zone.', lat: 24.6, lon: 66.6, quotaKg: 0 },
  { id: 'fz2', name: 'Red Sea artisanal zone', status: 'Sustainable', rule: 'Quota-based line fishing. Up to 1,000 kg per trip.', lat: 27.4, lon: 34.1, quotaKg: 1000 },
  { id: 'fz3', name: 'North Sea quota zone', status: 'Managed', rule: 'Catch limits by species. Up to 500 kg per trip in this model.', lat: 56.0, lon: 3.0, quotaKg: 500 },
  { id: 'fz4', name: 'Bay of Bengal managed shelf', status: 'Managed', rule: 'Seasonal limits and gear rules. Up to 500 kg per trip in this model.', lat: 16.0, lon: 88.0, quotaKg: 500 },
];

const TRACE_PRODUCTS = {
  '8901234567890': {
    product: 'Hilsa (wild caught)',
    origin: 'Bay of Bengal',
    handling: 'Cold chain, 2 days to market',
    status: 'Sustainable',
    steps: ['Bay of Bengal boat', 'Cold storage', 'Wholesale market', 'Retail counter'],
  },
  '8901234567906': {
    product: 'Tuna loin (farmed)',
    origin: 'Mediterranean cage farm',
    handling: 'Frozen at sea, then chilled transport',
    status: 'Monitored',
    steps: ['Cage farm', 'Processing plant', 'Cold distribution', 'Retail counter'],
  },
};

const PLEDGES = [
  { id: 'p1', title: 'Reduce single-use plastics near the shore', base: 412, target: 500, icon: 'bi-recycle' },
  { id: 'p2', title: 'Support a mangrove restoration project', base: 180, target: 250, icon: 'bi-tree' },
  { id: 'p3', title: 'Log one marine sighting every month', base: 730, target: 1000, icon: 'bi-binoculars' },
];

const COASTAL_AREAS = [
  { id: 'Karachi Coast', latest: 'New sea-level scenario data added for Karachi in Module 6.' },
  { id: 'Alexandria Shore', latest: 'Coastal erosion survey summary published for the shoreline.' },
  { id: 'Mumbai Coast', latest: 'Community cleanup days listed for the next month.' },
  { id: 'Dhaka Delta', latest: 'Flood-risk triage categories updated for the delta region.' },
];

const SEED_EXPEDITIONS = [
  { id: 'seed-1872', year: 1872, name: 'HMS Challenger expedition', leader: 'C. Wyville Thomson', vessel: 'HMS Challenger', depthM: 8185, lifeObserved: 'Thousands of new deep-sea species', findings: 'Foundational deep-sea sampling that started modern oceanography.', seeded: true },
  { id: 'seed-1960', year: 1960, name: 'Trieste dive to Challenger Deep', leader: 'Jacques Piccard and Don Walsh', vessel: 'Trieste', depthM: 10911, lifeObserved: 'Flatfish seen above the seabed', findings: 'First crewed descent to the deepest known point of the ocean.', seeded: true },
  { id: 'seed-2012', year: 2012, name: 'Deepsea Challenger solo dive', leader: 'James Cameron', vessel: 'Deepsea Challenger', depthM: 10908, lifeObserved: 'Amphipods and small sediment fauna', findings: 'Solo crewed dive with a single-person submersible.', seeded: true },
  { id: 'seed-2019', year: 2019, name: 'Five Deeps Expedition', leader: 'Victor Vescovo', vessel: 'Limiting Factor', depthM: 10925, lifeObserved: 'New hadal fauna recorded across several trenches', findings: 'Full-depth dives across all five oceans.', seeded: true },
];

const RISE_PRESETS = [0.5, 1.0, 2.0];

const TRIAGE_SAMPLES = [
  { type: 'other', severity: 4, location: 'Karachi harbour', description: 'Oil sheen spreading near the harbour wall, strong smell reported by fishers.' },
  { type: 'stranded', severity: 3, location: 'Sindh coast, beach 5', description: 'Juvenile dolphin stranded on the sand, still breathing.' },
  { type: 'other', severity: 3, location: 'Dhaka Delta village', description: 'Flood water rising fast, families with children trapped on the roofs.' },
];

const TRIAGE_TYPES = [
  { value: 'other', label: 'Not sure (let the engine decide)' },
  { value: 'pollution', label: 'Pollution' },
  { value: 'stranded', label: 'Stranded animal' },
  { value: 'illegal-fishing', label: 'Illegal fishing' },
  { value: 'flood', label: 'Flood risk' },
];

BI.data = { DISCOVERED_LIMIT_M, DEPTH_ZONES, SUBMERSIBLES, OCEANS, WORLD_OCEAN_AREA_KM2, SEAFLOOR_MAPPING, MPA_COVERAGE, TREATIES, DIVE_SITES, SPECIES_PRESETS, SAMPLE_SIGHTINGS, COASTAL_CITIES, FISHING_ZONES, TRACE_PRODUCTS, PLEDGES, COASTAL_AREAS, SEED_EXPEDITIONS, RISE_PRESETS, TRIAGE_SAMPLES, TRIAGE_TYPES };
})((window.BI = window.BI || {}));
