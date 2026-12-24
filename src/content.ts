/*
 * Every fact, link and picture on the site is in this file.
 *
 *   A product goes online:  add  demo: 'https://...'  to it in `products`.
 *   A new project:          copy one in `projects` and set its `stream`.
 *   A new CV:               replace public/Nader_Ahmed.pdf.
 *
 * Then run `npm test`: it finds missing files, unknown streams and bad links.
 */

export const person = {
  name: 'Nader Ahmed',
  title: 'AI and full-stack software engineer',
  pitch:
    'I turn paperwork into software. A quotation request that took 15 minutes to enter now takes 30 seconds.',
  place: 'Bengaluru, India',
  email: 'naderikkeri@gmail.com',
  linkedin: 'https://www.linkedin.com/in/nader-ahmed-6841941b2',
  github: 'https://github.com/naderikkeri',
  cv: '/Nader_Ahmed.pdf',
};

type Company = {
  name: string;
  note: string;
  url: string;
  logo: string;
  /** Size of the logo file in pixels */
  size: [width: number, height: number];
};

export const companies: Company[] = [
  {
    name: 'Global Kemya India LLP',
    note: 'AI & Automation Intern, 2025 to 2026',
    url: 'https://globalkemya.com/',
    logo: '/logos/global-kemya.webp',
    size: [480, 299],
  },
  {
    name: 'Fixation House Co Ltd',
    note: 'Remote IT support and website, 2026',
    url: 'https://fh-ksa.com/',
    logo: '/logos/fixation-house.webp',
    size: [800, 199],
  },
];

export type StreamId = 'ai' | 'full-stack' | 'erp' | 'automation';

type Stream = { id: StreamId; title: string; role: string; intro: string; tools: string };

export const streams: Stream[] = [
  {
    id: 'ai',
    title: 'AI & LLM',
    role: 'AI/ML engineer',
    intro: 'Language models that read business documents. The PDF to ERP pipeline runs with no human in the loop.',
    tools: 'Python, OpenAI GPT-4 API, LangChain, Ollama, DeepSeek, Groq, OpenAPI action schemas',
  },
  {
    id: 'full-stack',
    title: 'Full stack',
    role: 'full-stack engineer',
    intro: 'Whole products, from the database to the screen the customer uses.',
    tools: 'TypeScript, Next.js, React, Prisma, Django, REST APIs, PostgreSQL, MySQL, JWT, OAuth 2.0, Docker, Solidity',
  },
  {
    id: 'erp',
    title: 'ERP',
    role: 'ERP developer',
    intro: 'ERPNext extensions for Global Kemya, and accounting software written from the ledger up.',
    tools: 'ERPNext v15, Frappe Framework, custom DocTypes, Python, Vue.js, MariaDB, Frappe Cloud',
  },
  {
    id: 'automation',
    title: 'Automation',
    role: 'automation engineer',
    intro: 'Jobs that run while nobody is watching, and say so when something fails.',
    tools: 'Python, Selenium, Playwright, Celery, Make.com, webhooks, Pandas, ETL pipelines',
  },
];

type Project = {
  stream: StreamId;
  name: string;
  /** One string to a paragraph */
  text: string[];
  tools: string;
  /** Only figures that are in the CV */
  result?: string;
  /** Leave out when the project is finished */
  status?: 'In progress' | 'In design';
  link?: { text: string; href: string };
  /** A drawing from src/components/Examples.tsx, or the working copy in OpportunityHub.tsx */
  figure?: 'rfq' | 'orders' | 'hub';
};

export const projects: Project[] = [
  {
    stream: 'ai',
    name: 'PDF to ERP pipeline',
    text: [
      'Turns quotation requests on petrochemical tender portals into records in ERPNext, with nobody typing them in. Built and deployed for Global Kemya.',
      'One bot signs in and downloads the PDFs and spreadsheets, retrying what stalls and restoring its session when it drops. Its marker file, a semaphore that ended a race condition, tells a second bot when to pass the documents to GPT-4.',
      'The model fills in a fixed schema and saves the record in ERPNext. From the portal to the saved record, there is no human in the loop. Make.com webhooks carry records between systems with an audit log, and anything that fails goes to a queue for review.',
    ],
    result:
      '15 minutes down to 30 seconds to enter a request, with 100% data accuracy and failed records close to zero. 88% less handling time to fetch one, with 30% better unattended uptime',
    tools:
      'Python, GPT-4 API, custom GPT, OpenAPI action schemas, ERPNext REST API, Make.com webhooks, Selenium, Playwright, Watchdog, Pandas, Google Drive API',
    figure: 'rfq',
  },
  {
    stream: 'ai',
    name: 'Marketing bot',
    text: ['Picks likely buyers from import records, writes each one a personal email and sends it.'],
    tools: 'Llama 3 on Groq, Python, PostgreSQL, Streamlit',
  },
  {
    stream: 'ai',
    name: 'Procurement agents',
    text: ['Three agents that share procurement work through a messaging app, and grade each supplier on how past orders turned out.'],
    status: 'In design',
    tools: 'DeepSeek, Python',
  },
  {
    stream: 'full-stack',
    name: 'QuantifyX',
    text: ['A marketplace for renting out machine learning datasets. The files are stored encrypted on IPFS, a smart contract records who has paid and until when, and a VS Code extension opens a rented dataset in memory, never on disk. Final-year project in a team of three: the contract, the backend and the extension are mine, and we shared the web app.'],
    result: 'Awarded a distinction',
    tools: 'Next.js, TypeScript, Solidity, Hardhat, ethers.js, Django, IPFS',
    link: { text: 'QuantifyX on GitHub', href: 'https://github.com/NaderIkkeri/QuantifyX' },
  },
  {
    stream: 'full-stack',
    name: 'RFQ platform',
    text: ['One place for quotation requests from several client portals, filled by scrapers for sites such as SAP Ariba. Background workers read each document with a model that runs on site, then sync the result to ERPNext and Google Drive.'],
    status: 'In progress',
    tools: 'Django, Next.js, Celery, PostgreSQL, JWT, Ollama',
  },
  {
    stream: 'full-stack',
    name: 'QR attendance',
    text: ['Students scan a code that keeps changing, and the server refuses a scan made on behalf of someone else.'],
    result: '80% less manual work in classes of 60 and more',
    tools: 'Python, Django, REST API, SQLite',
  },
  {
    stream: 'full-stack',
    name: 'Project tracker',
    text: ['Projects and tasks on a board, a report of what is overdue, and different rights for admins, managers and developers. Built as an internship assignment.'],
    tools: 'Next.js, TypeScript, Django REST Framework, JWT',
    link: {
      text: 'Project tracker on GitHub',
      href: 'https://github.com/NaderIkkeri/project-management-tool',
    },
  },
  {
    stream: 'erp',
    name: 'Opportunity Hub',
    text: ['A ClickUp-style workspace inside ERPNext, in place of its standard screens. The whole sales pipeline is one grid you edit in place, and several people can work in the same record at once: you see who is there and which field they are in, and their changes arrive field by field without touching the one you are typing in. Built for Global Kemya.'],
    tools: 'Frappe Framework, Vue.js 3, JavaScript, Python, Frappe realtime',
    figure: 'hub',
  },
  {
    stream: 'erp',
    name: 'Order Hub',
    text: ['Shows where every sales order stands, and nobody has to update it. When a document is submitted in ERPNext, the order moves to its next stage by itself. A purchase order moves it to Sourcing, a purchase receipt to Quality check, and a delivery note to Logistics. Designed for Global Kemya.'],
    tools: 'Python event hooks, custom DocTypes, Vue.js, MariaDB',
    figure: 'orders',
  },
  {
    stream: 'erp',
    name: 'Bid analytics',
    text: ['Records how each tender ended: who bid, what each one asked in every round, and who won. A dashboard inside ERPNext turns that into a win rate, the competitors to watch, and results by region and product group. Exports to Excel and to a printed report.'],
    tools: 'Frappe Framework, custom DocTypes, Python, SQL, ApexCharts',
  },
  {
    stream: 'erp',
    name: 'Stage board',
    text: ['Shows what is stuck in each sales stage and for how many days, the last remark on it, and whether the next move is ours, the supplier’s or the client’s.'],
    tools: 'Frappe Framework, document hooks, Python, SQL, JavaScript',
  },
  {
    stream: 'erp',
    name: 'Exchange rates and attendance',
    text: ['Two jobs ERPNext did not cover. One fetches rates for the Kuwaiti dinar, with a second source if the first is down. The other adds up each employee’s hours from their check-ins and emails them the sheet on the first of the month.'],
    tools: 'Python, Frappe scheduler, REST APIs',
  },
  {
    stream: 'erp',
    name: 'Books and UAE VAT',
    text: ['Hisbuk Wholesale keeps double-entry books and prepares the UAE VAT return.'],
    tools: 'TypeScript, Prisma, PostgreSQL',
    link: { text: 'See all five Hisbuk products', href: '#full-stack' },
  },
  {
    stream: 'automation',
    name: 'Supplier search',
    text: ['Merges supplier lists from ClickUp, trade fairs and business cards into one of over 3,000 companies, without duplicates. It reads each supplier’s website for what they sell and puts it all on one page the team can search.'],
    tools: 'Python, Pandas, BeautifulSoup, JavaScript',
  },
  {
    stream: 'automation',
    name: 'Supplier contact finder',
    text: ['Takes a company from ClickUp, finds its website, has a local model confirm it is the right one, and returns ranked contacts.'],
    tools: 'Python, Selenium, Ollama, ClickUp API',
  },
];

export const hisbuk = {
  title: 'Five products for shops in the UAE, all built by me',
  tools: 'Next.js, React, TypeScript, Prisma, PostgreSQL, MySQL',
};

type Product = {
  name: string;
  text: string;
  /** Picture of the object on the counter, shown until the 3D scene loads and where it cannot */
  still: string;
  /** Address of the live demo. The button appears when this is set. */
  demo?: string;
};

// The order matches the objects in src/components/counterScene.ts
export const products: Product[] = [
  {
    name: 'Hisbuk for phone shops',
    text: 'Point of sale with stock by IMEI, split payments, repairs, trade-ins and UAE VAT. Behind it are 58 database tables and 117 API routes.',
    still: '/counter/till.webp',
    demo: 'https://demo.hisbuk.ae',
  },
  {
    name: 'Hisbuk Wholesale',
    text: 'Double-entry books, quotations, purchase orders that arrive in parts, and the VAT return.',
    still: '/counter/cartons.webp',
  },
  {
    name: 'Hisbuk Gold',
    text: 'Live gold rates, pieces tagged by weight and karat, making charges and old-gold exchange.',
    still: '/counter/gold.webp',
  },
  {
    name: 'Hisbuk Shoes',
    text: 'Stock by colour and size, returns and exchanges, and barcode labels for the boxes.',
    still: '/counter/sandals.webp',
  },
  {
    name: 'Hisbuk Restaurants',
    text: 'Tables, kitchen tickets, delivery and QR ordering. Runs on the restaurant’s own Wi-Fi when the internet is down.',
    still: '/counter/coffee.webp',
  },
];

export const background = {
  // Newest first
  jobs: [
    {
      title: 'Remote IT support and website maintenance',
      place: 'Fixation House Co Ltd',
      dates: 'July to December 2026',
      text: 'Fasteners, Jeddah.',
    },
    {
      title: 'AI & Automation Intern',
      place: 'Global Kemya India LLP',
      dates: 'September 2025 to June 2026',
      text: 'Specialty chemicals and industrial procurement in India, Saudi Arabia, the UAE and Kuwait.',
    },
  ],
  degree: {
    title: 'B.E. Computer Science Engineering',
    place: 'Visvesvaraya Technological University (AITM, Bhatkal)',
    dates: 'Graduated June 2026',
    text: 'CGPA 8.46 out of 10. General Secretary of the Coding Club.',
  },
  learning: 'Azure AI/ML, PyTorch, FastAPI, Kubernetes',
};
