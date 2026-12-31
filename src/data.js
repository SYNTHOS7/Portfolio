export const sections = ['Home', 'About', 'Projects', 'Skills', 'Contact']

export const about = [
  'Second-year B.Tech Software Engineering (CSE) student at NIAT / Vivekananda Global University (2025–2029, CGPA 8.23) and BS in Data Science at IIT Madras.',
  'Web Development Intern at Zenher Technologies Private Limited (Remote, Jun–Aug 2026) — shipped UI/UX improvements and production bug fixes.',
]

export const projects = [
  {
    name: 'Talk-to-Data',
    tagline: 'Natural-language to safe PostgreSQL analytics',
    text: '5-layer defense-in-depth (Zod + AST allowlist + read-only DB role), single-shot SQL repair, CSV uploads, Recharts, 28/28 adversarial attacks blocked, & a 66-question eval suite.',
    tech: ['React', 'TypeScript', 'Express', 'Postgres', 'Neon'],
    link: 'https://github.com/SYNTHOS7/Talk-to-Data',
    live: 'https://web-synthos1.vercel.app',
    status: 'Text-to-SQL',
  },
  {
    name: 'PhotoSearch',
    tagline: 'Natural-language photo search with async AI pipeline',
    text: 'Async pg-boss pipeline with EXIF/GPS stripping, Dockerized CLIP embeddings, Gemini Vision captions, hybrid RRF retrieval, Find Similar, & a 45-query benchmark (0.9556 hit@5).',
    tech: ['React', 'TypeScript', 'pgvector', 'FastAPI', 'CLIP', 'pg-boss'],
    link: 'https://github.com/SYNTHOS7/PhotoSearch',
    status: 'Vector Search',
  },
  {
    name: 'SupportDeskAi',
    tagline: 'Multi-tenant RAG support copilot',
    text: 'Enforces Postgres FORCE RLS, real SSE token streaming with citations, atomic reserve-and-reconcile token quotas, Vanilla JS widget, & a 42-question RRF CI eval gate.',
    tech: ['React', 'TypeScript', 'Express', 'Postgres RLS', 'pgvector', 'SSE'],
    link: 'https://github.com/SYNTHOS7/SupportDeskAi',
    status: 'RAG / SaaS',
  },
  {
    name: 'Airlock',
    tagline: 'Safety & verification middleware for financial AI agents',
    text: 'MCP server with deterministic policy checks, hash-bound human approvals, and timeout reconciliation using PayPal Sandbox or a mock rail.',
    tech: ['TypeScript', 'MCP', 'PayPal SDK'],
    link: 'https://github.com/SYNTHOS7/Airlock',
    status: 'Agent Safety',
  },
  {
    name: 'Reven',
    tagline: 'AI-powered revenue recovery agent',
    text: 'Detects failed Razorpay payments, diagnoses failure causes, recommends safe recovery actions, and tracks verified recoveries in real time.',
    tech: ['TypeScript', 'Razorpay', 'AI Agent'],
    link: 'https://github.com/SYNTHOS7/Reven',
    live: 'https://reven-nine.vercel.app',
    status: 'FinTech AI',
  },
  {
    name: 'AegisGraph AI',
    tagline: 'Cyber threat intelligence & cited knowledge graph',
    text: 'MLH winner / Best Open-Source AI Project (Hacktoberfest Hack Day Jaipur 2026). Extracts cyber assertions from PDF/TXT docs into cited attack-path graphs with conflicting-claim tracking and MCP support.',
    tech: ['Python', 'FastAPI', 'React', 'Knowledge Graph', 'MCP'],
    link: 'https://github.com/adityakumhar123-collab/Know-edge-graph',
    status: 'MLH Winner',
  },
  {
    name: 'SafeBand',
    tagline: 'Edge-TinyML anomaly detection & emergency dispatch',
    text: 'Makers Conclave Finalist. Hybrid IoT wristband on ESP32-S3 running TensorFlow Lite Micro inference paired with a React Native (Expo) coordinator app for privacy-first emergency alerts.',
    tech: ['C', 'ESP32-S3', 'TFLite Micro', 'React Native', 'Expo'],
    link: 'https://github.com/adityakumhar123-collab/conclave',
    status: 'Finalist',
  },
  {
    name: 'Raksha Band',
    tagline: 'Offline-first disaster health & safety wearable',
    text: 'Smart India Hackathon 2026 (SIH26181 · Qualcomm Inc. · Team AlphaZz). Low-connectivity wearable and mobile companion for heatwave and emergency health monitoring.',
    tech: ['C', 'ESP32', 'Mobile App', 'TinyML', 'IoT'],
    link: 'https://github.com/adityakumhar123-collab/SIH',
    status: 'SIH 2026',
  },
  {
    name: 'AURA',
    tagline: 'Python AI assistant & automation system',
    text: 'Autonomous Python workflow and intelligent assistant project.',
    tech: ['Python', 'AI'],
    link: 'https://github.com/SYNTHOS7/AURA',
    status: 'Python AI',
  },
  {
    name: 'ZENHER',
    tagline: 'Production web platform',
    text: 'TypeScript web application built during internship at Zenher Technologies.',
    tech: ['TypeScript', 'React'],
    link: 'https://github.com/SYNTHOS7/ZENHER',
    status: 'Full-Stack',
  },
  {
    name: 'Nosleep',
    tagline: 'System keep-awake utility',
    text: 'Lightweight Python utility for uninterrupted long-running workflows.',
    tech: ['Python'],
    link: 'https://github.com/SYNTHOS7/Nosleep',
    status: 'Utility',
  },
]

export const skills = [
  'React',
  'TypeScript',
  'Node.js',
  'Express',
  'PostgreSQL',
  'pgvector',
  'Row-Level Security',
  'pg-boss',
  'FastAPI',
  'SSE Streaming',
  'Text-to-SQL',
  'CLIP Embeddings',
  'Hybrid Retrieval (RRF)',
  'RAG + Citations',
  'LLM Gateways',
  'MCP Servers',
  'Zod',
  'Recharts',
  'Vitest',
  'k6',
  'Docker',
  'GitHub Actions',
  'Python',
]

export const wins = [
  'Best Open-Source AI Project — Hacktoberfest Hack Day Jaipur 2026 (AegisGraphAI)',
  'Finalist — Makers Conclave (SafeBand)',
  'Top 100 — Razorpay Buildathon 2026 (Reven)',
  'Smart India Hackathon — Internal Round Selection',
  'PayPal Hackathon (Airlock)',
]

export const certs = [
  ['Claude Certified Architect – Foundations (expires Dec 2027)', 'https://www.credly.com/badges/d5fa4235-378e-4f0a-94b6-22237a99fa83'],
  ['Claude Certified Developer – Foundations (expires Dec 2027)', 'https://www.credly.com/badges/983235b4-7779-4e76-affb-c4bd05b92647'],
]

export const contact = [
  ['Email', 'mailto:1207Shlokshah@gmail.com', '1207Shlokshah@gmail.com'],
  ['Phone', 'tel:+918955484317', '+91 8955484317'],
  ['GitHub', 'https://github.com/SYNTHOS7', 'github.com/SYNTHOS7'],
  ['LinkedIn', 'https://www.linkedin.com/in/shlok-shah-415841370', 'linkedin.com/in/shlok-shah'],
]
