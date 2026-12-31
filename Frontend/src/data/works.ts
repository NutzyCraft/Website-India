export interface WorkSpecBlock {
  label: string
  body: string
}

export interface WorkMetricItem {
  value: string
  label: string
}

export interface StudioWork {
  id: string
  index: string
  title: string
  tagline: string
  category: string
  date: string
  image: string
  client: string
  region: string
  team: string
  startingSimilarInr: string
  brief: string
  challenge: string
  solution: string
  keyFeatures: string[]
  metrics: WorkMetricItem[]
  testimonial: {
    quote: string
    author: string
    role: string
  }
  deliverable: string
  role: string
  accent: string
  secondaryAccent: string
  crtBg: string
  heroHeadline: string
  heroVisualType:
    | 'mascot'
    | 'keyrow'
    | 'ledger'
    | 'telemetry'
    | 'pharmacy'
    | 'transit'
    | 'eco'
  specsTitle: string
  specs: WorkSpecBlock[]
  editorialTitle: string
  editorialSub: string
  editorialLayers: string[]
  stack: string[]
  sprint: string
}

export interface GlobeCardItem {
  id: string
  workIndex: number
  title: string
  subtitle: string
  tag: string
  accent: string
  bg: string
  pattern: 'mascot' | 'keys' | 'waves' | 'grid' | 'radar' | 'bars' | 'layers'
}

export interface WhyFoldingCard {
  index: string
  title: string
  subtitle: string
  body: string
  tag: string
  accent: string
  sceneType: 'wireframe' | 'fps' | 'tactile' | 'screens'
}

export interface StudioKitItem {
  id: string
  badge: string
  title: string
  tagline: string
  priceInr: string
  priceUsd: string
  accent: string
  hoverScene: 'mascot' | 'keyrow' | 'neural' | 'layers'
  stack: string[]
}

export interface PricingTier {
  id: string
  name: string
  badge: string
  description: string
  sprintInr: string
  sprintUsd: string
  retainerInr: string
  retainerUsd: string
  accent: string
  featured?: boolean
  features: string[]
  cta: string
}

export const STUDIO_WORKS: StudioWork[] = [
  {
    id: 'nutzycraft-os',
    index: '01',
    title: 'NutzyCraft India',
    tagline: 'We paint ideas. We engineer IT.',
    category: 'INDIA BRANCH HQ',
    date: '2026',
    image: '/images/work-nutzycraft-real.jpg',
    client: 'NutzyCraft India Studio Flagship',
    region: 'Bhopal, India × Colombo HQ',
    team: '1 Creative Director · 2 Full-Stack · 1 WebGL Eng',
    startingSimilarInr: 'From ₹3,500+',
    brief:
      'THE NEW INDIAN ENGINEERING BRANCH OF NUTZYCRAFT.COM — COMBINING CREATIVE DESIGN CRAFT WITH MANAGED FULL-STACK, MOBILE, AI & CLOUD DELIVERY.',
    challenge:
      'Founders across India often struggle between cheap template agencies that ship broken websites and overpriced consultancies with 3-month onboarding delays. NutzyCraft needed a bold Indian flagship that proves real engineering craft at transparent INR pricing.',
    solution:
      'We engineered a 100% procedural Three.js studio platform with real-time Web Audio synthesis, live INR/USD project estimation, bilingual English/Hindi UX, and dedicated service architecture backed by 100+ delivered projects across 10+ countries.',
    keyFeatures: [
      'Procedural 3D Three.js retro studio computer with zero external .glb overhead',
      'Live Interactive Project Estimator calculating ₹ INR / $ USD cost & delivery days',
      'Curved CRT Exhibition OS with endless horizontal strip & instant work dock',
      'Bilingual English & Hindi switcher persisted across all 19 studio routes',
      'Synthesized Web Audio mechanical clicks, sitar flourishes & Indian Easter eggs',
      'Direct WhatsApp quote handoff with pre-populated project specs',
    ],
    metrics: [
      { value: '100+', label: 'Global Projects Delivered' },
      { value: '10+', label: 'Countries Served' },
      { value: '₹3.5K+', label: 'Transparent Web Starter' },
    ],
    testimonial: {
      quote:
        'Our Bhopal branch proves that affordable Indian software engineering and world-class interactive design belong in the same room.',
      author: 'NutzyCraft Leadership',
      role: 'Colombo HQ × Bhopal Studio',
    },
    deliverable: 'ANY IT PROJECT · END-TO-END',
    role: 'DESIGN + FULL-STACK + AI PODS',
    accent: '#5EEAD4',
    secondaryAccent: '#B890FF',
    crtBg: '#07080B',
    heroHeadline: 'Meet NutzyCraft India',
    heroVisualType: 'mascot',
    specsTitle: 'Brand & studio DNA',
    specs: [
      {
        label: 'PAINTBRUSH (CRAFT)',
        body: 'Interactive 3D web experiences, tactile UI/UX design systems, and next-level digital brand identities.',
      },
      {
        label: 'WRENCH (ENGINEERING)',
        body: 'Production web apps, Flutter/iOS/Android apps, custom AI agents, predictive ML, and resilient enterprise ERPs.',
      },
      {
        label: 'OAK LEAF (GROWTH)',
        body: 'Sri Lanka roots at nutzycraft.com scaling pan-India with agency-managed milestones, GST INR & global USD billing.',
      },
    ],
    editorialTitle: 'Two nations, one craft',
    editorialSub: 'COLOMBO ROOTS × BHOPAL, INDIA ENGINEERING SCALE',
    editorialLayers: [
      'DISCOVER',
      'ARCHITECT',
      'DESIGN UI',
      'CODE 60FPS',
      'AI / ML',
      'HARDEN QA',
      'LAUNCH',
    ],
    stack: ['Web & 3D', 'Mobile Apps', 'AI Agents', 'Cloud ERP', 'UI/UX'],
    sprint: 'OPEN FOR PROJECTS',
  },
  {
    id: 'pilot-ai',
    index: '02',
    title: 'PilotAI',
    tagline: 'One row lights up.',
    category: 'AI PLATFORM',
    date: '2026',
    image: '/images/work-pilotai-real.jpg',
    client: 'EdTech Learning Startup',
    region: 'Bengaluru, India & UK',
    team: '1 AI Architect · 2 Full-Stack · 1 Product Designer',
    startingSimilarInr: 'From ₹18,000+',
    brief:
      'AN AI LEARNING ENGINE THAT TURNS THREE-HOUR TECHNICAL LECTURES INTO STRUCTURED INTERACTIVE STUDY MATRICES IN 4 SECONDS.',
    challenge:
      'Engineering and medical students wasted 5+ hours per week scrubbing through long recorded lectures trying to locate formulas, diagrams, and exam-relevant explanations without reliable citations.',
    solution:
      'Built a streaming audio-to-vector RAG pipeline in Python & FastAPI paired with a keyboard-first React cockpit that extracts timestamped equations, generates active-recall quizzes, and answers doubts with exact video-second citations.',
    keyFeatures: [
      'Streaming Whisper transcription & semantic formula chunking under 4.2s',
      'Click-to-jump timestamp citations linking every AI answer to the exact video second',
      'Auto-generated active-recall flashcards & spaced-repetition study matrices',
      'Keyboard-first dark cockpit with instant ⌘K topic jump & row spotlighting',
      'LaTeX math renderer for clean STEM equations and downloadable PDF revision packs',
      'Multi-tenant cohort analytics dashboard for coaching institutes & universities',
    ],
    metrics: [
      { value: '4.2s', label: 'Avg. Lecture Synthesis' },
      { value: '12,000+', label: 'Active Student Learners' },
      { value: '98.1%', label: 'Citation Accuracy Rate' },
    ],
    testimonial: {
      quote:
        'NutzyCraft turned our rough AI prototype into a rock-solid platform handling 12,000 students in just three weeks.',
      author: 'Arjun Menon',
      role: 'Co-Founder, EdTech Platform (Bengaluru)',
    },
    deliverable: 'FULL-STACK WEB + LLM PIPELINE',
    role: 'ARCHITECTURE, UI/UX, AI ENGINEERING',
    accent: '#FF9838',
    secondaryAccent: '#B890FF',
    crtBg: '#09090B',
    heroHeadline: 'One row lights up',
    heroVisualType: 'keyrow',
    specsTitle: 'What we shipped',
    specs: [
      {
        label: 'PIPELINE',
        body: 'Streaming transcript chunker, semantic formula extractor, and real-time vector indexing built in Python & FastAPI.',
      },
      {
        label: 'INTERFACE',
        body: 'Keyboard-first dark study cockpit with instant timestamp jump, flashcard synthesis, and 60fps canvas summaries.',
      },
      {
        label: 'OUTCOME',
        body: '4.2s average synthesis latency across 12,000+ active learners with zero manual note-taking overhead.',
      },
    ],
    editorialTitle: 'Seven layers, pulled apart',
    editorialSub: 'AUDIO → TOKENS → EMBEDDINGS → CITATIONS → QUIZZES → EXPORT → SYNC',
    editorialLayers: [
      'INGEST',
      'TRANSCRIBE',
      'CHUNK',
      'SYNTHESIZE',
      'VERIFY',
      'RENDER',
      'SYNC',
    ],
    stack: ['Python', 'React', 'LLM RAG', 'Java', 'PostgreSQL'],
    sprint: '3 WEEKS',
  },
  {
    id: 'budget-flow',
    index: '03',
    title: 'BudgetFlow',
    tagline: 'Light the long ledger.',
    category: 'FINTECH SAAS',
    date: '2026',
    image: '/images/work-budgetflow-real.svg',
    client: 'SME Treasury & Finance Platform',
    region: 'Mumbai & Delhi NCR, India',
    team: '1 FinTech Lead · 2 Django/React Eng · 1 QA Eng',
    startingSimilarInr: 'From ₹22,000+',
    brief:
      'REAL-TIME MULTI-CURRENCY WEALTH & SME TREASURY SYSTEM BUILT FOR INDIAN FOUNDERS AND GLOBAL TEAMS.',
    challenge:
      'Growing Indian agencies and D2C brands juggled 6+ spreadsheets across UPI collections, bank statements, GST invoices, and USD client wires—only discovering cashflow leaks weeks too late.',
    solution:
      'Architected a strict double-entry PostgreSQL financial engine with Django & React that auto-reconciles UPI/bank feeds, applies GST rules automatically, and flags burn-rate anomalies in under 120ms.',
    keyFeatures: [
      'Double-entry immutable PostgreSQL ledger supporting INR & multi-currency accounts',
      'Automated UPI, Razorpay & bank feed reconciliation with smart category rules',
      'One-click GST invoice tagging, HSN summaries & CA-ready Tally/CSV exports',
      'Live 12-month cash runway & burn-rate scenario simulator for founders',
      'Role-based maker-checker approval workflows with full encrypted audit logs',
      'Instant WhatsApp & Slack alerts for overdue receivables or unusual spend spikes',
    ],
    metrics: [
      { value: '₹18Cr+', label: 'Monthly Cashflow Tracked' },
      { value: '99.98%', label: 'Ledger Uptime SLA' },
      { value: '14 hrs', label: 'Saved Weekly per CFO' },
    ],
    testimonial: {
      quote:
        'Our CA team cut month-end GST closing from four days to half an afternoon. Cleanest financial UI we have ever used.',
      author: 'Priya Deshmukh',
      role: 'Operations Head, D2C Group (Mumbai)',
    },
    deliverable: 'SAAS WEB APP + LEDGER API',
    role: 'PRODUCT DESIGN, DJANGO + REACT',
    accent: '#FF786F',
    secondaryAccent: '#7B9EFF',
    crtBg: '#0B090A',
    heroHeadline: 'Light the long ledger',
    heroVisualType: 'ledger',
    specsTitle: 'System specs',
    specs: [
      {
        label: 'CORE ENGINE',
        body: 'Double-entry PostgreSQL ledger processing automated UPI, GST invoice tagging, and multi-account forecasts.',
      },
      {
        label: 'SECURITY',
        body: 'Role-based approvals, encrypted audit trails, and sub-120ms anomaly detection alerts across cash flows.',
      },
      {
        label: 'SCALE',
        body: '₹18Cr+ monthly cashflows tracked across startups with 99.98% uptime SLA.',
      },
    ],
    editorialTitle: 'Balance without clutter',
    editorialSub: 'REAL-TIME RUNWAY, BURN RATE & GST RECONCILIATION IN ONE VIEW',
    editorialLayers: [
      'ACCOUNTS',
      'UPI SYNC',
      'GST RULES',
      'FORECAST',
      'ALERTS',
      'EXPORTS',
      'AUDIT',
    ],
    stack: ['Django', 'React', 'PostgreSQL', 'TypeScript', 'REST'],
    sprint: '4 WEEKS',
  },
  {
    id: 'autopulse-ml',
    index: '04',
    title: 'AutoPulse ML',
    tagline: 'Signal over guesswork.',
    category: 'MACHINE LEARNING',
    date: '2026',
    image: '/images/work-autopulse-real.svg',
    client: 'Pre-Owned Automotive Dealer Network',
    region: 'Pune, India & Dubai, UAE',
    team: '1 ML Engineer · 1 Full-Stack Eng · 1 UI Designer',
    startingSimilarInr: 'From ₹20,000+',
    brief:
      'PREDICTIVE VEHICLE MARKET VALUATION ENGINE COMPUTING LIVE DEPRECIATION VECTORS IN UNDER 380 MILLISECONDS.',
    challenge:
      'Used-car dealerships were losing margins by pricing trade-ins on gut feeling and outdated spreadsheets, causing slow inventory turnover and inconsistent quotes across cities.',
    solution:
      'Trained a regional XGBoost valuation ensemble on 450,000+ historical listings, mileage curves, and seasonal demand signals—served via a 380ms FastAPI endpoint and an interactive dealer cockpit.',
    keyFeatures: [
      'Gradient-boosted XGBoost ensemble calibrated for regional Indian & GCC car markets',
      'Sub-380ms serverless API returning fair buy price, retail target & confidence band',
      'Interactive 36-month depreciation curve chart comparing rival trims',
      'VIN / registration lookup pre-filling vehicle specs and service age automatically',
      'One-click branded PDF appraisal reports for walk-in customer negotiations',
      'Automated weekly model drift monitoring & retraining pipeline',
    ],
    metrics: [
      { value: '95.4%', label: 'R² Pricing Accuracy' },
      { value: '380ms', label: 'Live Valuation Latency' },
      { value: '4,800+', label: 'Daily Dealer Appraisals' },
    ],
    testimonial: {
      quote:
        'Our trade-in desk quotes cars in 10 seconds now with data-backed confidence bands. Inventory turnover improved in the very first month.',
      author: 'Vikram Kulkarni',
      role: 'Director, Multi-City Auto Group (Pune)',
    },
    deliverable: 'ML MODEL + TELEMETRY PORTAL',
    role: 'DATA SCIENCE, XGBOOST, CLOUD UI',
    accent: '#7B9EFF',
    secondaryAccent: '#FF786F',
    crtBg: '#080A0F',
    heroHeadline: 'Signal over guesswork',
    heroVisualType: 'telemetry',
    specsTitle: 'Model architecture',
    specs: [
      {
        label: 'MODEL',
        body: 'Gradient-boosted XGBoost ensemble trained on regional pricing curves, mileage decay, and seasonal liquidity.',
      },
      {
        label: 'INFERENCE',
        body: 'Serverless scoring endpoint delivering 95.4% R² valuation precision in 380ms on every dealer query.',
      },
      {
        label: 'DASHBOARD',
        body: 'Interactive depreciation curves, confidence bands, and instant PDF appraisal sheets.',
      },
    ],
    editorialTitle: 'Precision at speed',
    editorialSub: '4,800+ DAILY LIVE MARKET APPRAISALS WITH ZERO MANUAL LOOKUPS',
    editorialLayers: [
      'SCRAPE',
      'CLEAN',
      'FEATURES',
      'XGBOOST',
      'CALIBRATE',
      'SERVE',
      'MONITOR',
    ],
    stack: ['Python', 'XGBoost', 'Firebase', 'Next.js', 'FastAPI'],
    sprint: '2.5 WEEKS',
  },
  {
    id: 'medilink-rx',
    index: '05',
    title: 'MediLink RX',
    tagline: 'Pay attention to the urgent.',
    category: 'HEALTHTECH',
    date: '2025',
    image: '/images/work-medilink-real.jpg',
    client: 'Regional Pharmacy & Diagnostics Chain',
    region: 'Hyderabad, India & Colombo',
    team: '1 Systems Architect · 2 Java/React Eng · 1 UX Lead',
    startingSimilarInr: 'From ₹18,000+',
    brief:
      'END-TO-END DIGITAL PHARMACY ORDERING, PRESCRIPTION VALIDATION & REAL-TIME INVENTORY ROUTING NETWORK.',
    challenge:
      'Patients waited 3–4 hours for urgent medicine deliveries because handwritten prescriptions were checked manually over phone calls and orders frequently hit out-of-stock branch stores.',
    solution:
      'Delivered an OCR-assisted prescription triage portal and smart nearest-branch stock router that verifies prescriptions in minutes, tracks batch expiries live, and dispatches riders automatically.',
    keyFeatures: [
      'Mobile prescription photo upload with OCR medicine parsing & dosage verification',
      'Dedicated licensed pharmacist review queue with one-tap generic substitute alerts',
      'Real-time multi-branch inventory sync with automated FEFO batch-expiry alerts',
      'Smart nearest-store order routing cutting delivery distance by 42%',
      'Live patient SMS & WhatsApp tracking from verification to doorstep drop',
      'Refill reminder engine for recurring chronic-care prescriptions',
    ],
    metrics: [
      { value: '<28m', label: 'Avg. Delivery Time' },
      { value: '8.5×', label: 'Faster Rx Verification' },
      { value: '99.4%', label: 'Order Fill Accuracy' },
    ],
    testimonial: {
      quote:
        'Going from 4-hour manual callbacks to under 28-minute verified deliveries completely transformed patient trust across our outlets.',
      author: 'Dr. Kavitha Rao',
      role: 'Operations Lead, Pharmacy Network',
    },
    deliverable: 'WEB PORTAL + ORDER ENGINE',
    role: 'SYSTEM DESIGN, JAVA + MYSQL',
    accent: '#5EEAD4',
    secondaryAccent: '#7B9EFF',
    crtBg: '#070C0B',
    heroHeadline: 'Pay attention to the urgent',
    heroVisualType: 'pharmacy',
    specsTitle: 'Clinical workflow',
    specs: [
      {
        label: 'TRIAGE',
        body: 'Automated prescription upload verification, pharmacist sign-off queue, and instant substitution alerts.',
      },
      {
        label: 'INVENTORY',
        body: 'Live batch expiry tracking and smart nearest-branch fulfillment across regional pharmacies.',
      },
      {
        label: 'DELIVERY',
        body: 'Cut average prescription fulfillment time from 4 hours to under 28 minutes.',
      },
    ],
    editorialTitle: 'Zero friction care',
    editorialSub: 'DESIGNED FOR HIGH-TRUST CLINICAL ACCURACY UNDER LOAD',
    editorialLayers: [
      'UPLOAD',
      'OCR PARSE',
      'VERIFY RX',
      'STOCK CHECK',
      'PACK',
      'DISPATCH',
      'CONFIRM',
    ],
    stack: ['Java', 'MySQL', 'React', 'REST API', 'Cloud'],
    sprint: '4 WEEKS',
  },
  {
    id: 'railtrack-live',
    index: '06',
    title: 'RailTrack Live',
    tagline: 'Every line in motion.',
    category: 'TRANSIT SYSTEM',
    date: '2025',
    image: '/images/work-railtrack-real.svg',
    client: 'Commuter Mobility & Ticketing Initiative',
    region: 'South Asia Transit Corridors',
    team: '1 Backend Lead · 2 Full-Stack · 1 Mobile UI Eng',
    startingSimilarInr: 'From ₹25,000+',
    brief:
      'LIVE RAILWAY TRACKING, SMART SEAT RESERVATIONS & REAL-TIME ROUTE DISPATCH TELEMETRY BUILT FOR HIGH-VOLUME COMMUTERS.',
    challenge:
      'Daily commuters faced opaque train delays, double-booked rush-hour seats, and heavy web portals that completely timed out on patchy 3G cellular coverage along rail corridors.',
    solution:
      'Engineered an ultra-lightweight WebSocket GPS telemetry engine paired with atomic concurrency-safe seat locking, interactive coach maps, and offline-verifiable QR boarding passes.',
    keyFeatures: [
      'Real-time WebSocket GPS corridor tracker with automatic cascading delay ETAs',
      'Concurrency-safe atomic seat locking preventing double-bookings at peak load',
      'Interactive coach & berth visual selector optimized for one-handed mobile use',
      'Instant cryptographic QR boarding passes scannable even offline',
      'Ultra-light payload (<110KB initial load) engineered specifically for 3G networks',
      'Station dispatch operations console for live platform change broadcasts',
    ],
    metrics: [
      { value: '<110KB', label: '3G-Ready App Payload' },
      { value: '0', label: 'Double-Booking Conflicts' },
      { value: 'Real-Time', label: 'GPS Delay Propagation' },
    ],
    testimonial: {
      quote:
        'Even on weak rural signals, commuters check live coach positions and grab QR tickets in seconds without a single hiccup.',
      author: 'Suresh Jayasinghe',
      role: 'Product Manager, Transit Mobility',
    },
    deliverable: 'BOOKING PLATFORM + GPS TRACKER',
    role: 'FULL-STACK ENGINEERING & UI',
    accent: '#B890FF',
    secondaryAccent: '#7B9EFF',
    crtBg: '#0A0810',
    heroHeadline: 'Every line in motion',
    heroVisualType: 'transit',
    specsTitle: 'Transit specs',
    specs: [
      {
        label: 'TELEMETRY',
        body: 'Live station-to-station GPS arrival estimation with automatic delay propagation across connecting lines.',
      },
      {
        label: 'BOOKING',
        body: 'Concurrency-safe seat locking, instant QR pass generation, and mobile-first low-bandwidth checkout.',
      },
      {
        label: 'RELIABILITY',
        body: 'Engineered to stay snappy on 3G commuter connections across regional corridors.',
      },
    ],
    editorialTitle: 'Synchronized rails',
    editorialSub: 'REAL-TIME TIMETABLES, SEAT MAPS & DISPATCH CONTROL',
    editorialLayers: [
      'GPS FEED',
      'ETA ENGINE',
      'SEAT LOCK',
      'QR TICKET',
      'ALERTS',
      'ANALYTICS',
      'OPS',
    ],
    stack: ['Java', 'MySQL', 'WebSockets', 'TypeScript', 'Maps'],
    sprint: '5 WEEKS',
  },
  {
    id: 'greenwave-eco',
    index: '07',
    title: 'Greenwave',
    tagline: 'Organize the wild.',
    category: 'COMMUNITY APP',
    date: '2025',
    image: '/images/work-greenwave-real.svg',
    client: 'Coastal Conservation & Eco-Trails Collective',
    region: 'Goa, India & South Coast, Sri Lanka',
    team: '1 Product Designer · 2 React/Node Eng',
    startingSimilarInr: 'From ₹12,000+',
    brief:
      'INTERACTIVE ECO-ACTION & CONSERVATION COMMUNITY PLATFORM CONNECTING VOLUNTEERS, CLEANUP DRIVES & WILDLIFE TRAILS.',
    challenge:
      'Grassroots beach cleanups and forest trail drives relied on chaotic group chats with no unified event RSVPs, no offline trail safety maps, and no way to prove verified environmental impact to sponsors.',
    solution:
      'Created a fast 99-Lighthouse GeoJSON web platform with offline-cached trail cards, QR volunteer check-ins, photo field logs, and live verified waste-collection impact dashboards.',
    keyFeatures: [
      'Geo-clustered interactive map of upcoming coastal cleanups & eco-trails',
      'One-tap event RSVP, carpool coordination & QR volunteer attendance check-in',
      'Offline-ready trail guides & emergency waypoints cached via Service Worker',
      'Verified waste-collected & saplings-planted impact badges for volunteers',
      'Organizer dashboard generating transparent sponsor impact PDFs automatically',
      '99/100 Google Lighthouse performance & accessibility score across mobile devices',
    ],
    metrics: [
      { value: '99/100', label: 'Lighthouse Speed Score' },
      { value: '6,400+', label: 'Volunteers Mobilized' },
      { value: 'Offline', label: 'Field Trail Sync Ready' },
    ],
    testimonial: {
      quote:
        'Our weekend volunteer turnout doubled within two months, and sponsors love seeing live verified cleanup metrics.',
      author: 'Meera Nair',
      role: 'Founder, Coastal Eco Collective (Goa)',
    },
    deliverable: 'COMMUNITY WEB + EVENT ENGINE',
    role: 'BRAND, DESIGN SYSTEM, WEB DEV',
    accent: '#6EE7B7',
    secondaryAccent: '#FF786F',
    crtBg: '#070C09',
    heroHeadline: 'Organize the wild',
    heroVisualType: 'eco',
    specsTitle: 'Platform build',
    specs: [
      {
        label: 'DISCOVERY',
        body: 'Geo-clustered outdoor cleanup maps, volunteer check-ins, and verified conservation impact badges.',
      },
      {
        label: 'COMMUNITY',
        body: 'Event organizer toolkits, photo field logs, and collaborative eco-tourism route guides.',
      },
      {
        label: 'PERFORMANCE',
        body: '99 Lighthouse score with lightweight offline-ready trail cards.',
      },
    ],
    editorialTitle: 'Built for the outdoors',
    editorialSub: 'FAST, ACCESSIBLE FIELD TOOLS FOR NATURE COMMUNITIES',
    editorialLayers: [
      'MAPS',
      'EVENTS',
      'RSVP',
      'FIELD LOG',
      'BADGES',
      'IMPACT',
      'SHARE',
    ],
    stack: ['React', 'Node.js', 'Tailwind', 'GeoJSON', 'PostgreSQL'],
    sprint: '3 WEEKS',
  },
]

export const GLOBE_CARDS: GlobeCardItem[] = Array.from({ length: 22 }, (_, i) => {
  const isBrandCard = i % 3 === 0
  const work = isBrandCard
    ? STUDIO_WORKS[0]
    : STUDIO_WORKS[1 + (i % (STUDIO_WORKS.length - 1))]
  const patterns: GlobeCardItem['pattern'][] = [
    'mascot',
    'keys',
    'bars',
    'radar',
    'grid',
    'waves',
    'layers',
  ]
  return {
    id: `globe-${i}`,
    workIndex: isBrandCard ? 0 : 1 + (i % (STUDIO_WORKS.length - 1)),
    title: work.tagline,
    subtitle: work.title,
    tag: `${work.index} · ${work.category}`,
    accent: work.accent,
    bg: i % 4 === 0 ? '#F3F1EC' : '#0B0B0E',
    pattern: isBrandCard ? 'mascot' : patterns[1 + (i % (patterns.length - 1))],
  }
})

export const WHY_FOLDING_CARDS: WhyFoldingCard[] = [
  {
    index: '01',
    title: 'Crafted in Real Code',
    subtitle: 'ZERO BLOATED TEMPLATES — EVERY PIXEL ENGINEERED FROM SCRATCH.',
    body: 'Whether you need an interactive 3D flagship website, a high-frequency FinTech dashboard, or a custom enterprise ERP, our India engineering pods write clean, typed, maintainable architecture built to scale for years.',
    tag: 'ARCHITECTURE',
    accent: '#7B9EFF',
    sceneType: 'wireframe',
  },
  {
    index: '02',
    title: 'Zero Ghosting, 60fps Execution',
    subtitle: 'AGENCY-MANAGED MILESTONES INSTEAD OF FREELANCE GAMBLES.',
    body: 'Born from nutzycraft.com’s proven managed model: you contract directly with NutzyCraft India. A dedicated technical lead oversees weekly live demos, automated QA, security audits, and rock-solid performance.',
    tag: 'RELIABILITY',
    accent: '#B890FF',
    sceneType: 'fps',
  },
  {
    index: '03',
    title: 'Paintbrush Meets Wrench',
    subtitle: 'OUR NUTZY MASCOT HOLDS BOTH FOR A REASON — CREATIVE DESIGN + DEEP IT.',
    body: 'Most IT shops ship lifeless UIs; most design agencies cannot engineer complex backends or AI pipelines. NutzyCraft India fuses playful, unforgettable creative motion with hardened full-stack, mobile, and ML engineering.',
    tag: 'NUTZYCRAFT DNA',
    accent: '#FF786F',
    sceneType: 'tactile',
  },
  {
    index: '04',
    title: 'Built for Every Screen & Stack',
    subtitle: 'WEB, IOS, ANDROID, AI AGENTS, CLOUD & CUSTOM SYSTEMS UNDER ONE ROOF.',
    body: 'From a startup MVP launching in 3 weeks to pan-India enterprise transformations billed seamlessly in ₹ INR (GST) or global $ USD — one unified pod takes your IT project from napkin sketch to production.',
    tag: 'FULL-SPECTRUM IT',
    accent: '#5EEAD4',
    sceneType: 'screens',
  },
]

export const STUDIO_KITS: StudioKitItem[] = [
  {
    id: 'brand-mascot-kit',
    badge: 'STARTER WEB + BRAND',
    title: 'Simple Websites & Brand UI',
    tagline: 'Clean business websites, portfolios, landing pages, 3D mascot branding & mobile-ready UIs.',
    priceInr: 'From ₹3,500',
    priceUsd: 'From $45',
    accent: '#5EEAD4',
    hoverScene: 'mascot',
    stack: ['HTML / React', 'Responsive UI', 'WhatsApp', 'Fast SEO'],
  },
  {
    id: 'web-3d-kit',
    badge: 'SOFTWARE & SAAS',
    title: 'Full-Stack Web & Software',
    tagline: 'Custom web apps, e-commerce, booking portals, admin dashboards & interactive 3D websites.',
    priceInr: 'From ₹10,000',
    priceUsd: 'From $120',
    accent: '#7B9EFF',
    hoverScene: 'keyrow',
    stack: ['React / Next.js', 'Node / Django', 'PostgreSQL', 'Admin Panel'],
  },
  {
    id: 'ai-agent-kit',
    badge: 'AI + AUTOMATION',
    title: 'AI Chatbots & ML Systems',
    tagline: 'WhatsApp AI bots, custom RAG assistants, predictive ML tools & workflow automation.',
    priceInr: 'From ₹12,000',
    priceUsd: 'From $150',
    accent: '#B890FF',
    hoverScene: 'neural',
    stack: ['Python', 'Gemini / OpenAI', 'WhatsApp AI', 'FastAPI'],
  },
  {
    id: 'mobile-erp-kit',
    badge: 'APPS + ERP / CRM',
    title: 'Mobile Apps & Business Software',
    tagline: 'Android & iOS apps, billing/inventory ERPs, UPI/Razorpay payments & cloud deployment.',
    priceInr: 'From ₹15,000',
    priceUsd: 'From $180',
    accent: '#FF786F',
    hoverScene: 'layers',
    stack: ['Flutter / React Native', 'UPI / Razorpay', 'ERP / CRM', 'Cloud'],
  },
]

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'starter-web',
    name: 'Simple Website',
    badge: 'BEST FOR SMALL BUSINESS',
    description:
      'Clean, fast websites for local businesses, portfolios, startups, personal brands, or student & launch sites.',
    sprintInr: '₹3,500+',
    sprintUsd: '$45+',
    retainerInr: '₹1,500',
    retainerUsd: '$20',
    accent: '#7B9EFF',
    features: [
      'Custom Responsive Website (Mobile + Desktop)',
      'Modern UI, Animations & Fast Load Speed',
      'Contact Form, WhatsApp Button & Basic SEO',
      'Domain, SSL & Hosting Setup Support',
      '100% Code Ownership · Pay via UPI / Bank',
    ],
    cta: 'Start From ₹3,500',
  },
  {
    id: 'software-app',
    name: 'Software & App Build',
    badge: 'MOST POPULAR · SOFTWARE PROJECTS',
    description:
      'Custom full-stack web software, e-commerce platforms, booking systems, admin dashboards & mobile apps.',
    sprintInr: '₹12,000+',
    sprintUsd: '$150+',
    retainerInr: '₹6,000',
    retainerUsd: '$75',
    accent: '#B890FF',
    featured: true,
    features: [
      'Full-Stack Web Software, Database & Admin Panel',
      'Android / iOS Cross-Platform Mobile App Ready',
      'User Login, Role Access & UPI / Razorpay Payments',
      'Weekly Live Preview Builds & Full QA Testing',
      '30 Days Free Bug-Fix & Deployment Support',
    ],
    cta: 'Build Your Software',
  },
  {
    id: 'ai-enterprise',
    name: 'Custom AI & Enterprise IT',
    badge: 'ERP · AI AGENTS · SCALE',
    description:
      'End-to-end business software, custom ERP/CRM platforms, AI automation, ML models & dedicated IT teams.',
    sprintInr: '₹35,000+',
    sprintUsd: '$450+',
    retainerInr: '₹18,000',
    retainerUsd: '$220',
    accent: '#FF786F',
    features: [
      'Custom ERP, CRM, Billing or Multi-Tenant SaaS',
      'AI Agents, WhatsApp Bots & Predictive ML Pipelines',
      'Cloud Setup (AWS / GCP / VPS), Security & Backups',
      'Direct Engineering Support on WhatsApp & Calls',
      'Flexible Milestones in ₹ INR (GST) or $ USD',
    ],
    cta: 'Scope Custom Project',
  },
]
