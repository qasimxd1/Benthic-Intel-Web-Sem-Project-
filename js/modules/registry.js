/* Module registry: groups and the 16 module cards (same titles, icons and summaries as the React version). */
(function (BI) {
  'use strict';

  const GROUPS = {
    Explore: { path: '/explore', icon: 'bi-compass', description: 'Modules 1 to 6: depth, basins, mapping, history and sea-level risk.' },
    Act: { path: '/act', icon: 'bi-tools', description: 'Modules 7 to 12: tourism, fishing, policy, traceability, biodiversity and citizen science.' },
    Engage: { path: '/engage', icon: 'bi-people', description: 'Modules 13 to 16: submersible simulator, triage, pledges and offline tools.' },
  };

  const CARDS = [
    { id: 1, group: 'Explore', icon: 'bi-water', title: 'Vertical Ocean-Depth Descent', summary: 'Scroll from the surface to 10,935 m and meet the submersibles and creatures.' },
    { id: 2, group: 'Explore', icon: 'bi-bar-chart-line', title: 'Ocean Basin Matrix', summary: 'Compare the five oceans on temperature, biodiversity and shipping lanes.' },
    { id: 3, group: 'Explore', icon: 'bi-sliders', title: 'Depth and Creature Comparator', summary: 'Slide between depths, compare two depths and see pressure and life.' },
    { id: 4, group: 'Explore', icon: 'bi-pie-chart', title: 'Bathymetric Mapping Matrix', summary: 'How much of the seafloor is mapped, and when it could be complete.' },
    { id: 5, group: 'Explore', icon: 'bi-journal-text', title: 'Historical Expedition Logs', summary: 'Searchable expedition logbook with add, edit and delete, saved in IndexedDB.' },
    { id: 6, group: 'Explore', icon: 'bi-cloud-lightning-rain', title: 'Sea Level Rise Engine', summary: 'Model sea-level rise for Karachi, Alexandria, Mumbai and Dhaka Delta.' },
    { id: 7, group: 'Act', icon: 'bi-geo-alt', title: 'Scuba and Marine Tourism Hub', summary: 'Filter dive sites by clarity and safety, save favourites, plan a dive.' },
    { id: 8, group: 'Act', icon: 'bi-globe-americas', title: 'Sustainable Fishing Ledger', summary: 'Fishing zones on a map, their rules, and a compliance catch ledger.' },
    { id: 9, group: 'Act', icon: 'bi-file-earmark-text', title: 'Conservation and Policy Tracker', summary: 'Treaty timeline, filters, and the protected-ocean meter against 30 by 30.' },
    { id: 10, group: 'Act', icon: 'bi-upc-scan', title: 'Seafood Traceability Tracker', summary: 'Enter or scan a product code to see origin, handling and status.' },
    { id: 11, group: 'Act', icon: 'bi-map', title: 'Live Marine Biodiversity Map', summary: 'Live OBIS sightings on a world map with species and depth filters.' },
    { id: 12, group: 'Act', icon: 'bi-camera', title: 'Citizen Science Portal', summary: 'Log sightings with a validated form and photo, then filter and edit them.' },
    { id: 13, group: 'Engage', icon: 'bi-submarine', title: 'Virtual Submersible Mode', summary: 'Dive your own submersible with hold-to-descend controls and ambient sound.' },
    { id: 14, group: 'Engage', icon: 'bi-cpu', title: 'AI-Justified Triage Simulator', summary: 'Submit a report and see category, priority, department and why.' },
    { id: 15, group: 'Engage', icon: 'bi-flag', title: 'Coastline Pact and Pledge Hub', summary: 'Sign ocean pledges, follow coastal areas and watch progress.' },
    { id: 16, group: 'Engage', icon: 'bi-wifi-off', title: 'Offline-First PWA Diagnostics', summary: 'Check service worker, caches, storage and install the app.' },
  ];

  // Each entry links the card data to its module implementation (BI.modules[id]).
  const MODULES = CARDS.map((c) => ({ ...c }));

  BI.registry = {
    GROUPS,
    MODULES,
    getModule(id) {
      const n = Number(id);
      return MODULES.find((m) => m.id === n);
    },
  };
})((window.BI = window.BI || {}));
