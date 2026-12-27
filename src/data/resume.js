// One source for the interactive resume, the printable page and the PDF.
export const SUMMARY = {
  head: 'I build the backend parts that have to be right: money, permissions and memory.',
  body: 'I’m a third-year IT student at IIIT Allahabad and a backend intern at Adainsys, where I work on the accounting engine of an ERP. On my own time I build AI tools that run on your device and show where their answers come from.',
  paper: 'Backend engineer and third-year IT student at IIIT Allahabad. Builds accounting APIs for a multi-tenant ERP at Adainsys, and AI tools that show their sources. Looking for a summer 2027 internship in software or AI.',
};
export const SKILLS = ['Python', 'FastAPI', 'PostgreSQL', 'ERP', 'React', 'Node.js', 'Machine learning', 'Retrieval and RAG', 'Security', 'JavaScript', 'Simulation', 'Testing', 'Teamwork'];
export const ENTRIES = [
  { type: 'Work', title: 'Adainsys', role: 'Backend Engineer Intern', when: 'June 2026 to now', points: [
    ['Built 25+ REST APIs with FastAPI, Pydantic, SQLAlchemy and PostgreSQL across 15+ tables, for the double-entry accounting engine of a multi-tenant ERP.', ['Python', 'FastAPI', 'PostgreSQL']],
    ['Worked on 10+ enterprise modules, including Finance, AP/AR, GST, TDS, Lending (LOS/LMS), Treasury, HRIS, Authentication and Master Data.', ['ERP', 'FastAPI', 'Python']],
    ['Cut API response times by 30% with query tuning, B-tree indexes and leaner serialization.', ['PostgreSQL', 'FastAPI']],
    ['Secured it with JWT sign-in, role-based access, maker-checker approvals and Row-Level Security that keeps each client’s data apart.', ['Security', 'PostgreSQL', 'ERP']],
    ['Delivered 50+ commits in 20+ pull requests, fixed 7 critical defects, automated Playwright tests, and guided 3 fellows through the ERP’s workflows.', ['Testing', 'Teamwork', 'ERP']] ] },
  { type: 'Project', title: 'Rewind', role: 'Solo', when: 'December 2026', href: 'https://github.com/Sxashank/rewind', points: [
    ['Finds the step where an AI agent lost its task by replaying it from every step. Right in 94% of 72 test failures, against 44% for Llama 3 as a judge.', ['Python', 'Machine learning', 'Simulation', 'React']],
    ['Led to a fix that took Llama 3 from 37 to 78 of 96 new tasks right, beating a placebo rule (58).', ['Machine learning', 'Testing']] ] },
  { type: 'Project', title: 'Fire Line', role: 'Solo', when: '2026', href: '/fire-line', points: [
    ['A browser game where you fight two hidden wildfires, then compare your result with a planner that faces the same fires.', ['JavaScript', 'Simulation']],
    ['The planner samples 32 fires per choice and runs in a Web Worker, so the page never freezes.', ['JavaScript', 'Simulation']] ] },
  { type: 'Project', title: 'Meenmora', role: 'Solo', when: '2026', href: 'https://github.com/Sxashank/meenmora', points: [
    ['A life memory that finds promises, people and dates in plain notes, and answers from them with sources.', ['Python', 'FastAPI', 'React', 'JavaScript', 'Retrieval and RAG']],
    ['Spots facts that changed and can answer as of any past day. Runs in the browser, or on FastAPI with an MCP server for AI apps.', ['Machine learning', 'Retrieval and RAG', 'Testing']] ] },
  { type: 'Project', title: 'AI Meeting Assistant', role: 'Solo', when: '2025 to 2026', href: 'https://github.com/Sxashank/ai-meeting-assistantt', points: [
    ['Turns a recording into a transcript, a summary and a to-do list, with a FastAPI backend using Whisper and PyAnnote.', ['Python', 'FastAPI', 'Machine learning']],
    ['The React app can also run Whisper in the browser, so the recording never leaves the device.', ['React', 'JavaScript']] ] },
  { type: 'Project', title: 'NetOps IDS', role: 'Team', when: '2026', href: 'https://github.com/Sxashank/CN-PROJECT', points: [
    ['Groups live packets into flows and labels them with a Random Forest trained on CIC-IDS2017. 99% accurate over 565,576 test flows.', ['Python', 'Machine learning', 'Security']],
    ['Checked recall for each attack type and found it misses most web attacks, which the 99% hides.', ['Machine learning', 'Testing']],
    ['Streams alerts to a live dashboard with Node.js and Socket.IO.', ['Node.js', 'React', 'JavaScript']] ] },
  { type: 'Project', title: 'SecureVault', role: 'Team', when: '2026', href: 'https://github.com/Sxashank/SECURE-VAULT', points: [
    ['Document sharing with team and per-person permissions, version history and an audit log.', ['Node.js', 'PostgreSQL', 'Security', 'React']] ] },
  { type: 'Research', title: 'When Does Central Coordination Pay Off?', role: 'With Vinesh Suravarapu and Manish Mote', when: 'November 2026', href: '/assets/wildfire-report.pdf', points: [
    ['Modelled wildfire response as a budget planner over regions that can only partly see the fire, and compared six methods on 40 paired runs per camera.', ['Python', 'Simulation', 'Teamwork']],
    ['Planning to the end tied with one-step planning under clear cameras, and saved about 17 cells on average under noisy ones.', ['Simulation', 'Machine learning']] ] },
  { type: 'Research', title: 'Who Really Wins in India’s Gig Economy?', role: 'Case study', when: 'October 2026', href: '/assets/gig-economy-case-study.pdf', points: [
    ['Compared five delivery and ride platforms and wrote a tested Python tool that works out what a driver really keeps.', ['Python', 'Testing']] ] },
];
export const FACTS = [
  ['Education', 'B.Tech in Information Technology, IIIT Allahabad, 2024 to 2028. CGPA 8.15 out of 10. JEE Main 99.567 percentile.'],
  ['Languages', 'C++, Python, Java, JavaScript, SQL.'],
  ['Web and data', 'FastAPI, SQLAlchemy, React, Node.js, Express, REST APIs, PostgreSQL, Redis, Firebase, LanceDB.'],
  ['ML and tools', 'PyTorch, scikit-learn, Whisper, PyAnnote, Docker, Git, Linux, Playwright.'],
  ['Highlights', '400+ coding problems solved. Codeforces peak: Specialist. Top 20 at the III 5.0 hackathon; also took part in Eudia ML and OOC DESIGN. Python and Machine Learning certificate, Vital Skills with IIT Kanpur.'],
  ['On campus', 'Logistics team, Aporksha. PR team, Effervescence.'],
];
// The ERP modules I worked on at Adainsys, and what each one is for
export const MODULES = [
  ['Finance', 'The general ledger. Every entry is posted twice, so the books always balance.'],
  ['AP and AR', 'What the business owes its suppliers, and what customers still owe the business.'],
  ['GST', 'Goods and services tax on sales and purchases.'],
  ['TDS', 'Tax held back from a payment and passed on to the government.'],
  ['Lending', 'Loans from first application (LOS) to last repayment (LMS).'],
  ['Treasury', 'Cash and bank positions across the business.'],
  ['HRIS', 'Employee records.'],
  ['Authentication', 'Who can sign in, and what each role is allowed to do.'],
  ['Master Data', 'The shared lists every other module relies on.'],
];
