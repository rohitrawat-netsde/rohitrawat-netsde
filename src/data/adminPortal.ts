export type SprintStatus = 'Planned' | 'Active' | 'Completed';
export type WorkItemType = 'Story' | 'Task' | 'Bug' | 'Spike';
export type WorkItemStatus = 'To Do' | 'In Progress' | 'In Review' | 'Done';
export type WorkItemCadence = 'Daily' | 'Weekly';
export type WorkItemPriority = 'P1' | 'P2' | 'P3' | 'P4';

export type TopicCategory =
  | '.NET & Backend'
  | 'Frontend & React'
  | 'Database'
  | 'Cloud & DevOps'
  | 'AI & LLM'
  | 'System Design';

export type TopicConfidence = 'Learning' | 'Practicing' | 'Mastered';

export interface Sprint {
  id: string;
  name: string;
  goal: string;
  startDate: string;
  endDate: string;
  status: SprintStatus;
  createdAt: number;
}

export interface WorkItem {
  id: string;
  code: string;
  title: string;
  description: string;
  type: WorkItemType;
  status: WorkItemStatus;
  cadence: WorkItemCadence;
  priority: WorkItemPriority;
  points: number;
  sprintId: string;
  topicTag: string;
  dueDate: string;
  createdAt: number;
}

export interface TrackedTopic {
  id: string;
  title: string;
  category: TopicCategory;
  subtopics: string[];
  checked: boolean;
  confidence: TopicConfidence;
  trackedDate: string;
  notes: string;
  createdAt: number;
}

export interface DailyLogEntry {
  id: string;
  date: string;
  focusArea: string;
  whatIDid: string;
  whatIDoNext: string;
  whatIRevised: string;
  createdAt: number;
}

export const WORK_ITEM_STATUSES: WorkItemStatus[] = [
  'To Do',
  'In Progress',
  'In Review',
  'Done',
];

export const WORK_ITEM_TYPES: WorkItemType[] = [
  'Story',
  'Task',
  'Bug',
  'Spike',
];

export const WORK_ITEM_PRIORITIES: WorkItemPriority[] = ['P1', 'P2', 'P3', 'P4'];

export const TOPIC_CATEGORIES: TopicCategory[] = [
  '.NET & Backend',
  'Frontend & React',
  'Database',
  'Cloud & DevOps',
  'AI & LLM',
  'System Design',
];

export const DEFAULT_SPRINTS: Sprint[] = [
  {
    id: 'sprint-1',
    name: 'Sprint 1 · Portfolio & RTDB Core',
    goal: 'Deliver Firebase Realtime DB portal, Jira Sprint workflow, and Azure task board.',
    startDate: '2026-11-23',
    endDate: '2026-12-06',
    status: 'Active',
    createdAt: 1764200000000,
  },
  {
    id: 'sprint-2',
    name: 'Sprint 2 · Architecture & Cloud Prep',
    goal: 'Deep-dive .NET 10, SQL Server indexing drills, and Azure deployment automation.',
    startDate: '2026-12-07',
    endDate: '2026-12-20',
    status: 'Planned',
    createdAt: 1764100000000,
  },
];

export const DEFAULT_TASKS: WorkItem[] = [
  {
    id: 'task-101',
    code: 'RR-101',
    title: 'Sync Jira Sprints & Work Items with Firebase RTDB',
    description:
      'Maintain live onValue listeners and optimistic CRUD updates across sprints and boards.',
    type: 'Story',
    status: 'Done',
    cadence: 'Weekly',
    priority: 'P1',
    points: 5,
    sprintId: 'sprint-1',
    topicTag: 'Firebase RTDB',
    dueDate: '2026-11-28',
    createdAt: 1764200600000,
  },
  {
    id: 'task-102',
    code: 'RR-102',
    title: 'Solve 2 Graph / DP LeetCode Problems',
    description:
      'Daily algorithm practice covering topological sort and dynamic programming state compression.',
    type: 'Task',
    status: 'In Progress',
    cadence: 'Daily',
    priority: 'P2',
    points: 2,
    sprintId: 'sprint-1',
    topicTag: 'DSA',
    dueDate: '2026-11-28',
    createdAt: 1764200500000,
  },
  {
    id: 'task-103',
    code: 'RR-103',
    title: 'Review .NET 10 Minimal API Validation Filters',
    description:
      'Benchmark endpoint filters, problem details responses, and FluentValidation patterns.',
    type: 'Spike',
    status: 'In Review',
    cadence: 'Daily',
    priority: 'P2',
    points: 3,
    sprintId: 'sprint-1',
    topicTag: '.NET 10',
    dueDate: '2026-11-29',
    createdAt: 1764200400000,
  },
  {
    id: 'task-104',
    code: 'RR-104',
    title: 'Tune SQL Server Covering Indexes for OEM Parts Search',
    description:
      'Verify execution plan scans vs seeks and test Dapper multi-mapping throughput.',
    type: 'Task',
    status: 'To Do',
    cadence: 'Weekly',
    priority: 'P1',
    points: 5,
    sprintId: 'sprint-1',
    topicTag: 'SQL Server',
    dueDate: '2026-12-01',
    createdAt: 1764200300000,
  },
  {
    id: 'task-105',
    code: 'RR-105',
    title: 'Fix Responsive Overflow on Small Mobile Viewports',
    description:
      'Audit filter toolbars and Kanban columns below 640px breakpoint.',
    type: 'Bug',
    status: 'Done',
    cadence: 'Daily',
    priority: 'P3',
    points: 1,
    sprintId: 'sprint-1',
    topicTag: 'CSS / UI',
    dueDate: '2026-11-28',
    createdAt: 1764200200000,
  },
  {
    id: 'task-106',
    code: 'RR-106',
    title: 'Implement Entra ID Token Claims Mapping Demo',
    description:
      'Document role-claim transformation middleware for enterprise Access Manager concept.',
    type: 'Story',
    status: 'To Do',
    cadence: 'Weekly',
    priority: 'P2',
    points: 5,
    sprintId: 'sprint-2',
    topicTag: 'Entra ID',
    dueDate: '2026-12-10',
    createdAt: 1764200100000,
  },
  {
    id: 'task-107',
    code: 'RR-107',
    title: 'Build RAG Chunking Prototype with Gemini API',
    description:
      'Test structured JSON output schema validation and embedding cosine similarity.',
    type: 'Spike',
    status: 'In Progress',
    cadence: 'Weekly',
    priority: 'P2',
    points: 3,
    sprintId: 'sprint-1',
    topicTag: 'AI & LLM',
    dueDate: '2026-12-03',
    createdAt: 1764200050000,
  },
  {
    id: 'task-108',
    code: 'RR-108',
    title: 'Daily System Design Case Study Notes',
    description:
      'Summarize rate limiter, idempotency keys, and outbox pattern trade-offs.',
    type: 'Task',
    status: 'To Do',
    cadence: 'Daily',
    priority: 'P3',
    points: 2,
    sprintId: 'backlog',
    topicTag: 'System Design',
    dueDate: '2026-12-04',
    createdAt: 1764200010000,
  },
];

export const DEFAULT_TOPICS: TrackedTopic[] = [
  {
    id: 'topic-1',
    title: 'Clean Architecture & CQRS in ASP.NET Core',
    category: '.NET & Backend',
    subtopics: ['MediatR Pipeline Behaviors', 'Domain Events', 'Result Pattern'],
    checked: true,
    confidence: 'Mastered',
    trackedDate: '2026-11-20',
    notes: 'Applied across Warranty Portal and MortgageFlow concepts.',
    createdAt: 1764200900000,
  },
  {
    id: 'topic-2',
    title: 'SQL Server Execution Plans, CTEs & Covering Indexes',
    category: 'Database',
    subtopics: ['Clustered vs Non-Clustered', 'Key Lookup Elimination', 'Dapper SplitOn'],
    checked: true,
    confidence: 'Mastered',
    trackedDate: '2026-11-22',
    notes: 'Focused on high-cardinality parts catalog lookups.',
    createdAt: 1764200800000,
  },
  {
    id: 'topic-3',
    title: 'React 19 + Redux Toolkit Normalized State & Selectors',
    category: 'Frontend & React',
    subtopics: ['createSelector Memoization', 'createAsyncThunk', 'Typed Hooks'],
    checked: true,
    confidence: 'Mastered',
    trackedDate: '2026-11-28',
    notes: 'Implemented across the portfolio and Admin portal.',
    createdAt: 1764200700000,
  },
  {
    id: 'topic-4',
    title: 'Gemini API Structured Outputs & RAG Retrieval',
    category: 'AI & LLM',
    subtopics: ['JSON Schema Enforcement', 'Chunk Overlap', 'Hybrid SQL + Vector'],
    checked: false,
    confidence: 'Practicing',
    trackedDate: '2026-11-27',
    notes: 'Testing deterministic tool calling and guardrail prompts.',
    createdAt: 1764200600000,
  },
  {
    id: 'topic-5',
    title: 'Microsoft Entra ID, OAuth 2.0 & RBAC Claims',
    category: '.NET & Backend',
    subtopics: ['OIDC Flow', 'JWT Bearer Validation', 'Policy Authorization'],
    checked: true,
    confidence: 'Practicing',
    trackedDate: '2026-11-24',
    notes: 'Mapped enterprise app permissions for Access Manager.',
    createdAt: 1764200500000,
  },
  {
    id: 'topic-6',
    title: 'Docker Multi-Stage Builds & Azure Container Apps',
    category: 'Cloud & DevOps',
    subtopics: ['Alpine Runtime Images', 'GitHub Actions CI/CD', 'Health Checks'],
    checked: false,
    confidence: 'Practicing',
    trackedDate: '2026-11-25',
    notes: 'Optimizing .NET 8 image layer caching.',
    createdAt: 1764200400000,
  },
  {
    id: 'topic-7',
    title: 'Transactional Outbox Pattern & Idempotent Consumers',
    category: 'System Design',
    subtopics: ['At-Least-Once Delivery', 'Deduplication Keys', 'Dead-Letter Queues'],
    checked: false,
    confidence: 'Learning',
    trackedDate: '2026-11-26',
    notes: 'Studying reliable event publishing for DataExchange.',
    createdAt: 1764200300000,
  },
  {
    id: 'topic-8',
    title: 'Angular Signals, Standalone Components & RxJS Interop',
    category: 'Frontend & React',
    subtopics: ['toSignal', 'Computed State', 'OnPush Change Detection'],
    checked: true,
    confidence: 'Practicing',
    trackedDate: '2026-11-19',
    notes: 'Used in enterprise dashboard architecture comparisons.',
    createdAt: 1764200200000,
  },
  {
    id: 'topic-9',
    title: 'Firebase Realtime Database Security Rules & Indexing',
    category: 'Cloud & DevOps',
    subtopics: ['.indexOn Rules', 'onValue Listeners', 'Optimistic Writes'],
    checked: true,
    confidence: 'Practicing',
    trackedDate: '2026-11-28',
    notes: 'Powering live Jira sprints, Azure task board, and topic checklist.',
    createdAt: 1764200100000,
  },
];

export const DEFAULT_DAILY_LOGS: DailyLogEntry[] = [
  {
    id: 'daily-2026-11-28',
    date: '2026-11-28',
    focusArea: 'Portfolio Admin + DSA + Firebase RTDB',
    whatIDid:
      'Built React + TypeScript portfolio with Redux Toolkit, Firebase Realtime Database admin portal, Jira sprint board, and 38 pure-loop DSA lessons (Brute -> Intermediate -> Optimal).',
    whatIDoNext:
      'Sync all starter lessons to Firebase RTDB, configure GitHub Actions Pages secrets, and practice 3 Array + 3 String DSA problems without helpers.',
    whatIRevised:
      'C# String & Array methods, Two Pointers, Kadane’s Algorithm, Dutch National Flag, and ASP.NET Core DI lifetimes.',
    createdAt: 1764201000000,
  },
  {
    id: 'daily-2026-11-27',
    date: '2026-11-27',
    focusArea: 'SQL Server & .NET Core APIs',
    whatIDid:
      'Reviewed execution plans, covering indexes with INCLUDE columns, and Clean Architecture error handling using IExceptionHandler.',
    whatIDoNext:
      'Build out EF Core AsNoTracking vs Dapper read benchmarks and write xUnit tests for validation edge cases.',
    whatIRevised:
      'LEFT JOIN vs INNER JOIN ON-clause filtering and ROW_NUMBER() partitioning for deduplication.',
    createdAt: 1764101000000,
  },
];
