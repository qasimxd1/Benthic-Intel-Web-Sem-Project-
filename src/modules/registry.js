import Module01DepthScroll from '../components/modules/Module01DepthScroll.jsx';
import Module02BasinMatrix from '../components/modules/Module02BasinMatrix.jsx';
import Module03DepthComparator from '../components/modules/Module03DepthComparator.jsx';
import Module04MappingMatrix from '../components/modules/Module04MappingMatrix.jsx';
import Module05ExpeditionLogs from '../components/modules/Module05ExpeditionLogs.jsx';
import Module06SeaLevel from '../components/modules/Module06SeaLevel.jsx';
import Module07DiveHub from '../components/modules/Module07DiveHub.jsx';
import Module08FishingLedger from '../components/modules/Module08FishingLedger.jsx';
import Module09PolicyTracker from '../components/modules/Module09PolicyTracker.jsx';
import Module10Traceability from '../components/modules/Module10Traceability.jsx';
import Module11BiodiversityMap from '../components/modules/Module11BiodiversityMap.jsx';
import Module12CitizenScience from '../components/modules/Module12CitizenScience.jsx';
import Module13Submersible from '../components/modules/Module13Submersible.jsx';
import Module14Triage from '../components/modules/Module14Triage.jsx';
import Module15Pledges from '../components/modules/Module15Pledges.jsx';
import Module16OfflinePwa from '../components/modules/Module16OfflinePwa.jsx';

export const GROUPS = {
  Explore: { path: '/explore', icon: 'bi-compass', description: 'Modules 1 to 6: depth, basins, mapping, history and sea-level risk.' },
  Act: { path: '/act', icon: 'bi-tools', description: 'Modules 7 to 12: tourism, fishing, policy, traceability, biodiversity and citizen science.' },
  Engage: { path: '/engage', icon: 'bi-people', description: 'Modules 13 to 16: submersible simulator, triage, pledges and offline tools.' },
};

export const MODULES = [
  { id: 1, group: 'Explore', icon: 'bi-water', title: 'Vertical Ocean-Depth Descent', summary: 'Scroll from the surface to 10,935 m and meet the submersibles and creatures.', component: Module01DepthScroll },
  { id: 2, group: 'Explore', icon: 'bi-bar-chart-line', title: 'Ocean Basin Matrix', summary: 'Compare the five oceans on temperature, biodiversity and shipping lanes.', component: Module02BasinMatrix },
  { id: 3, group: 'Explore', icon: 'bi-sliders', title: 'Depth and Creature Comparator', summary: 'Slide between depths, compare two depths and see pressure and life.', component: Module03DepthComparator },
  { id: 4, group: 'Explore', icon: 'bi-pie-chart', title: 'Bathymetric Mapping Matrix', summary: 'How much of the seafloor is mapped, and when it could be complete.', component: Module04MappingMatrix },
  { id: 5, group: 'Explore', icon: 'bi-journal-text', title: 'Historical Expedition Logs', summary: 'Searchable expedition logbook with add, edit and delete, saved in IndexedDB.', component: Module05ExpeditionLogs },
  { id: 6, group: 'Explore', icon: 'bi-cloud-lightning-rain', title: 'Sea Level Rise Engine', summary: 'Model sea-level rise for Karachi, Alexandria, Mumbai and Dhaka Delta.', component: Module06SeaLevel },
  { id: 7, group: 'Act', icon: 'bi-geo-alt', title: 'Scuba and Marine Tourism Hub', summary: 'Filter dive sites by clarity and safety, save favourites, plan a dive.', component: Module07DiveHub },
  { id: 8, group: 'Act', icon: 'bi-globe-americas', title: 'Sustainable Fishing Ledger', summary: 'Fishing zones on a map, their rules, and a compliance catch ledger.', component: Module08FishingLedger },
  { id: 9, group: 'Act', icon: 'bi-file-earmark-text', title: 'Conservation and Policy Tracker', summary: 'Treaty timeline, filters, and the protected-ocean meter against 30 by 30.', component: Module09PolicyTracker },
  { id: 10, group: 'Act', icon: 'bi-upc-scan', title: 'Seafood Traceability Tracker', summary: 'Enter or scan a product code to see origin, handling and status.', component: Module10Traceability },
  { id: 11, group: 'Act', icon: 'bi-map', title: 'Live Marine Biodiversity Map', summary: 'Live OBIS sightings on a world map with species and depth filters.', component: Module11BiodiversityMap },
  { id: 12, group: 'Act', icon: 'bi-camera', title: 'Citizen Science Portal', summary: 'Log sightings with a validated form and photo, then filter and edit them.', component: Module12CitizenScience },
  { id: 13, group: 'Engage', icon: 'bi-submarine', title: 'Virtual Submersible Mode', summary: 'Dive your own submersible with hold-to-descend controls and ambient sound.', component: Module13Submersible },
  { id: 14, group: 'Engage', icon: 'bi-cpu', title: 'AI-Justified Triage Simulator', summary: 'Submit a report and see category, priority, department and why.', component: Module14Triage },
  { id: 15, group: 'Engage', icon: 'bi-flag', title: 'Coastline Pact and Pledge Hub', summary: 'Sign ocean pledges, follow coastal areas and watch progress.', component: Module15Pledges },
  { id: 16, group: 'Engage', icon: 'bi-wifi-off', title: 'Offline-First PWA Diagnostics', summary: 'Check service worker, caches, storage and install the app.', component: Module16OfflinePwa },
];

export function getModule(id) {
  return MODULES.find((m) => m.id === Number(id));
}
