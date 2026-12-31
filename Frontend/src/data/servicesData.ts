export type ServiceGroup = 'Engineering' | 'AI'

export interface ServiceDetail {
  slug: string
  group: ServiceGroup
  title: string
  shortDesc: string
  heroHeadline: string
  longDesc: string
  startingInr: string
  startingUsd: string
  timeline: string
  accent: string
  icon:
    | 'smartphone'
    | 'globe'
    | 'building'
    | 'workflow'
    | 'database'
    | 'bot'
    | 'brain'
    | 'scan'
    | 'sparkles'
  deliverables: { title: string; detail: string }[]
  useCases: string[]
  stack: string[]
  process: { step: string; title: string; desc: string }[]
  relatedWorkIds: string[]
}

export interface CareerRole {
  id: string
  title: string
  team: 'Engineering' | 'AI Lab' | 'Design & 3D'
  location: string
  type: string
  summary: string
  skills: string[]
}

export const SERVICES_CATALOG: ServiceDetail[] = [
  // ================= ENGINEERING (5) =================
  {
    slug: 'app-development',
    group: 'Engineering',
    title: 'App Development',
    shortDesc: 'Native iOS, Android & Flutter apps',
    heroHeadline: 'Mobile apps users love opening every day.',
    longDesc:
      'From local Indian D2C & delivery apps with UPI checkout to global consumer products — we engineer smooth 60fps iOS, Android, and Flutter apps with offline support, push notifications, and rock-solid backend sync.',
    startingInr: '₹15,000+',
    startingUsd: '$180+',
    timeline: '3 – 6 weeks',
    accent: '#7B9EFF',
    icon: 'smartphone',
    deliverables: [
      {
        title: 'Cross-Platform or Native Builds',
        detail: 'Flutter, React Native, Swift, or Kotlin tailored to your budget and device needs.',
      },
      {
        title: 'UPI, Razorpay & Stripe Payments',
        detail: 'Seamless Indian UPI intents, subscriptions, wallets, and global card checkout.',
      },
      {
        title: 'Real-Time Sync & Offline Mode',
        detail: 'Live order tracking, chat sockets, and resilient caching for low-network zones.',
      },
      {
        title: 'Play Store & App Store Launch',
        detail: 'End-to-end store listing, signing, compliance QA, and crash telemetry setup.',
      },
    ],
    useCases: [
      'D2C e-commerce & hyperlocal delivery apps',
      'Service booking, clinic & salon appointment apps',
      'Field sales, fleet tracking & employee attendance apps',
      'EdTech learning & community membership mobile apps',
    ],
    stack: ['Flutter', 'React Native', 'Swift', 'Kotlin', 'Firebase', 'Razorpay / UPI'],
    process: [
      { step: '01', title: 'User Flows & Wireframes', desc: 'Map every screen, edge case, and payment journey before coding.' },
      { step: '02', title: 'Clickable UI Prototype', desc: 'Interactive mobile screens reviewed directly on your phone.' },
      { step: '03', title: 'Weekly APK / TestFlight Builds', desc: 'Install and test real progress every week with zero surprises.' },
      { step: '04', title: 'Store Publishing & Care', desc: 'Launch cleanly on Google Play & App Store with 30-day warranty.' },
    ],
    relatedWorkIds: ['medilink-rx', 'railtrack-live', 'greenwave-eco'],
  },
  {
    slug: 'web-development',
    group: 'Engineering',
    title: 'Web Development',
    shortDesc: 'Simple sites (₹3,500+), portals & web apps',
    heroHeadline: 'From ₹3,500 starter websites to full-scale web software.',
    longDesc:
      'Whether you need a crisp ₹3,500 business website live in days, an interactive 3D flagship brand site, or a complex multi-user SaaS portal with custom admin dashboards — NutzyCraft India builds fast, responsive, SEO-ready web systems.',
    startingInr: '₹3,500+',
    startingUsd: '$45+',
    timeline: '3 days – 5 weeks',
    accent: '#5EEAD4',
    icon: 'globe',
    deliverables: [
      {
        title: 'Simple Business & Portfolio Websites',
        detail: 'Clean, mobile-friendly websites starting at ₹3,500 with WhatsApp integration & SEO.',
      },
      {
        title: 'Custom Web Apps & Admin Dashboards',
        detail: 'Full-stack React / Next.js portals with authentication, roles, and live databases.',
      },
      {
        title: 'Interactive 3D & Creative Motion',
        detail: 'Three.js, WebGL, and tactile micro-interactions that make your brand unforgettable.',
      },
      {
        title: 'E-Commerce & Booking Portals',
        detail: 'Custom storefronts with inventory, GST invoices, coupons, and UPI checkout.',
      },
    ],
    useCases: [
      'Small business, clinic, restaurant & personal portfolio sites (₹3,500+)',
      'B2B SaaS dashboards & subscription customer portals',
      'Custom e-commerce stores & multi-vendor marketplaces',
      'Interactive 3D launch sites for startups & creative brands',
    ],
    stack: ['React 19', 'Next.js', 'TypeScript', 'Three.js', 'Node.js / Django', 'PostgreSQL'],
    process: [
      { step: '01', title: 'Scope & Fixed Quote', desc: 'Pick simple website or full web software with transparent INR/USD milestones.' },
      { step: '02', title: 'Custom UI Craft', desc: 'Zero clunky templates — every layout designed to fit your brand.' },
      { step: '03', title: 'Fast Full-Stack Build', desc: 'Clean typed code, mobile optimization, and live preview links.' },
      { step: '04', title: 'Domain, SSL & Go-Live', desc: 'Smooth launch with speed optimization and full code handover.' },
    ],
    relatedWorkIds: ['nutzycraft-os', 'budget-flow', 'pilot-ai'],
  },
  {
    slug: 'business-systems',
    group: 'Engineering',
    title: 'Business Systems',
    shortDesc: 'ERP, billing, finance & operations platforms',
    heroHeadline: 'One custom system to run your entire business.',
    longDesc:
      'Replace messy spreadsheets and disconnected software with a custom ERP, GST billing engine, inventory tracker, or HR/operations portal built around how your Indian or global business actually operates.',
    startingInr: '₹20,000+',
    startingUsd: '$250+',
    timeline: '3 – 8 weeks',
    accent: '#FF786F',
    icon: 'building',
    deliverables: [
      {
        title: 'Custom ERP & Inventory Control',
        detail: 'Multi-branch stock tracking, purchase orders, supplier ledgers, and low-stock alerts.',
      },
      {
        title: 'GST Billing, Finance & Accounting',
        detail: 'Automated GST invoice PDFs, payment reconciliation, runway & profit dashboards.',
      },
      {
        title: 'CRM & Sales Operations',
        detail: 'Lead pipelines, quotation builders, follow-up reminders, and role-based team views.',
      },
      {
        title: 'AI-Native Query Layer',
        detail: 'Ask your ERP plain questions in English or regional languages and get instant charts.',
      },
    ],
    useCases: [
      'Retail & wholesale multi-store billing + stock ERPs',
      'Pharmacy, clinic & hospital management systems',
      'Logistics, dispatch, fleet & warehouse portals',
      'SME finance, payroll, attendance & project trackers',
    ],
    stack: ['Django / Node.js', 'React', 'PostgreSQL', 'Redis', 'PDF / GST Engine', 'AWS'],
    process: [
      { step: '01', title: 'Operations Audit', desc: 'Study your existing Excel sheets, invoices, and staff workflows.' },
      { step: '02', title: 'Database & Role Blueprint', desc: 'Design secure permissions for owners, managers, and staff.' },
      { step: '03', title: 'Modular Rollout', desc: 'Ship billing, inventory, and reports in fast usable sprints.' },
      { step: '04', title: 'Team Training & SLA', desc: 'Onboard your staff smoothly with ongoing backup & server care.' },
    ],
    relatedWorkIds: ['budget-flow', 'medilink-rx', 'railtrack-live'],
  },
  {
    slug: 'integration-automation',
    group: 'Engineering',
    title: 'Integration & Automation',
    shortDesc: 'Connect your systems, automate busywork',
    heroHeadline: 'Connect every tool and eliminate repetitive manual work.',
    longDesc:
      'We connect WhatsApp Business APIs, payment gateways, CRMs, Tally/accounting sheets, Shopify, and custom APIs into automated workflows — saving your team hours every single day.',
    startingInr: '₹8,000+',
    startingUsd: '$100+',
    timeline: '1 – 3 weeks',
    accent: '#B890FF',
    icon: 'workflow',
    deliverables: [
      {
        title: 'WhatsApp Business & CRM Automation',
        detail: 'Auto-send order updates, invoices, lead replies, and booking confirmations.',
      },
      {
        title: 'Payment, Shipping & Accounting Sync',
        detail: 'Connect Razorpay/UPI, Shiprocket, Zoho, Tally, or Google Sheets in real time.',
      },
      {
        title: 'Custom REST & Webhook Bridges',
        detail: 'Reliable middleware linking legacy databases with modern cloud apps.',
      },
      {
        title: 'Scheduled Jobs & Error Alerting',
        detail: 'Auto-retrying background queues with instant Slack/WhatsApp failure alerts.',
      },
    ],
    useCases: [
      'Automatic WhatsApp invoice & delivery status notifications',
      'Lead capture from Instagram/website directly into CRM & Sheets',
      'Automated daily sales & stock digest reports for founders',
      'Cross-platform inventory sync across website, store & marketplaces',
    ],
    stack: ['Node.js', 'Python', 'WhatsApp API', 'n8n / Queues', 'Webhooks', 'Razorpay'],
    process: [
      { step: '01', title: 'Bottleneck Mapping', desc: 'Identify every copy-paste or manual trigger slowing your team.' },
      { step: '02', title: 'API & Webhook Architecture', desc: 'Design idempotent, retry-safe connectors with audit logs.' },
      { step: '03', title: 'Sandbox Testing', desc: 'Verify edge cases, rate limits, and rollback safety.' },
      { step: '04', title: 'Live Monitoring', desc: 'Deploy automated pipelines with instant health alerts.' },
    ],
    relatedWorkIds: ['budget-flow', 'medilink-rx'],
  },
  {
    slug: 'data-engineering',
    group: 'Engineering',
    title: 'Data Engineering',
    shortDesc: 'Pipelines, live sync & analytics dashboards',
    heroHeadline: 'Turn scattered business data into live, reliable intelligence.',
    longDesc:
      'We design clean ETL/ELT pipelines, real-time telemetry ingestion, structured data warehouses, and executive analytics dashboards so you always make decisions on live truth — never stale exports.',
    startingInr: '₹15,000+',
    startingUsd: '$190+',
    timeline: '2 – 5 weeks',
    accent: '#7B9EFF',
    icon: 'database',
    deliverables: [
      {
        title: 'Automated ETL & Data Sync Pipelines',
        detail: 'Cleanly ingest sales, app events, SQL databases, and third-party APIs.',
      },
      {
        title: 'Real-Time Analytics Dashboards',
        detail: 'Fast executive KPI cockpits with drill-downs, cohorts, and exportable reports.',
      },
      {
        title: 'Database Tuning & Cloud Warehousing',
        detail: 'Optimize slow PostgreSQL/MySQL queries or set up BigQuery/ClickHouse analytics.',
      },
      {
        title: 'Data Quality & Anomaly Monitoring',
        detail: 'Automated schema validation and instant alerts when key metrics spike or drop.',
      },
    ],
    useCases: [
      'Unified multi-branch revenue & margin dashboards',
      'Live fleet, transit, or IoT sensor telemetry streams',
      'Marketing attribution & customer retention analytics',
      'Cleaning & preparing raw company datasets for ML / AI',
    ],
    stack: ['Python', 'PostgreSQL', 'BigQuery', 'FastAPI', 'Apache Airflow', 'React Charts'],
    process: [
      { step: '01', title: 'Source Audit', desc: 'Catalog all databases, spreadsheets, and APIs across the company.' },
      { step: '02', title: 'Unified Schema Design', desc: 'Model clean, fast tables built for real-time querying.' },
      { step: '03', title: 'Pipeline & Dashboard Build', desc: 'Automate ingestion and connect crisp live charts.' },
      { step: '04', title: 'Performance Hardening', desc: 'Add indexing, caching, and automated daily quality checks.' },
    ],
    relatedWorkIds: ['autopulse-ml', 'budget-flow', 'railtrack-live'],
  },

  // ================= AI (4) =================
  {
    slug: 'ai-agents',
    group: 'AI',
    title: 'AI Agents & Assistants',
    shortDesc: 'Chat, WhatsApp, voice & knowledge assistants',
    heroHeadline: 'AI assistants that answer customers and execute tasks 24/7.',
    longDesc:
      'Deploy intelligent chat, WhatsApp, and voice AI agents grounded strictly in your company docs, catalogs, and databases — qualifying leads, answering support tickets, booking appointments, and querying internal data.',
    startingInr: '₹12,000+',
    startingUsd: '$150+',
    timeline: '2 – 4 weeks',
    accent: '#B890FF',
    icon: 'bot',
    deliverables: [
      {
        title: 'WhatsApp & Website Support Agents',
        detail: 'Instant multilingual replies (English, Hindi, Tamil & more) with human handoff.',
      },
      {
        title: 'Private Company Knowledge RAG',
        detail: 'Search PDFs, SOPs, product manuals, and databases with exact citations.',
      },
      {
        title: 'Tool-Calling Action Agents',
        detail: 'Agents that actually check order status, book calendar slots, or update your CRM.',
      },
      {
        title: 'Voice AI & Call Assistants',
        detail: 'Low-latency conversational voice bots for bookings and inbound support.',
      },
    ],
    useCases: [
      '24/7 WhatsApp sales & order-tracking assistant for Indian brands',
      'Internal company Q&A bot over policies, HR & technical docs',
      'AI student tutor summarizing lectures & generating quizzes',
      'Automated clinic/real-estate lead qualification & booking bot',
    ],
    stack: ['Python', 'Gemini / OpenAI', 'LangGraph', 'Vector DB', 'WhatsApp API', 'FastAPI'],
    process: [
      { step: '01', title: 'Knowledge & Guardrails', desc: 'Structure your data and define strict tone & accuracy rules.' },
      { step: '02', title: 'RAG + Tool Wiring', desc: 'Connect vector search and live API actions safely.' },
      { step: '03', title: 'Evaluation Testing', desc: 'Stress-test hallucinations, edge cases, and latency.' },
      { step: '04', title: 'Deploy & Monitor', desc: 'Launch on Web/WhatsApp with live transcript analytics.' },
    ],
    relatedWorkIds: ['pilot-ai', 'nutzycraft-os'],
  },
  {
    slug: 'custom-ai-models',
    group: 'AI',
    title: 'Custom AI Models',
    shortDesc: 'Trained and fine-tuned on your data',
    heroHeadline: 'Predictive ML & fine-tuned models built around your domain.',
    longDesc:
      'Go beyond generic prompts. We train, fine-tune, and deploy custom machine-learning models for dynamic pricing, demand forecasting, churn prediction, recommendations, and domain-specific classification.',
    startingInr: '₹18,000+',
    startingUsd: '$220+',
    timeline: '2.5 – 6 weeks',
    accent: '#7B9EFF',
    icon: 'brain',
    deliverables: [
      {
        title: 'Predictive Pricing & Demand Forecasting',
        detail: 'XGBoost, LightGBM & neural models forecasting sales, prices, and inventory needs.',
      },
      {
        title: 'Domain LLM Fine-Tuning',
        detail: 'Smaller, faster, cheaper custom-tuned models trained on your specialized dataset.',
      },
      {
        title: 'Low-Latency Inference APIs',
        detail: 'Sub-400ms REST endpoints with automated scaling and confidence scoring.',
      },
      {
        title: 'Drift Monitoring & Retraining',
        detail: 'Automated accuracy dashboards so your model stays sharp as markets shift.',
      },
    ],
    useCases: [
      'Real-time vehicle, real-estate, or commodity price valuation engines',
      'Retail inventory demand & seasonal restock forecasting',
      'Customer churn risk scoring & personalized product ranking',
      'Fraud & financial transaction anomaly detection',
    ],
    stack: ['Python', 'PyTorch', 'XGBoost', 'Scikit-Learn', 'FastAPI', 'Docker'],
    process: [
      { step: '01', title: 'Dataset Audit & Prep', desc: 'Clean, balance, and engineer high-signal features from your data.' },
      { step: '02', title: 'Model Benchmarking', desc: 'Train and cross-validate multiple architectures transparently.' },
      { step: '03', title: 'API Packaging', desc: 'Wrap the best model in a fast, secure cloud inference endpoint.' },
      { step: '04', title: 'Live Evaluation', desc: 'Track live prediction precision and schedule refreshes.' },
    ],
    relatedWorkIds: ['autopulse-ml', 'pilot-ai'],
  },
  {
    slug: 'document-ai-vision',
    group: 'AI',
    title: 'Document AI & Vision',
    shortDesc: 'Read IDs, GST bills, forms & documents',
    heroHeadline: 'Extract structured data from bills, IDs, PDFs & photos automatically.',
    longDesc:
      'Stop typing invoices, prescriptions, Aadhaar/PAN KYC forms, and shipping manifests by hand. Our Document AI & Computer Vision pipelines accurately parse scans, photos, and PDFs straight into your ERP or database.',
    startingInr: '₹15,000+',
    startingUsd: '$185+',
    timeline: '2 – 4 weeks',
    accent: '#5EEAD4',
    icon: 'scan',
    deliverables: [
      {
        title: 'GST Invoice & Receipt Extraction',
        detail: 'Parse line items, GSTIN, totals, and tax splits directly into JSON/Excel/ERP.',
      },
      {
        title: 'KYC ID & Form Verification',
        detail: 'Automated field extraction and validation for onboarding forms & identity docs.',
      },
      {
        title: 'Handwritten & Prescription OCR',
        detail: 'Multimodal vision pipelines capable of reading tricky scans and mobile photos.',
      },
      {
        title: 'Human-in-the-Loop Review UI',
        detail: 'Confidence-flagged verification screen so staff only review low-confidence fields.',
      },
    ],
    useCases: [
      'Automated GST purchase bill entry into accounting software',
      'Digital pharmacy prescription parsing & order triage',
      'Instant tenant, borrower, or student KYC onboarding',
      'Visual quality inspection & warehouse parcel barcode/label reading',
    ],
    stack: ['Python', 'Vision LLMs', 'OpenCV', 'FastAPI', 'React Review UI', 'PostgreSQL'],
    process: [
      { step: '01', title: 'Sample Document Study', desc: 'Test against your real messy photos, scans, and PDFs.' },
      { step: '02', title: 'Extraction Schema', desc: 'Lock exact JSON fields, validation rules, and confidence thresholds.' },
      { step: '03', title: 'Pipeline & Review Queue', desc: 'Build batch processing plus fast manual approval UI.' },
      { step: '04', title: 'ERP Sync', desc: 'Push verified records straight into your live software.' },
    ],
    relatedWorkIds: ['medilink-rx', 'budget-flow'],
  },
  {
    slug: 'ai-in-your-product',
    group: 'AI',
    title: 'AI in Your Product',
    shortDesc: 'Add smart AI features to apps you already have',
    heroHeadline: 'Upgrade your existing software with practical, high-ROI AI.',
    longDesc:
      'Already have a live website, SaaS, ERP, or mobile app? You do not need a rewrite. Our engineers embed smart AI search, inline copilots, auto-summarizers, smart forms, and recommendation engines directly into your current codebase.',
    startingInr: '₹10,000+',
    startingUsd: '$125+',
    timeline: '1 – 3 weeks',
    accent: '#FF786F',
    icon: 'sparkles',
    deliverables: [
      {
        title: 'Inline Product Copilots',
        detail: 'Context-aware AI sidebar inside your dashboard that reads the current screen.',
      },
      {
        title: 'Semantic & Natural-Language Search',
        detail: 'Let users search products, tickets, or reports in plain everyday language.',
      },
      {
        title: 'Smart Auto-Drafting & Summaries',
        detail: 'One-click report summaries, email/reply drafts, and form auto-fill.',
      },
      {
        title: 'Cost & Latency Optimization',
        detail: 'Prompt caching, streaming UX, and smart model routing to keep API bills tiny.',
      },
    ],
    useCases: [
      'Adding an "Ask AI" analytics assistant inside an existing ERP',
      'Smart product finder & conversational search for e-commerce',
      'One-click lecture, meeting, or ticket summaries inside EdTech/CRM apps',
      'AI-assisted content & quotation generation for service platforms',
    ],
    stack: ['TypeScript', 'AI SDK', 'Gemini / OpenAI', 'Python / Node', 'Streaming UI'],
    process: [
      { step: '01', title: 'Codebase & UX Audit', desc: 'Find the highest-value places where AI genuinely delights your users.' },
      { step: '02', title: 'Rapid Feature Prototype', desc: 'Ship a working streaming AI feature in staging within days.' },
      { step: '03', title: 'Guardrails & Cost Caps', desc: 'Add rate limits, caching, and safe fallback responses.' },
      { step: '04', title: 'Clean PR & Handover', desc: 'Merge cleanly into your existing repository with full docs.' },
    ],
    relatedWorkIds: ['pilot-ai', 'budget-flow', 'nutzycraft-os'],
  },
]

export const CAREER_ROLES: CareerRole[] = [
  {
    id: 'fullstack-in',
    title: 'Full-Stack Software Engineer',
    team: 'Engineering',
    location: 'Bhopal, India / Remote',
    type: 'Full-Time / Project Pod',
    summary:
      'Build fast React, Next.js, Node.js/Django web software, ERPs, and client dashboards with high code craft.',
    skills: ['React', 'TypeScript', 'Node.js / Python', 'PostgreSQL'],
  },
  {
    id: 'mobile-in',
    title: 'Flutter / Mobile App Engineer',
    team: 'Engineering',
    location: 'Remote Pan-India',
    type: 'Full-Time / Project Pod',
    summary:
      'Ship smooth 60fps Android & iOS apps with UPI/Razorpay checkout, real-time sockets, and crisp transitions.',
    skills: ['Flutter', 'Dart', 'Firebase', 'REST / WebSockets'],
  },
  {
    id: 'ai-engineer-in',
    title: 'Applied AI & ML Engineer',
    team: 'AI Lab',
    location: 'Bhopal, India / Remote',
    type: 'Full-Time / Project Pod',
    summary:
      'Architect RAG agents, WhatsApp AI bots, Document OCR pipelines, and fast predictive ML inference APIs.',
    skills: ['Python', 'LLMs / RAG', 'FastAPI', 'XGBoost / PyTorch'],
  },
  {
    id: 'creative-ui-in',
    title: 'Creative UI/UX & 3D Web Designer',
    team: 'Design & 3D',
    location: 'Remote Pan-India',
    type: 'Full-Time / Freelance Pod',
    summary:
      'Design expressive interactive websites, Figma design systems, brand mascots, and Three.js motion prototypes.',
    skills: ['Figma', 'Motion Design', 'Three.js / CSS', 'Brand Systems'],
  },
]
