from docx import Document
from docx.shared import Pt, RGBColor, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

TEAL = RGBColor(0x0E, 0x6E, 0x7E)
NAVY = RGBColor(0x0B, 0x25, 0x45)
doc = Document()
for s in doc.sections:
    s.left_margin = s.right_margin = Cm(2.2)
    s.top_margin = s.bottom_margin = Cm(2)
doc.styles["Normal"].font.name = "Calibri"
doc.styles["Normal"].font.size = Pt(10.5)
for name, size in [("Heading 1", 16), ("Heading 2", 13), ("Heading 3", 11)]:
    h = doc.styles[name]; h.font.name = "Calibri"; h.font.size = Pt(size); h.font.bold = True
    h.font.color.rgb = NAVY if name != "Heading 3" else TEAL

def shade(cell, hexc):
    tcPr = cell._tc.get_or_add_tcPr(); shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear"); shd.set(qn("w:color"), "auto"); shd.set(qn("w:fill"), hexc); tcPr.append(shd)

def para(text, bold=False, italic=False, size=None, color=None, align=None):
    p = doc.add_paragraph(); r = p.add_run(text); r.bold = bold; r.italic = italic
    if size: r.font.size = Pt(size)
    if color: r.font.color.rgb = color
    if align is not None: p.alignment = align
    p.paragraph_format.space_after = Pt(6); return p

def bullets(items):
    for it in items:
        p = doc.add_paragraph(style="List Bullet"); p.add_run(it); p.paragraph_format.space_after = Pt(2)

def labeled(label, text):
    p = doc.add_paragraph(); r = p.add_run(label + " "); r.bold = True; r.font.color.rgb = TEAL
    p.add_run(text); p.paragraph_format.space_after = Pt(4)

def table(headers, rows, widths=None):
    t = doc.add_table(rows=1, cols=len(headers)); t.style = "Table Grid"
    for i, h in enumerate(headers):
        c = t.rows[0].cells[i]; c.text = ""; r = c.paragraphs[0].add_run(h)
        r.bold = True; r.font.size = Pt(9.5); r.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF); shade(c, "0B2545")
    for row in rows:
        cells = t.add_row().cells
        for i, v in enumerate(row):
            cells[i].text = ""; rr = cells[i].paragraphs[0].add_run(str(v)); rr.font.size = Pt(9)
    if widths:
        for row in t.rows:
            for i, w in enumerate(widths): row.cells[i].width = Cm(w)
    doc.add_paragraph().paragraph_format.space_after = Pt(2)

def code(text):
    p = doc.add_paragraph(); r = p.add_run(text); r.font.name = "Consolas"; r.font.size = Pt(8.5)
    p.paragraph_format.left_indent = Cm(0.5); p.paragraph_format.space_after = Pt(6)

def module_page(num, title, purpose, controls, data_state, components, demo, snippet, viva, snippet2=None):
    doc.add_page_break()
    doc.add_heading(f"Module {num}: {title}", level=1)
    labeled("Purpose.", purpose)
    labeled("Inputs and controls.", controls)
    labeled("Data, APIs and state.", data_state)
    labeled("Reusable components used.", components)
    doc.add_heading("Demonstration steps", level=3); bullets(demo)
    doc.add_heading("Key code", level=3); code(snippet)
    if snippet2: code(snippet2)
    doc.add_heading("Viva points", level=3); bullets(viva)

# ---------- Title page ----------
para("", space_after=30) if False else para("")
para("Lahore Garrison University · Department of Software Engineering", size=11, color=TEAL, align=WD_ALIGN_PARAGRAPH.CENTER)
para("Web Engineering (Lab), SEE6503 · Fall 2026", size=11, align=WD_ALIGN_PARAGRAPH.CENTER)
para("")
para("Benthic Intel: Marine Dynamics Hub", bold=True, size=26, color=NAVY, align=WD_ALIGN_PARAGRAPH.CENTER)
para("Semester Project Report", size=14, align=WD_ALIGN_PARAGRAPH.CENTER)
para("")
table(["Item", "Detail"], [
    ["Group number", "[Enter your group number]"],
    ["Group leader", "Muhammad Qasim Shafique (Fa24-BSSE-220-D)"],
    ["Members", "M. Shehroz Awan (Fa24-BSSE-205-D); Taha Sadiq (Fa24-BSSE-199-D); Zain (Fa24-BSSE-219-D)"],
    ["Course instructor", "Ms. Laraib Tariq"],
    ["Topic", "Own real-life topic, pending written approval from the instructor. Closest to Topic 10 (Real-World Website Study and Core Feature Rebuild)."],
    ["Live link", "[Paste your GitHub Pages link]"],
    ["Repository", "[Paste your GitHub repository link]"],
    ["Submission date", "20 December 2026"],
], widths=[4, 12.5])
para("Note for the group: the Topic Registration Sheet asks for the topic number and title. Get written approval first, because the topic is not in the instructor's list.", italic=True, size=9)
doc.add_page_break()

# ---------- Contribution ----------
doc.add_heading("Contribution Table", level=1)
para("Roles below are a suggested split. Edit them so they match what each member really did. Marks are individual and the viva and Git history check this.", italic=True, size=9)
table(["Member", "Roll number", "Role", "Specific tasks"], [
    ["Muhammad Qasim Shafique (Leader)", "Fa24-BSSE-220-D", "Project lead, deployment", "Project setup, routing (HashRouter), OceanContext, GitHub Pages workflow, GCR submission"],
    ["M. Shehroz Awan", "Fa24-BSSE-205-D", "UI/UX design", "Oceanic CSS theme, Bootstrap layout, glassmorphism, responsive checks, accessibility"],
    ["Taha Sadiq", "Fa24-BSSE-199-D", "Components and APIs", "Open-Meteo and OBIS integration, useOceanApi, useIndexedStore, IndexedDB service, Modules 2, 5, 11"],
    ["Zain", "Fa24-BSSE-219-D", "Testing and documentation", "Unit tests, test case sheet, Lighthouse checks, screenshots, triage engine, Modules 14 and 16, demo video"],
], widths=[3.8, 2.8, 3.4, 6.5])

# ---------- Intro ----------
doc.add_heading("1. Introduction and Objectives", level=1)
para("Most people cannot see how the ocean is measured, who protects it, or how rising seas threaten coastal cities. Scientific data is spread across agencies and is written for specialists. Benthic Intel brings the main facts into one free web application. It runs entirely in the browser, uses free public data, and works offline after the first visit.")
labeled("Target users.", "Students, coastal residents in Karachi and Alexandria, divers, fishers, researchers and civic planners.")
labeled("Scope.", "Sixteen modules in three groups (Explore, Act, Engage), a scroll-based opening, live data from two public APIs, browser storage with full CRUD, a rule-based triage simulator and a PWA.")
doc.add_heading("Objectives", level=3)
bullets([
    "O1: Make ocean depth, mapping and biodiversity understandable through an immersive interface.",
    "O2: Connect global ocean data to local decisions in coastal cities.",
    "O3: Provide working CRUD tools for expedition logs, sightings, catches and reports.",
    "O4: Deliver a free, offline-capable application on GitHub Pages.",
    "O5: Follow sound engineering practice: modular code, validation, tests, accessibility and documentation.",
])

# ---------- Background ----------
doc.add_heading("2. Background and Existing Websites", level=1)
para("Technologies used: HTML5 for semantic structure; CSS3 for theming, animation and responsive layout; Bootstrap 5 and React-Bootstrap for the grid and components; JavaScript (ES6+) for logic; React 18 with Vite 5 for the single-page application; React Router 6 for routing; the Context API for shared state; fetch for REST APIs; localStorage and IndexedDB for persistence; and a service worker for offline use.")
table(["Website", "What it does well", "What Benthic Intel adds"], [
    ["Global Fishing Watch (globalfishingwatch.org)", "Tracks vessel activity on a world map and shows fishing effort.", "Simpler local fishing rules and a compliance ledger for individual catches."],
    ["OBIS portal (obis.org)", "Large open archive of marine species occurrence records.", "A friendly map with filters and a fallback when the API is unavailable."],
    ["IUCN Protected Planet (protectedplanet.net)", "Official protected-area statistics and maps.", "A what-if target slider and plain-language gap calculation."],
], widths=[4.5, 6, 6])
para("Comparison sources were checked for this report. Confirm the current content of each site before the viva.", italic=True, size=9)

# ---------- Requirements ----------
doc.add_heading("3. Requirements", level=1)
doc.add_heading("Functional requirements", level=3)
bullets([
    "FR1: Show an opening depth scroll from 0 m to 10,935 m with pressure, zones, submersibles and creatures.",
    "FR2: Compare oceans by temperature (live), biodiversity and shipping lanes, with sorting and a chart view.",
    "FR3: Provide a depth comparator with single and two-depth modes.",
    "FR4: Show seafloor mapping share and a what-if completion year.",
    "FR5: Create, read, update and delete expedition logs, with search and filters.",
    "FR6: Model sea-level rise for four coastal cities with lead times.",
    "FR7 to FR16: Dive directory, fishing map and ledger, treaty tracker, traceability lookup, biodiversity map, citizen science CRUD, submersible simulator, triage engine, pledges and PWA diagnostics.",
])
doc.add_heading("Non-functional requirements", level=3)
bullets([
    "NFR1: Responsive from 360 px to 1920 px wide.",
    "NFR2: Works offline after the first visit (service worker and IndexedDB).",
    "NFR3: Accessible: semantic HTML, labels, alt text, focus outlines, reduced-motion support.",
    "NFR4: Secure: client-side validation, no raw HTML, no secrets in the repository.",
    "NFR5: Free to run and host, with no paid services.",
])
doc.add_heading("Use cases", level=3)
table(["ID", "Actor", "Use case", "Main steps"], [
    ["UC1", "Visitor", "Explore the ocean depth", "Open the home page, scroll, read zone facts, enter the dashboard"],
    ["UC2", "Student", "Maintain expedition logs", "Add, search, edit and delete an expedition"],
    ["UC3", "Citizen", "Report a sighting", "Fill the form, attach a photo, submit, later edit or delete"],
    ["UC4", "Fisher", "Check a fishing zone", "Click a zone, read rules, log a catch, see compliance"],
    ["UC5", "Officer", "Triage a report", "Describe an incident, read category, priority and rule trace"],
    ["UC6", "Visitor", "Use offline", "Visit once online, then reopen in airplane mode"],
], widths=[1.3, 2.4, 4.6, 8.2])
para("Use case diagram: actors Visitor, Student, Citizen, Fisher and Officer connect to the use cases UC1 to UC6, with the Open-Meteo and OBIS services as external actors. Draw this in draw.io or on paper and insert it here as a figure.", italic=True, size=9)

# ---------- Design ----------
doc.add_heading("4. Design", level=1)
doc.add_heading("4.1 Site map and routes", level=2)
table(["Route", "Page", "Purpose"], [
    ["/#/", "HomePage", "Depth scroll (Module 1), stats, featured modules"],
    ["/#/explore", "GroupPage (Explore)", "Modules 1 to 6 with search"],
    ["/#/act", "GroupPage (Act)", "Modules 7 to 12 with search"],
    ["/#/engage", "GroupPage (Engage)", "Modules 13 to 16 with search"],
    ["/#/module/:id", "ModulePage", "Deep link to any module (1 to 16)"],
    ["/#/about", "AboutPage", "Team, tech stack, APIs, ethics"],
    ["/#/anything-else", "NotFoundPage", "Page not found"],
], widths=[3.5, 4.5, 8.5])
doc.add_heading("4.2 Wireframes (text form)", level=2)
code("DESKTOP (1366 px)                      MOBILE (390 px)\n"
     "+-------------------------------------+  +----------------------+\n"
     "| Logo  Explore Act Engage About [m] |  | Logo         [=]     |\n"
     "+-------------------------------------+  +----------------------+\n"
     "| Module header (number, title)       |  | Module header        |\n"
     "| +---------------+ +--------------+  |  | [card]               |\n"
     "| | main content  | | side panel   |  |  | [card]               |\n"
     "| | (chart, map,  | | (controls,   |  |  | [card]               |\n"
     "| |  table)       | |  details)    |  |  |                      |\n"
     "| +---------------+ +--------------+  |  | Prev | Next          |\n"
     "| Footer                              |  | Footer               |\n"
     "+-------------------------------------+  +----------------------+")
doc.add_heading("4.3 Component tree", level=2)
code("App\n"
     "├── Navbar (reusable)\n"
     "├── main\n"
     "│   ├── HomePage\n"
     "│   │   ├── BubbleField\n"
     "│   │   ├── Module01DepthScroll\n"
     "│   │   ├── StatTile ×4\n"
     "│   │   └── ModuleCard ×4\n"
     "│   ├── GroupPage → SearchBar, ModuleCard ×n, EmptyState\n"
     "│   ├── ModulePage → Module01..16 → ModuleFrame → SectionCard, WorldMap,\n"
     "│   │                ProgressRing, CountUp, ConfirmModal, PaginationBar, ...\n"
     "│   ├── AboutPage\n"
     "│   └── NotFoundPage\n"
     "└── Footer (reusable)")
doc.add_heading("4.4 APIs and data format", level=2)
table(["Endpoint", "Method", "Example", "Response used"], [
    ["marine-api.open-meteo.com/v1/marine", "GET", "?latitude=-60&longitude=0&hourly=sea_surface_temperature,wave_height", "hourly arrays; first numeric value"],
    ["api.obis.org/v3/occurrence", "GET", "?scientificname=Rhincodon%20typus&size=80", "results[] with decimalLatitude, decimalLongitude, eventDate, depth"],
], widths=[5, 1.5, 6, 4])
doc.add_heading("4.5 State management plan", level=2)
table(["State", "Where", "Why"], [
    ["Units (m or ft), favourites, signed pledges, followed areas, online status", "Context (OceanContext) backed by localStorage", "Shared by several modules and persisted across visits"],
    ["Dive plan checklist", "useLocalStore('bi:dive-plan')", "Owned by one module but must survive reloads"],
    ["Expedition, sighting, catch, report and lookup records", "IndexedDB through useIndexedStore", "Larger, structured data with CRUD"],
    ["Form inputs, sliders, filters, selected marker, page number", "useState inside each module", "Local to one screen"],
    ["Scroll progress, submersible depth loop", "useState plus useRef", "Frequent updates; refs keep the animation loop stable"],
], widths=[6, 5, 5.5])

# ---------- Development environment ----------
doc.add_heading("5. Development Environment", level=1)
table(["Item", "Version or detail"], [
    ["Node.js", "20 LTS (18 or newer works)"],
    ["Vite", "5.4.x"],
    ["React and React DOM", "18.3.1"],
    ["React Router DOM", "6.28.x (HashRouter)"],
    ["React-Bootstrap / Bootstrap", "2.10.x / 5.3.x"],
    ["Bootstrap Icons", "1.11.x"],
    ["d3-geo, topojson-client, world-atlas", "3.1.x, 3.1.x, 2.0.x (maps)"],
    ["Playwright (screenshots only)", "1.49.x"],
    ["Browsers tested", "[Fill in: for example Chrome and Edge on Windows, Chrome on Android]"],
    ["Git repository", "[Paste link]"],
    ["Live deployment", "[Paste GitHub Pages link]"],
], widths=[6, 11.5])

# ---------- Module pages ----------
doc.add_heading("6. Implementation: One Page per Module", level=1)
para("Each module below has its own page: purpose, controls, data, the components it uses, a demonstration script, key code and viva points.")

module_page(1, "Vertical Ocean-Depth Descent", 
  "A scroll-driven descent from the surface to 10,935 m. It shows depth, pressure, zone, creatures and submersible markers, and ends with the Unknown frontier.",
  "Scroll (mouse, touch or keyboard). Enter the Dashboard and Enter Submersible Mode buttons. Units follow the header toggle.",
  "Scroll progress is measured in a useEffect listener that reads a useRef on the 420vh track. Data comes from DEPTH_ZONES and SUBMERSIBLES in oceanData.js. Units come from OceanContext.",
  "ModuleFrame, CountUp, Badge, Button (React-Bootstrap), the zone and submersible markers inside Module01.",
  ["Open the home page. Scroll slowly to 200 m. The twilight zone and lanternfish appear.",
   "Continue to 10,911 m. The Trieste marker turns grey. The pressure reads about 1,092 atm.",
   "Scroll to the end. The dashed Unknown / Yet to Be Discovered panel appears.",
   "Switch the header unit to ft. The depths convert."],
  "const range = el.offsetHeight - window.innerHeight;\nconst p = Math.min(1, Math.max(0, -rect.top / range));\nsetProgress(p);          // depth = p * 10935 m",
  ["Why useRef? It gives the track element without re-rendering.", "Explain P = 1 + depth/10 atm as an approximation.", "Why is the track 420vh? It sets how long the scroll journey lasts."],
  "const zone = DEPTH_ZONES.find(z => depth >= z.from && depth < z.to) ?? DEPTH_ZONES.at(-1);")

module_page(2, "Ocean Basin Matrix",
  "Compare the five oceans on temperature, biodiversity and shipping lanes, with sortable columns and a bar chart.",
  "Column sort buttons, a Live data switch, Table or Bar chart toggle, and a metric selector for the chart.",
  "Five parallel requests to Open-Meteo use Promise.allSettled, so a single failure does not stop the others. Fallbacks come from OCEANS in oceanData.js.",
  "ModuleFrame, SectionCard, LiveBadge, React-Bootstrap Table, ProgressBar, ButtonGroup.",
  ["Open Module 2. The badge shows Loading, then Live data or Sample data.",
   "Click Biodiversity twice. Rows reorder and aria-sort changes to descending.",
   "Switch to Bar chart and choose Shipping lanes. The bars resize.",
   "Turn off Use live data. Temperatures change to the reference values."],
  "const results = await Promise.allSettled(\n  OCEANS.map(o => fetchSeaConditions(o.lat, o.lon, controller.signal)));",
  ["Explain allSettled versus all.", "Explain how AbortController stops requests on unmount.", "Show how sorting works with a comparator."],
  "const cmp = typeof va === 'string' ? va.localeCompare(vb) : va - vb;")

module_page(3, "Depth and Creature Comparator",
  "A depth slider from 0 m to 10,935 m that shows pressure, zone, temperature band and creatures. Compare mode sets two depths side by side.",
  "Range sliders (step 50 m), compare switch, and the depth labels.",
  "Zones and creatures from DEPTH_ZONES. Pressure from the formatters utility. No API calls.",
  "SectionCard, CountUp, Form.Range, Badge, and an inline SVG water column.",
  ["Move the slider to 1,500 m. The midnight zone and anglerfish appear.",
   "Turn on Compare two depths. Set A to 500 m and B to 6,000 m.",
   "The pressure difference reads about 550 atm."],
  "<Form.Range min={0} max={DISCOVERED_LIMIT_M} step={50} value={depth}\n  onChange={e => setDepth(Number(e.target.value))} />",
  ["Why is the slider controlled?", "Explain how the SVG marker position is calculated from depth.", "Explain the pressure difference calculation."],
  "const y = (d / DISCOVERED_LIMIT_M) * 500 + 10;   // scale depth to the SVG height")

module_page(4, "Bathymetric Mapping Matrix",
  "Shows the share of seafloor mapped (about 25 percent) as an animated ring, compares maximum known depths, and projects when full mapping could finish.",
  "Rate slider from 0.5 to 5 percentage points per year.",
  "SEAFLOOR_MAPPING and OCEANS from oceanData.js. The projection is computed in the component.",
  "ProgressRing, CountUp, SectionCard, React-Bootstrap ProgressBar and Table.",
  ["Note the ring value of about 25 percent and read the source note.",
   "Set the rate to 1.5 points per year. The finish year reads about 2076.",
   "Set the rate to 5. The finish year moves much closer."],
  "const yearsLeft = (100 - mapped) / rate;\nconst finishYear = Math.round(2026 + yearsLeft);",
  ["Explain why the projection is a simple linear model.", "Explain the stroke-dashoffset ring technique.", "Why is the source and approximation note important?"],
  "strokeDashoffset={circumference * (1 - value / 100)}")

module_page(5, "Historical Expedition Logs",
  "A logbook of expeditions with add, search, filter, edit and delete. Records are stored in IndexedDB and four starter expeditions are seeded.",
  "Form fields (year, depth, name, leader, vessel, life observed, findings), search box, minimum depth filter, edit and delete buttons, pagination.",
  "useIndexedStore('expeditions', SEED_EXPEDITIONS) loads, seeds and reloads the store. Each form field is validated by validateExpedition() before saving.",
  "SectionCard, SearchBar, ConfirmModal, PaginationBar, EmptyState, LoadingSpinner, ErrorMessage.",
  ["Submit the empty form. Each field shows an error and nothing is saved.",
   "Add an expedition with a valid year, depth and text. It appears in the table.",
   "Reload the page. The record is still listed (IndexedDB persistence).",
   "Click delete, then Cancel. The record is kept. Click delete again and confirm to remove it."],
  "export async function addRecord(storeName, data) {\n  const record = { id: newId(...), createdAt: now, updatedAt: now, ...data };\n  return run(storeName, 'readwrite', s => s.put(record));\n}",
  ["Explain IndexedDB transactions and why each uses readonly or readwrite.", "Explain how seeding works and why it runs only when the store is empty.", "Explain the difference between localStorage and IndexedDB."],
  "if (hasErrors(v)) { setErrors(v); return; }   // validate before saving")

module_page(6, "Sea Level Rise and Coastal Vulnerability Engine",
  "Models the number of people exposed to sea-level rise in Karachi, Alexandria, Mumbai and Dhaka Delta, with evacuation lead times. This is an illustrative model, not a forecast.",
  "Rise slider (0 to 3 m), three preset buttons (0.5, 1.0, 2.0 m), and a sort selector.",
  "Pure functions in services/coastalModel.js. The inputs are COASTAL_CITIES values (population and elevation).",
  "SectionCard, StatTile, CountUp, ProgressBar, ButtonGroup.",
  ["Select 1.0 m. Karachi shows a 48 h lead time and an exposed population figure.",
   "Select 2.0 m. Lead times change to 72 h and the totals rise.",
   "Change the sort to name. The cards reorder."],
  "export function exposureShare(riseM, elevationM) {\n  if (!(riseM > 0)) return 0;\n  return Math.min(0.9, riseM / (elevationM * 0.5 + 1.5));\n}",
  ["Explain the exposure formula and its limits.", "Explain why this is illustrative, not a forecast.", "Explain the lead-time thresholds (tested in tests/coastalModel.test.js)."],
  "const leadHours = leadTimeHours(riseM);   // 24, 48 or 72")

module_page(7, "Scuba and Marine Tourism Hub",
  "A filterable directory of dive sites with clarity, safety stars and conditions, favourites shared through Context, and a dive-plan checklist saved to localStorage.",
  "Region select, clarity slider, safety select, search box, favourite star buttons, checklist input, tick boxes and remove buttons.",
  "DIVE_SITES from oceanData.js. Favourites from OceanContext (persisted by useLocalStore). The checklist uses useLocalStore('bi:dive-plan').",
  "SectionCard, SearchBar, EmptyState, React-Bootstrap Form, ListGroup, Badge.",
  ["Set minimum clarity to 20 m. Only deeper-clear sites remain.",
   "Star the Maldives site. The star fills and the favourites count changes.",
   "Add a checklist item such as Check tide times. A one-character item is rejected."],
  "const [plan, setPlan] = useLocalStore('bi:dive-plan', []);",
  ["Explain Context versus local state.", "Explain the custom hook useLocalStore.", "Why are the ratings labelled as a teaching dataset?"],
  "const errs = validatePlanItem(planText);\nif (hasErrors(errs)) { setPlanError(errs.text); return; }")

module_page(8, "Sustainable Fishing Ledger",
  "A world map of four fishing zones coloured by status. Clicking a zone shows its rules. A ledger checks each catch against the zone's rule.",
  "Map markers (click or keyboard), catch form (date, zone, species, kg), delete buttons with confirmation.",
  "FISHING_ZONES from oceanData.js. Catch entries are stored in IndexedDB ('catches') through useIndexedStore.",
  "WorldMap (reusable, d3-geo), SectionCard, ConfirmModal, EmptyState, LoadingSpinner, ErrorMessage.",
  ["Click the Sindh shelf marker. The rule panel shows Restricted and the closed season rule.",
   "Log a 5 kg catch in that zone. The ledger shows Review (restricted zone).",
   "Log 300 kg in the Red Sea zone. It is marked Compliant (quota 1,000 kg)."],
  "export function checkCompliance(zone, kg) {\n  if (zone.status === 'Restricted') return { ok: false, reason: '...' };\n  if (kg > zone.quotaKg) return { ok: false, reason: '...' };\n  return { ok: true, reason: '...' };\n}",
  ["Explain the compliance rule and where the quota values come from.", "Explain how d3-geo projects coordinates onto the SVG.", "Explain keyboard support for the map markers."],
  "onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && onSelect(m.id)}")

module_page(9, "Conservation and Policy Tracker",
  "A treaty timeline with status filters and search, plus a protected-ocean meter with a target slider that shows the area still to protect.",
  "Status select, search box, target slider (10 to 50 percent), reset button, source links.",
  "TREATIES and MPA_COVERAGE from oceanData.js. The area gap uses WORLD_OCEAN_AREA_KM2 (about 361 million km²).",
  "SectionCard, SearchBar, ProgressRing, EmptyState, React-Bootstrap Form and Badge.",
  ["Filter by In force. Two treaties remain.",
   "Move the target to 50 percent. The area gap increases.",
   "Open a source link in a new tab (rel=noreferrer)."],
  "const gapKm2 = Math.max(0, ((target - current) / 100) * WORLD_OCEAN_AREA_KM2);",
  ["Explain the 30 by 30 target.", "Explain why external links use target=_blank with rel=noreferrer.", "Check the treaty dates against the UN records before the viva."],
  "const treaties = TREATIES.filter(t => status === 'All' || t.status === status)")

module_page(10, "Seafood Traceability Tracker",
  "Look up a product code to see its origin, handling and status, with an origin-to-plate timeline. Optional camera scan uses the BarcodeDetector API where the browser supports it.",
  "Code input (8 to 14 digits), sample code buttons, Scan with camera and Stop camera buttons, save-as-unverified button.",
  "TRACE_PRODUCTS from oceanData.js. Unverified lookups are stored in IndexedDB ('lookups'). The camera stream lives in a useRef and is stopped on unmount.",
  "SectionCard, EmptyState, React-Bootstrap Form, Alert, Badge, Button.",
  ["Enter 12AB. A validation error appears.",
   "Click sample code 8901234567890. The origin, handling and timeline appear.",
   "Enter 1234567890123 (not in the table). Save it as an unverified lookup."],
  "const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });\nstreamRef.current = stream;   // stopped in the cleanup function",
  ["Explain feature detection for BarcodeDetector.", "Explain why the stream is stored in useRef.", "Explain the code validation rule."],
  "useEffect(() => () => stopCamera(), []);   // cleanup on unmount")

module_page(11, "Live Marine Biodiversity Map",
  "Plots recent OBIS sightings for a chosen species on a world map, with a depth-band filter and a details panel for the selected marker.",
  "Species select, depth band select, marker selection, Refresh from OBIS button.",
  "useOceanApi calls fetchSightings() from services/obisApi.js with an AbortSignal. If the request fails, bundled SAMPLE_SIGHTINGS for that species are used and labelled Sample data.",
  "WorldMap, LiveBadge, SectionCard, EmptyState, React-Bootstrap Form.",
  ["Keep Whale shark. The badge shows Live data or Sample data depending on the network.",
   "Choose Depth band 0 to 50 m. Only shallow records remain.",
   "Click a marker. The details panel shows species, date, depth and position."],
  "const api = useOceanApi((signal) => fetchSightings(species.scientific, signal), [speciesId]);",
  ["Explain the custom hook useOceanApi and its dependency array.", "Explain why the API key is not needed (OBIS is open).", "Explain the fallback behaviour."],
  "const usingLive = !api.error && api.data?.length > 0;")

module_page(12, "Citizen Science Portal",
  "A validated form for logging sightings with an optional photo, plus a feed with search, species filter, edit, delete and pagination. Stored in IndexedDB.",
  "Species (with datalist suggestions), place, latitude, longitude, Use my location, date, depth, notes, photo (1 MB max), submit and edit, feed filters, delete with confirmation.",
  "useIndexedStore('sightings'). Photos are read with FileReader and stored as a data URL. validateSighting() and validatePhotoFile() run before saving.",
  "SearchBar, ConfirmModal, PaginationBar, StatTile, CountUp, EmptyState, LoadingSpinner, ErrorMessage.",
  ["Submit a sighting with a future date. The date error appears.",
   "Attach a 2 MB image. The photo error appears and no preview is shown.",
   "Attach a small image, submit, then edit the depth. The feed card updates.",
   "Delete it and confirm."],
  "const reader = new FileReader();\nreader.onload = () => setForm(f => ({ ...f, photo: String(reader.result) }));\nreader.readAsDataURL(file);",
  ["Explain FileReader and data URLs.", "Explain why photos are limited to 1 MB.", "Explain the alt text on the photo preview."],
  "<Image src={row.photo} alt={`Photo of ${row.species} at ${row.location}`} />")

module_page(13, "Virtual Submersible Mode",
  "A submersible simulator. Hold to descend or ascend at 600 m per second, watch pressure and hull stress, meet creatures at zone boundaries, and hear an ambient hum and sonar ping.",
  "Hold-to-descend and hold-to-ascend buttons (pointer events), arrow keys, Enable sound and Mute buttons, Return to surface.",
  "Depth and movement live in useRef inside a requestAnimationFrame loop. State is updated for display. The Web Audio API creates the oscillators after a user click, because browsers block autoplay.",
  "ModuleFrame, SectionCard, Badge, ButtonGroup, a CSS porthole.",
  ["Hold Hold to descend for 3 seconds. Depth reaches about 1,800 m and an encounter banner appears.",
   "Click Enable sound, then hold to descend again. The ping plays at each new zone.",
   "Descend to 10,000 m. Hull stress turns red and the warning appears.",
   "Click Return to surface."],
  "const next = Math.min(LIMIT, Math.max(0, depthRef.current + movingRef.current * 600 * dt));\ndepthRef.current = next;",
  ["Explain requestAnimationFrame and why refs keep the loop stable.", "Explain why audio starts only after a click.", "Explain cleanup with cancelAnimationFrame and AudioContext.close()."],
  "const frame = requestAnimationFrame(step); return () => cancelAnimationFrame(frame);")

module_page(14, "AI-Justified Triage Simulator",
  "A rule-based triage engine. It assigns a category, a priority (P1 to P4), a responsible unit, and lists every rule that fired or did not fire. It is not machine learning.",
  "Type select, severity slider (1 to 5), location and description fields, Triage report button, three sample buttons, saved report list with delete.",
  "triage() in services/triageEngine.js is a pure function tested in tests/triageEngine.test.js. Reports are stored in IndexedDB ('reports').",
  "SectionCard, EmptyState, ConfirmModal, LoadingSpinner, ErrorMessage, React-Bootstrap Accordion and Badge.",
  ["Load Sample 1 (oil sheen). The result shows Pollution, P1 and the Marine Pollution Response Unit.",
   "Expand Full rule trace. R1 to R5 are listed with fired and not fired.",
   "Change the type to Not sure and the severity to 2 for a non-keyword description. The general queue is used."],
  "if (hasSevere) priority = raise(priority);\nrules.push({ id: 'R5', text: '...', fired: hasSevere });",
  ["Explain why this is rule-based, not AI, and why that is more transparent.", "Explain the rule order R1 to R5.", "Show the word-boundary regex and why 'net' does not match 'internet'."],
  "new RegExp(`\\\\b${w}`, 'i').test(text)")

module_page(15, "Coastline Pact and Community Pledge Hub",
  "Sign ocean pledges, follow coastal areas and watch progress bars move. Choices are shared through the Context API and saved to localStorage.",
  "Sign or undo buttons for each pledge, follow toggle buttons for each coastal area.",
  "PLEDGES and COASTAL_AREAS from oceanData.js. Signed and followed lists are stored in OceanContext, which uses useLocalStore.",
  "SectionCard, StatTile, CountUp, React-Bootstrap ProgressBar and Button.",
  ["Sign the plastics pledge. The button changes to Signed and the progress rises by one.",
   "Follow Karachi Coast. An update appears in the updates list.",
   "Reload the page. The choices are still there."],
  "const togglePledge = useCallback(id => setPledges(list => toggleIn(list, id)), [setPledges]);",
  ["Explain Context and how a provider supplies it.", "Explain why the value object is memoized with useMemo.", "Explain why the community total is a bundled figure, not a live count."],
  "<Button aria-pressed={signed} onClick={() => togglePledge(p.id)}>...</Button>")

module_page(16, "Offline-First PWA Diagnostics",
  "Shows the online status, service worker state, cache entries, storage estimate and IndexedDB record counts. Provides a clear-cache action and an install prompt.",
  "Refresh button, Clear live-data cache button, Install app button.",
  "navigator.serviceWorker, the Cache API, navigator.storage.estimate(), IndexedDB counts from services/db.js, and the beforeinstallprompt event. The service worker is in public/sw.js.",
  "StatTile, SectionCard, React-Bootstrap Table and Button.",
  ["Load the app once online. Open this module. Caches show entries.",
   "Switch on airplane mode and reload. The navbar shows Offline and the app still opens.",
   "Click Clear live-data cache. The API cache entries disappear and the note is shown."],
  "self.addEventListener('fetch', (event) => {\n  if (API_HOSTS.includes(url.hostname)) event.respondWith(networkFirst(request, API_CACHE));\n});",
  ["Explain network-first and cache-first strategies.", "Explain why the service worker runs only in the production build.", "Explain what is stored in IndexedDB and in localStorage."],
  "navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`)")

# ---------- Security, accessibility, testing ----------
doc.add_page_break()
doc.add_heading("7. Security, Privacy and Accessibility", level=1)
bullets([
    "Input validation: every form is validated on the client (validators.js), with messages under each field.",
    "Safe rendering: user input is rendered by React as text. No innerHTML or dangerouslySetInnerHTML is used.",
    "API keys: none are needed. The README and .env.example explain how to keep any future key out of Git.",
    "HTTPS: GitHub Pages and Vercel serve the site over HTTPS.",
    "Privacy: only dummy data is stored. Location is requested only when the user clicks Use my location.",
    "Accessibility: semantic landmarks, labelled inputs, alt text, aria-sort on tables, aria-live status messages, keyboard support for map markers, visible focus outlines, and reduced-motion support.",
])

doc.add_heading("8. Testing and Results", level=1)
para("Unit tests: 24 automated tests cover the triage engine, coastal model, validators and formatters. Run them with npm test. Record the result here after you run it: [Paste the summary line: pass/fail counts].", size=10)
para("Test case sheet: docs/TEST_CASES.csv contains 30 cases across functional, validation, persistence, responsive, accessibility and error-handling types. Their Result column reads 'Not yet run' and must be completed by the group during testing.", size=10)
table(["Check", "Device or browser", "Result", "Notes"], [
    ["Layout at 390 px", "Android phone or Chrome DevTools", "[Fill in]", "No horizontal scroll"],
    ["Layout at 768 px", "Chrome DevTools tablet", "[Fill in]", ""],
    ["Layout at 1366 px", "Desktop Chrome", "[Fill in]", ""],
    ["Browser 1", "Google Chrome", "[Fill in]", ""],
    ["Browser 2", "Microsoft Edge or Firefox", "[Fill in]", ""],
], widths=[3.5, 5, 3, 6])
doc.add_heading("Lighthouse report", level=3)
table(["Category", "Before", "After", "Improvement made"], [
    ["Performance", "[Fill in]", "[Fill in]", "[Describe, for example lazy-loading or smaller images]"],
    ["Accessibility", "[Fill in]", "[Fill in]", "[Describe, for example contrast or labels]"],
    ["Best Practices", "[Fill in]", "[Fill in]", "[Describe]"],
    ["SEO", "[Fill in]", "[Fill in]", "[Describe, for example meta description]"],
], widths=[3.5, 2.5, 2.5, 8])
doc.add_heading("Bugs found and fixed", level=3)
para("[List at least three real bugs you found during testing, with how you fixed them.]", italic=True)

# ---------- Limitations and conclusion ----------
doc.add_heading("9. Limitations and Future Work", level=1)
bullets([
    "There is no real backend, so records stay in one browser and are not shared between users.",
    "Figures are approximate teaching values. Live data depends on the Open-Meteo and OBIS services.",
    "The sea-level model is illustrative. It does not use hydrodynamic data.",
    "The triage engine is rule-based. A future version could use a trained classifier once real labelled data is available.",
    "Camera barcode scanning depends on browser support for BarcodeDetector.",
])
doc.add_heading("10. Conclusion and Lessons Learned", level=1)
para("Benthic Intel shows how React, Context, custom hooks, browser storage and public APIs can combine in a free, offline-capable application. The main lessons were the value of small pure functions that can be tested, the importance of clear loading and error states, and the need to keep Git history from the first day.")

doc.add_heading("References (IEEE style)", level=1)
refs = [
 "[1] React Team, \"React documentation,\" react.dev. [Online]. Available: https://react.dev",
 "[2] Vite Team, \"Vite guide,\" vitejs.dev. [Online]. Available: https://vitejs.dev",
 "[3] Bootstrap Team, \"Bootstrap 5 documentation,\" getbootstrap.com. [Online]. Available: https://getbootstrap.com",
 "[4] React Router Team, \"React Router documentation,\" reactrouter.com. [Online]. Available: https://reactrouter.com",
 "[5] Open-Meteo, \"Marine Weather API documentation.\" [Online]. Available: https://open-meteo.com/en/docs/marine-weather-api",
 "[6] OBIS, \"Ocean Biodiversity Information System API.\" [Online]. Available: https://api.obis.org",
 "[7] Seabed 2030 Project, \"Seabed 2030.\" [Online]. Available: https://seabed2030.org",
 "[8] IUCN, \"Protected Planet.\" [Online]. Available: https://www.iucn.org",
 "[9] MDN Web Docs, \"IndexedDB API,\" developer.mozilla.org. [Online]. Available: https://developer.mozilla.org/docs/Web/API/IndexedDB_API",
 "[10] MDN Web Docs, \"Service Worker API,\" developer.mozilla.org. [Online]. Available: https://developer.mozilla.org/docs/Web/API/Service_Worker_API",
 "[11] Bootstrap Icons, \"Bootstrap Icons (MIT licence).\" [Online]. Available: https://icons.getbootstrap.com",
 "[12] d3 Project, \"d3-geo.\" [Online]. Available: https://d3js.org/d3-geo",
]
for r in refs:
    p = doc.add_paragraph(r); p.paragraph_format.space_after = Pt(3)
    for run in p.runs: run.font.size = Pt(9)

# ---------- Appendix ----------
doc.add_heading("Appendix A: Evidence Checklist", level=1)
bullets([
    "Screenshots of every page at desktop and mobile widths (from npm run screenshots, saved in evidence/screenshots/).",
    "Test case sheet (docs/TEST_CASES.csv, completed).",
    "Lighthouse report (HTML or PDF, before and after).",
    "Git history screenshot (git log, or the GitHub commits page).",
    "Demo video (optional, maximum 5 minutes).",
])

# footer page numbers
for s in doc.sections:
    p = s.footer.paragraphs[0]; p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run("Benthic Intel: Marine Dynamics Hub · SEE6503 Project Report · Page "); r.font.size = Pt(8)
    fld = OxmlElement("w:fldSimple"); fld.set(qn("w:instr"), "PAGE")
    rr = OxmlElement("w:r"); t = OxmlElement("w:t"); t.text = "1"; rr.append(t); fld.append(rr); p._p.append(fld)

out = "/home/claude/benthic-intel-app/docs/Benthic_Intel_SEE6503_Report.docx"
doc.save(out); print("saved", out)
