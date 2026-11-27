export type ProjectCategory = 'All' | 'Automotive' | 'Finance' | 'Enterprise';

export interface HighlightMetric {
  value: string;
  label: string;
  detail: string;
}

export interface AboutContent {
  headline: string;
  paragraphs: string[];
  pillars: { title: string; description: string }[];
  tags: string[];
  highlights: HighlightMetric[];
}

export interface SkillGroup {
  category: string;
  summary: string;
  items: string[];
}

export interface ProjectConcept {
  id?: string;
  title: string;
  category: Exclude<ProjectCategory, 'All'>;
  code: string;
  description: string;
  architectureSummary: string;
  capabilities: string[];
  stack: string[];
  note: string;
}

export interface ExperienceItem {
  eyebrow: string;
  title: string;
  subtitle?: string;
  description: string;
  highlights: string[];
  tags: string[];
}

export interface ContactChannel {
  label: string;
  value: string;
}

export interface ContactContent {
  headline: string;
  description: string;
  topics: string[];
  modalTitle: string;
  modalIntro: string;
  channels: ContactChannel[];
  modalNote: string;
}

export interface ResumeLinks {
  pdfPath: string;
  pdfFileName: string;
  linkedin: string;
  github: string;
  leetcode: string;
}

export interface ResumeContent {
  name: string;
  title: string;
  experienceBadge: string;
  summary: string;
  highlights: string[];
  coreSkills: string[];
  links: ResumeLinks;
  experience: {
    role: string;
    scope: string;
    points: string[];
  };
  education: {
    degree: string;
    institution: string;
    period: string;
  };
}

export interface AiSkillPillar {
  title: string;
  description: string;
}

export interface AiSkillsContent {
  headline: string;
  summary: string;
  pillars: AiSkillPillar[];
  tags: string[];
}

export interface DetailModalData {
  eyebrow?: string;
  title: string;
  description: string;
  hinglishDoc?: string;
  codeExample?: string;
  sections?: {
    heading: string;
    items: string[];
  }[];
  tags?: string[];
  note?: string;
}

export const ROLES: string[] = [
  '.NET Full Stack Developer',
  'Enterprise Application Developer',
  'API & Database Engineer',
];

export const ABOUT_CONTENT: AboutContent = {
  headline: 'From complex business rules to maintainable, scalable software.',
  paragraphs: [
    'I work across the full software delivery lifecycle — translating domain requirements into normalized SQL Server schemas, resilient ASP.NET Core APIs, and responsive TypeScript frontends in React and Angular.',
    'My focus is building dependable systems for data-heavy workflows across automotive aftermarket platforms, mortgage processing, and internal enterprise operations, with clean architecture, strong security boundaries, and predictable performance.',
  ],
  pillars: [
    {
      title: 'Backend & API Architecture',
      description:
        'Layered .NET services, RESTful endpoints, validation pipelines, and background processing built for long-term maintainability.',
    },
    {
      title: 'Database & Performance',
      description:
        'Relational modeling in SQL Server, indexed query tuning, and pragmatic data access combining EF Core and Dapper.',
    },
    {
      title: 'Modern Frontend Craft',
      description:
        'Accessible, component-driven interfaces in React, Angular, and TypeScript with predictable state management.',
    },
    {
      title: 'Security & Delivery',
      description:
        'Role- and claim-based access control using JWT, ASP.NET Identity, and Entra ID, backed by xUnit tests and CI/CD pipelines.',
    },
  ],
  tags: [
    'Enterprise systems',
    'API design',
    'Relational data modeling',
    'Secure applications',
    'Clean architecture',
    'Performance tuning',
  ],
  highlights: [
    {
      value: '4.8+',
      label: 'Years of development experience',
      detail:
        'Hands-on engineering across backend services, relational databases, and interactive web applications.',
    },
    {
      value: '3',
      label: 'Core industry domains',
      detail:
        'Automotive catalogs & warranties, mortgage origination workflows, and enterprise access/data platforms.',
    },
    {
      value: 'Full Stack',
      label: 'End-to-end ownership',
      detail:
        'From SQL schema design and C#/.NET APIs to TypeScript UIs, authentication, testing, and cloud deployment.',
    },
  ],
};

export const SKILLS: SkillGroup[] = [
  {
    category: 'Backend',
    summary:
      'Designing modular web APIs, domain services, and enterprise integrations with clean separation of concerns.',
    items: ['C#', 'ASP.NET Core', '.NET 8 / 10', 'REST APIs', 'Middleware & Filters'],
  },
  {
    category: 'Frontend',
    summary:
      'Crafting responsive, type-safe single-page applications with structured state management and reusable UI patterns.',
    items: ['React', 'Angular', 'TypeScript', 'Redux Toolkit', 'Bootstrap'],
  },
  {
    category: 'Database',
    summary:
      'Modeling relational data, writing efficient stored procedures, and balancing ORM productivity with raw query speed.',
    items: ['SQL Server', 'Dapper', 'EF Core', 'T-SQL', 'Query Optimization'],
  },
  {
    category: 'Cloud',
    summary:
      'Containerizing services and deploying reliable web applications, storage integrations, and background jobs.',
    items: ['Azure', 'AWS', 'Docker', 'Blob / Object Storage', 'App Hosting'],
  },
  {
    category: 'Security',
    summary:
      'Implementing token-based authentication, federated enterprise sign-in, and granular role/claim authorization.',
    items: ['JWT', 'ASP.NET Identity', 'Entra ID', 'RBAC & Claims', 'OAuth 2.0 / OIDC'],
  },
  {
    category: 'Engineering',
    summary:
      'Maintaining high code quality through automated unit testing, structured logging, and repeatable release pipelines.',
    items: ['xUnit', 'CI/CD', 'Clean Architecture', 'Repository / CQRS Patterns', 'Git'],
  },
];

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'All',
  'Automotive',
  'Finance',
  'Enterprise',
];

export const PROJECTS: ProjectConcept[] = [
  {
    title: 'OEM Parts Catalog',
    category: 'Automotive',
    code: 'OEM',
    description:
      'Hierarchical automotive parts catalog supporting vehicle fitment mapping, multi-attribute search, and dealer inventory workflows.',
    architectureSummary:
      'Designed around a multi-level assembly tree, indexed part-number search, and fast read-optimized APIs for catalog browsing.',
    capabilities: [
      'Vehicle make, model, year, and sub-assembly fitment resolution',
      'Part supersession tracking, OEM cross-reference lookup, and SKU filtering',
      'Paginated search endpoints tuned with SQL Server indexing and Dapper projections',
      'Role-aware dealer pricing and stock availability views',
    ],
    stack: ['ASP.NET Core', '.NET 8', 'SQL Server', 'Dapper', 'React', 'TypeScript'],
    note: 'Portfolio architecture concept illustrating automotive catalog engineering patterns.',
  },
  {
    title: 'Warranty Portal',
    category: 'Automotive',
    code: 'WP',
    description:
      'End-to-end warranty claim management portal covering claim intake, eligibility checks, assessor review, and payout approvals.',
    architectureSummary:
      'Built on explicit claim status transitions, validation rules per coverage tier, and full audit history across reviewer roles.',
    capabilities: [
      'Guided multi-step claim submission with part, labor, and attachment validation',
      'Rule-based coverage eligibility checks and automated triage routing',
      'Assessor review queues with approval, revision request, and rejection workflows',
      'Immutable status transition log for compliance and dispute resolution',
    ],
    stack: ['C#', 'ASP.NET Core', 'EF Core', 'SQL Server', 'Angular', 'JWT'],
    note: 'Portfolio architecture concept illustrating structured warranty workflow automation.',
  },
  {
    title: 'MortgageFlow',
    category: 'Finance',
    code: 'MF',
    description:
      'Mortgage lifecycle platform modeling borrower intake, underwriting verification, document checklists, and repayment schedules.',
    architectureSummary:
      'Clean-architecture service layer separating financial calculations, underwriting rules, and external verification adapters.',
    capabilities: [
      'Loan origination pipeline with income, asset, and property checklist tracking',
      'Underwriting decision states with condition tracking and exception notes',
      'Amortization and repayment schedule calculation engine with unit-tested edge cases',
      'Role-segregated views for borrowers, loan officers, and underwriters',
    ],
    stack: ['.NET 8 / 10', 'Clean Architecture', 'SQL Server', 'React', 'xUnit', 'Azure'],
    note: 'Portfolio architecture concept illustrating financial workflow and calculation design.',
  },
  {
    title: 'Access Manager',
    category: 'Enterprise',
    code: 'IAM',
    description:
      'Centralized identity and authorization console for managing enterprise applications, role hierarchies, claims, and user access policies.',
    architectureSummary:
      'Token-centric authorization model uniting ASP.NET Identity and Entra ID federation with fine-grained permission scopes.',
    capabilities: [
      'Application registration with scoped permissions, roles, and custom claim mappings',
      'Enterprise SSO integration patterns with Microsoft Entra ID and JWT bearer tokens',
      'Delegated user provisioning, role assignment approvals, and session revocation',
      'Audit trail capturing permission changes and administrative actions',
    ],
    stack: ['ASP.NET Identity', 'Entra ID', 'JWT', 'ASP.NET Core', 'SQL Server', 'TypeScript'],
    note: 'Portfolio architecture concept illustrating enterprise RBAC and identity administration.',
  },
  {
    title: 'DataExchange',
    category: 'Enterprise',
    code: 'DX',
    description:
      'Automated partner file exchange hub supporting scheduled ingestion, cloud storage adapters, schema validation, and transfer auditing.',
    architectureSummary:
      'Pipeline-oriented backend decoupling transport adapters, payload validation, retry policies, and delivery telemetry.',
    capabilities: [
      'Configurable inbound/outbound file pipelines across Azure and AWS storage targets',
      'Pre-processing schema checks with quarantine handling for malformed batches',
      'Idempotent retry policies and dead-letter alerting for failed transfers',
      'Searchable transfer ledger showing checksums, timestamps, and batch outcomes',
    ],
    stack: ['C#', '.NET', 'Azure', 'AWS', 'Docker', 'SQL Server'],
    note: 'Portfolio architecture concept illustrating reliable B2B file transfer orchestration.',
  },
  {
    title: 'PartyClove',
    category: 'Enterprise',
    code: 'PC',
    description:
      'Curated gifting storefront and business operations concept featuring catalog merchandising, custom bundles, and order fulfillment tracking.',
    architectureSummary:
      'Modular commerce API paired with a responsive storefront and back-office order/inventory management views.',
    capabilities: [
      'Category browsing, occasion-based filtering, and customizable gift bundle builder',
      'Cart, checkout validation, and order lifecycle state management',
      'Back-office dashboard for SKU stock levels, vendor fulfillment, and dispatch tracking',
      'Responsive UI optimized for desktop and mobile shopping flows',
    ],
    stack: ['React', 'TypeScript', 'ASP.NET Core', 'EF Core', 'SQL Server', 'Bootstrap'],
    note: 'Portfolio architecture concept illustrating storefront and back-office business tooling.',
  },
];

export const EXPERIENCE_ITEMS: ExperienceItem[] = [
  {
    eyebrow: 'Professional experience · 4.8+ Years',
    title: 'Full Stack Software Engineer',
    subtitle: 'Enterprise Web Platforms & API Engineering',
    description:
      'Designing, building, and maintaining production-grade enterprise applications across automotive, mortgage, and internal business domains.',
    highlights: [
      'Architected and delivered RESTful APIs and backend services using C#, ASP.NET Core, and .NET 8 / 10 following Clean Architecture principles.',
      'Built responsive, type-safe frontend modules in React, Angular, TypeScript, and Bootstrap for complex multi-step workflows.',
      'Modeled relational schemas and tuned high-volume queries in SQL Server using EF Core, Dapper, and stored procedures.',
      'Implemented secure authentication and fine-grained authorization with JWT, ASP.NET Identity, and Microsoft Entra ID.',
      'Improved release confidence through xUnit test suites, Docker containerization, and CI/CD pipelines across Azure and AWS.',
    ],
    tags: ['C# / .NET', 'React & Angular', 'SQL Server', 'Azure / AWS', 'Clean Architecture'],
  },
  {
    eyebrow: 'Domain Expertise',
    title: 'Automotive, Mortgage & Business Systems',
    subtitle: 'Workflow-Intensive Enterprise Solutions',
    description:
      'Specialized in translating intricate operational rules into reliable digital workflows with clear auditability and user ergonomics.',
    highlights: [
      'Automotive Aftermarket: OEM parts catalog hierarchies, vehicle fitment matching, inventory visibility, and warranty claim submission/approval lifecycles.',
      'Mortgage & Finance: Loan origination pipelines, underwriting review stages, document verification, and repayment workflow tracking.',
      'Enterprise Tooling: Centralized role/claim administration, partner file exchange integrations, and transfer auditing.',
    ],
    tags: ['OEM Catalogs', 'Warranty Workflows', 'Mortgage Systems', 'IAM & Auditing'],
  },
  {
    eyebrow: '2017 – 2021 · Education',
    title: 'B.Tech · Computer Science & Engineering',
    subtitle: 'MGM College of Engineering & Technology, Noida',
    description:
      'Completed undergraduate engineering degree with a strong foundation in software systems, algorithms, and database theory.',
    highlights: [
      'Core subjects: Data Structures & Algorithms, Database Management Systems (DBMS), Operating Systems, Computer Networks, and Object-Oriented Design.',
      'Built academic and full-stack software projects applying relational database design, REST APIs, and modern web UI development.',
    ],
    tags: ['Computer Science', 'Algorithms & DS', 'DBMS', 'Software Engineering'],
  },
];

export const CONTACT_CONTENT: ContactContent = {
  headline: "Let's build something meaningful.",
  description:
    'Open to full-stack .NET & React/Angular engineering roles, enterprise system architecture, API modernization, and technical collaboration.',
  topics: [
    'Enterprise Full-Stack Engineering',
    '.NET & SQL Server Architecture',
    'React / Angular TypeScript Apps',
    'API & Identity Integration',
  ],
  modalTitle: 'Contact Details',
  modalIntro:
    'Ready to collaborate on enterprise web platforms, backend APIs, or full-stack engineering initiatives.',
  channels: [
    {
      label: 'Primary Focus',
      value: '.NET Full Stack · React / Angular · SQL Server · Cloud',
    },
    {
      label: 'Email',
      value: 'rohitrawatsde@gmail.com',
    },
    {
      label: 'LinkedIn / GitHub',
      value: 'https://linkedin.com/in/rohitrawatsde',
    },
  ],
  modalNote:
    'Thank You',
};

export const RESUME_CONTENT: ResumeContent = {
  name: 'Rohit Rawat',
  title: '.NET Full Stack Developer · Enterprise & API Engineer',
  experienceBadge: '4.8+ Years Experience',
  summary:
    'Full-stack software engineer building enterprise web platforms, ASP.NET Core REST APIs, and SQL Server data layers across automotive, mortgage, and business applications.',
  highlights: [
    'rohitrawatsde@gmail.com · linkedin.com/in/rohitrawatsde',
    'Backend & APIs: C#, ASP.NET Core, .NET 8 / 10, Clean Architecture',
    'Frontend SPAs: React, Angular, TypeScript, Redux Toolkit, Bootstrap',
    'Data & Security: SQL Server, Dapper, EF Core, JWT, ASP.NET Identity, Entra ID',
    'Cloud & Quality: Azure, AWS, Docker, xUnit, CI/CD pipelines',
  ],
  coreSkills: [
    'C#',
    'ASP.NET Core',
    '.NET 8/10',
    'React',
    'Angular',
    'TypeScript',
    'SQL Server',
    'Dapper',
    'EF Core',
    'Azure',
    'Docker',
    'Entra ID',
  ],
  links: {
    pdfPath: `${import.meta.env.BASE_URL}resume.pdf`,
    pdfFileName: 'Rohit_Rawat_Resume.pdf',
    linkedin: 'https://linkedin.com/in/rohitrawatsde',
    github: 'https://github.com/rohitrawatsde',
    leetcode: 'https://leetcode.com/u/rohitrawatsde',
  },
  experience: {
    role: 'Full Stack Software Engineer',
    scope: 'Automotive, Mortgage & Enterprise Systems',
    points: [
      'Delivered OEM parts catalog, vehicle fitment, and warranty claim workflows.',
      'Built mortgage origination, underwriting, and repayment calculation modules.',
      'Implemented centralized role/claim management and automated file exchange pipelines.',
    ],
  },
  education: {
    degree: 'B.Tech · Computer Science & Engineering',
    institution: 'MGM College of Engineering & Technology, Noida',
    period: '2017 – 2021',
  },
};

export const AI_SKILLS_CONTENT: AiSkillsContent = {
  headline: 'AI Engineering & Developer Acceleration',
  summary:
    'Applying LLM APIs, retrieval patterns, and agentic coding workflows to build smarter enterprise features and ship reliable full-stack software faster.',
  pillars: [
    {
      title: 'LLM & API Integration',
      description:
        'Connecting .NET and TypeScript services to Gemini and OpenAI APIs with structured JSON outputs and streaming responses.',
    },
    {
      title: 'AI Agents & Tooling',
      description:
        'Leveraging agentic IDE workflows, GitHub Copilot, and MCP tools for rapid architecture prototyping, refactoring, and test generation.',
    },
    {
      title: 'RAG & Smart Search',
      description:
        'Designing document chunking, semantic embeddings, and hybrid SQL + vector retrieval concepts for enterprise knowledge and catalogs.',
    },
    {
      title: 'Prompt & Guardrail Design',
      description:
        'Crafting deterministic system prompts, response schema validation, and automated verification checks around AI-assisted workflows.',
    },
  ],
  tags: [
    'Gemini API',
    'Azure OpenAI',
    'Prompt Engineering',
    'RAG Patterns',
    'Structured Outputs',
    'MCP Tools',
    'AI Agents',
    'Copilot Workflows',
  ],
};
