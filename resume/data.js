// One source for the interactive resume, the printable page and the PDF.
export const SKILLS = ['Python', 'FastAPI', 'PostgreSQL', 'React', 'Node.js', 'Machine learning', 'Retrieval and RAG', 'Security', 'JavaScript', 'Simulation', 'Testing', 'Teamwork'];
export const ENTRIES = [
  { type: 'Work', title: 'Adainsys', role: 'Backend Engineer Intern', when: 'June 2026 to now', points: [
    ['Built 25+ REST APIs in FastAPI on PostgreSQL, across 15+ tables, for the accounting engine of a multi-tenant ERP.', ['Python', 'FastAPI', 'PostgreSQL']],
    ['Turned finance rules into API logic for modules including accounts payable and receivable, GST, TDS, lending and treasury.', ['Python', 'FastAPI']],
    ['Secured it with JWT sign-in, role-based access, two-person approvals and row-level security that keeps each client’s data apart.', ['Security', 'PostgreSQL']],
    ['Automated end-to-end tests with Playwright, and helped 3 fellows learn the ERP’s workflows and database design.', ['Testing', 'Teamwork']] ] },
  { type: 'Project', title: 'Fire Line', role: 'Solo', when: '2026', href: 'fireline/index.html', points: [
    ['A browser game where you fight two hidden wildfires, then compare your result with a planner that faces the same fires.', ['JavaScript', 'Simulation']],
    ['The planner samples 32 fires per choice and runs in a Web Worker, so the page never freezes.', ['JavaScript', 'Simulation']] ] },
  { type: 'Project', title: 'Meenmora', role: 'Solo', when: '2026', href: 'https://github.com/Sxashank/meenmora', points: [
    ['A life memory that finds promises, people and dates in plain notes, and answers from them with sources.', ['Python', 'FastAPI', 'React', 'JavaScript', 'Retrieval and RAG']],
    ['Spots facts that changed and can answer as of any past day. Runs in the browser, or on FastAPI with an MCP server for AI apps.', ['Machine learning', 'Retrieval and RAG', 'Testing']] ] },
  { type: 'Project', title: 'AI Meeting Assistant', role: 'Solo', when: '2026', href: 'https://github.com/Sxashank/ai-meeting-assistantt', points: [
    ['Turns a recording into a transcript, a summary and a to-do list, with a FastAPI backend using Whisper and PyAnnote.', ['Python', 'FastAPI', 'Machine learning']],
    ['The React app can also run Whisper in the browser, so the recording never leaves the device.', ['React', 'JavaScript']] ] },
  { type: 'Project', title: 'NetOps IDS', role: 'Team', when: '2026', href: 'https://github.com/Sxashank/CN-PROJECT', points: [
    ['Groups live packets into flows and labels them with a Random Forest trained on CIC-IDS2017. 99% accurate over 565,576 test flows.', ['Python', 'Machine learning', 'Security']],
    ['Checked recall for each attack type and found it misses most web attacks, which the 99% hides.', ['Machine learning', 'Testing']],
    ['Streams alerts to a live dashboard with Node.js and Socket.IO.', ['Node.js', 'React', 'JavaScript']] ] },
  { type: 'Project', title: 'SecureVault', role: 'Team', when: '2026', href: 'https://github.com/Sxashank/SECURE-VAULT', points: [
    ['Document sharing with team and per-person permissions, version history and an audit log.', ['Node.js', 'PostgreSQL', 'Security', 'React']] ] },
  { type: 'Research', title: 'When Does Central Coordination Pay Off?', role: 'With Vinesh Suravarapu and Manish Mote', when: 'November 2026', href: 'assets/wildfire-report.pdf', points: [
    ['Modelled wildfire response as a budget planner over regions that can only partly see the fire, and compared six methods on 40 paired runs per camera.', ['Python', 'Simulation', 'Teamwork']],
    ['Planning to the end tied with one-step planning under clear cameras, and saved about 17 cells on average under noisy ones.', ['Simulation', 'Machine learning']] ] },
  { type: 'Research', title: 'Who Really Wins in India’s Gig Economy?', role: 'Case study', when: 'October 2026', href: 'assets/gig-economy-case-study.pdf', points: [
    ['Compared five delivery and ride platforms and wrote a tested Python tool that works out what a driver really keeps.', ['Python', 'Testing']] ] },
];
export const FACTS = [
  ['Education', 'B.Tech in Information Technology, IIIT Allahabad, 2024 to 2028. CGPA 8.15 out of 10. JEE Main 99.567 percentile.'],
  ['Also know', 'C++, Java, SQL, Redis, Firebase, Docker, Linux, Git, PyTorch, scikit-learn.'],
  ['Highlights', '400+ coding problems solved. Codeforces peak: Specialist. Top 20 at the III 5.0 college hackathon. Python and Machine Learning certificate, Vital Skills with IIT Kanpur.'],
  ['On campus', 'Logistics team, Aporksha. PR team, Effervescence.'],
];
