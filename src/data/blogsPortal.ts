import { ANGULAR_ADVANCED_BLOGS } from './angularAdvancedBlogs';
import { ANGULAR_BASICS_BLOGS } from './angularBasicsBlogs';
import { AWS_ADVANCED_BLOGS } from './awsAdvancedBlogs';
import { AWS_BASICS_BLOGS } from './awsBasicsBlogs';
import { AZURE_ADVANCED_BLOGS } from './azureAdvancedBlogs';
import { AZURE_BASICS_BLOGS } from './azureBasicsBlogs';
import { CSHARP_ADVANCED_BLOGS } from './csharpAdvancedBlogs';
import { CSHARP_BASICS_BLOGS } from './csharpBasicsBlogs';
import { DJANGO_ADVANCED_BLOGS } from './djangoAdvancedBlogs';
import { DJANGO_BASICS_BLOGS } from './djangoBasicsBlogs';
import { DOTNET_CORE_BLOGS } from './dotnetCoreBlogs';
import { JAVA_ADVANCED_BLOGS } from './javaAdvancedBlogs';
import { JAVA_BASICS_BLOGS } from './javaBasicsBlogs';
import { SPRING_BOOT_ADVANCED_BLOGS } from './springBootAdvancedBlogs';
import { SPRING_BOOT_BASICS_BLOGS } from './springBootBasicsBlogs';
import { SPRING_CORE_ADVANCED_BLOGS } from './springCoreAdvancedBlogs';
import { SPRING_CORE_BASICS_BLOGS } from './springCoreBasicsBlogs';
import { DOTNET_LEGACY_BLOGS } from './dotnetLegacyBlogs';
import { DSA_ARRAY_BLOGS } from './dsaArrayBlogs';
import { DSA_CORE_BLOGS } from './dsaCoreBlogs';
import { DSA_STRING_BLOGS } from './dsaStringBlogs';
import { EXPRESS_ADVANCED_BLOGS } from './expressAdvancedBlogs';
import { EXPRESS_BASICS_BLOGS } from './expressBasicsBlogs';
import { FASTAPI_ADVANCED_BLOGS } from './fastapiAdvancedBlogs';
import { FASTAPI_BASICS_BLOGS } from './fastapiBasicsBlogs';
import { JS_ADVANCED_BLOGS } from './jsAdvancedBlogs';
import { JS_BASICS_BLOGS } from './jsBasicsBlogs';
import { NODE_ADVANCED_BLOGS } from './nodeAdvancedBlogs';
import { NODE_BASICS_BLOGS } from './nodeBasicsBlogs';
import { PYTHON_ADVANCED_BLOGS } from './pythonAdvancedBlogs';
import { PYTHON_BASICS_BLOGS } from './pythonBasicsBlogs';
import { REACT_ADVANCED_BLOGS } from './reactAdvancedBlogs';
import { REACT_BASICS_BLOGS } from './reactBasicsBlogs';
import { SQL_ADVANCED_BLOGS } from './sqlAdvancedBlogs';
import { SQL_BASICS_BLOGS } from './sqlBasicsBlogs';

export type BlogCourse =
  | 'C#'
  | 'SQL'
  | '.NET Core'
  | 'JavaScript'
  | 'React JS'
  | 'Angular'
  | 'Node.js'
  | 'Express.js'
  | 'Python'
  | 'FastAPI'
  | 'Django'
  | 'Java'
  | 'Spring Core'
  | 'Spring Boot'
  | 'Azure'
  | 'AWS'
  | 'DSA';

export type BlogLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type BlogStatus = 'Published' | 'Draft';

export interface BlogApproach {
  name: 'Brute Force' | 'Intermediate' | 'Optimal';
  complexity: string;
  explanation: string;
  code: string;
}

export interface BlogPost {
  id: string;
  title: string;
  course: BlogCourse;
  level: BlogLevel;
  status: BlogStatus;
  summary: string;
  theoryDefinition: string;
  hinglishContent: string;
  englishInterview: string;
  codeExample: string;
  diagramImage?: string;
  diagramCaption?: string;
  approaches?: BlogApproach[];
  tags: string[];
  updatedAt: string;
  createdAt: number;
}

export function resolveBlogAssetUrl(assetPath?: string): string | undefined {
  if (!assetPath) return undefined;
  const trimmed = assetPath.trim();
  if (!trimmed) return undefined;
  if (/^(https?:|data:|blob:)/i.test(trimmed)) return trimmed;
  const clean = trimmed.replace(/^\/+/, '');
  return `${import.meta.env.BASE_URL}${clean}`;
}

export interface CourseMeta {
  course: BlogCourse;
  slug: string;
  badge: string;
  tagline: string;
}

export const COURSE_CATALOG: CourseMeta[] = [
  {
    course: 'C#',
    slug: 'c-sharp',
    badge: 'C#',
    tagline:
      'Complete 18-topic C# roadmap with diagrams & 500+ word Hinglish/English scripts: CLR, String/Array Methods, Collections, OOP, Memory, LINQ, Async & Thread Safety.',
  },
  {
    course: 'SQL',
    slug: 'sql',
    badge: 'SQL',
    tagline:
      'Complete 10-topic SQL Server (T-SQL) roadmap with SSMS Create DB/Table scripts, diagrams & 500+ word scripts: Schema, Joins, CTE, Indexes, ACID & Query Tuning.',
  },
  {
    course: '.NET Core',
    slug: 'dotnet-core',
    badge: '.NET',
    tagline:
      'Complete 10-topic .NET roadmap (.NET Framework 4.6-4.8, IIS & w3wp.exe, WebForms, MVC 4/5 -> .NET Core 3.1 to .NET 5, 6, 8, 9, 10 & 11) with diagrams & 500+ word scripts.',
  },
  {
    course: 'JavaScript',
    slug: 'javascript',
    badge: 'JS',
    tagline:
      'Complete 12-topic JavaScript roadmap: Hoisting & TDZ, Closures, Prototypes, Arrays, Strings, Event Loop, Async/Await, DOM Delegation & Debounce/Throttle.',
  },
  {
    course: 'React JS',
    slug: 'react-js',
    badge: 'React',
    tagline:
      'Complete 10-topic React 18/19 roadmap (JSX, Fiber/Keys, Hooks Internals, Memo/Lazy, Refs/Reducers, Patterns, Context/Redux Toolkit, Concurrent Suspense, Server Components/Actions & Testing) with diagrams & 500+ word scripts.',
  },
  {
    course: 'Angular',
    slug: 'angular',
    badge: 'Angular',
    tagline:
      'Complete 10-topic Angular 17-19 roadmap (Standalone, @if/@for, Signals, Lifecycle, Directives/Pipes, Hierarchical DI, RxJS, Reactive Forms, OnPush/Zoneless, Guards/@defer/SSR) with diagrams & 500+ word scripts.',
  },
  {
    course: 'Node.js',
    slug: 'nodejs',
    badge: 'Node',
    tagline:
      'Complete 10-topic Node.js 20/22/24 roadmap (V8/libuv Event Loop, CJS/ESM, Streams & Backpressure, EventEmitter, Path Security & Graceful Shutdown, Express/HTTP, JWT/CORS/Redis, Cluster/Workers, DB Pools & Diagnostics) with diagrams & 500+ word scripts.',
  },
  {
    course: 'Express.js',
    slug: 'expressjs',
    badge: 'Express',
    tagline:
      'Complete 10-topic Express.js 4/5 roadmap (Architecture, Middleware Next Order, Router mergeParams, Webhooks & Multer, AppError Handler, Zod DTO Validation, Auth/JWT/RBAC, Helmet/CORS/TrustProxy, ETag/SSE Streaming & Supertest) with diagrams & 500+ word scripts.',
  },
  {
    course: 'Python',
    slug: 'python',
    badge: 'Python',
    tagline:
      'Complete 10-topic Python 3.12–3.14 roadmap (PVM/GC/Mutability, Data Structures & Pattern Matching, MRO/Dataclasses/Protocol, Generators/Decorators, Context Managers/except*, GIL/Threads/Pools, Asyncio TaskGroup, Pydantic v2/FastAPI, uv/pytest & Profiling/Security) with diagrams & 500+ word scripts.',
  },
  {
    course: 'FastAPI',
    slug: 'fastapi',
    badge: 'FastAPI',
    tagline:
      'Complete 10-topic FastAPI production roadmap (ASGI/Annotated/OpenAPI, APIRouter/Params, Pydantic v2 response_model, Async vs AnyIO/Lifespan, Depends/yield, Async SQLAlchemy/Alembic, OAuth2/JWT/CORS, BackgroundTasks/SSE/WebSockets, Pure ASGI/UploadFile & Testing/Gunicorn) with diagrams & 500+ word scripts.',
  },
  {
    course: 'Django',
    slug: 'django',
    badge: 'Django',
    tagline:
      'Complete 10-topic Django 5 + DRF roadmap (MTV/Middleware/WSGI-ASGI, URLs/FBV-CBV/Templates, Models/QuerySets/Migrations, select_related/prefetch_related/F(), atomic/on_commit/Signals, Custom User/CSRF, Forms/S3/Admin, DRF Serializers/ViewSets, Async ORM/Redis/Celery & Testing/Gunicorn) with diagrams & 500+ word scripts.',
  },
  {
    course: 'Java',
    slug: 'java',
    badge: 'Java',
    tagline:
      'Complete 10-topic Core to Modern Java 21+ roadmap (JDK/JVM/Memory/String Pool, equals-hashCode/Records/Sealed, HashMap 8+ Treeify/CHM, PECS Generics/Exceptions/Try-With-Resources, Streams/Optional, JMM/Locks/CompletableFuture, Java 21 Virtual Threads, G1/ZGC & JFR, JDBC/HikariCP/JPA N+1 & Maven/JUnit 5/Spring Boot) with diagrams & 500+ word scripts.',
  },
  {
    course: 'Spring Core',
    slug: 'spring-core',
    badge: 'Spring Core',
    tagline:
      'Complete 10-topic Spring Core Framework roadmap (BeanFactory vs ApplicationContext/DI, 7-step Bean Lifecycle & BPP, Singleton vs Prototype & ObjectProvider, @Configuration CGLIB/Qualifiers/Circular Deps, Profiles/@ConfigurationProperties, AOP JDK vs CGLIB & Self-Invocation, Events/SpEL/Validation, @Conditional/@Import, Resource/@Async/@Scheduled & TestContext Caching/AOT) with diagrams & 500+ word scripts.',
  },
  {
    course: 'Spring Boot',
    slug: 'spring-boot',
    badge: 'Spring Boot',
    tagline:
      'Complete 10-topic Spring Boot 3+ production roadmap (Startup & AutoConfig, Starter BOM & ConfigData, MVC DispatcherServlet & Virtual Threads, Validation/ProblemDetail/RestClient, JPA/Flyway/HikariCP & OSIV Off, Security 6 JWT/OAuth2, Redis Caching & Graceful Shutdown, Kafka Retries/DLT & Outbox, Actuator Probes/Micrometer/OTel & Testcontainers/Layered Docker/CDS-GraalVM) with diagrams & 500+ word scripts.',
  },
  {
    course: 'Azure',
    slug: 'azure',
    badge: 'Azure',
    tagline:
      'Complete 10-topic Microsoft Azure cloud & architecture roadmap (Governance Hierarchy/Entra/Managed Identity, VNet/NSG/Private Endpoints, App Service vs ACA vs AKS vs Functions, Storage ZRS/Tiers/WORM/SAS, Azure SQL/Cosmos DB/Redis, Key Vault RBAC & AppConfig, Service Bus vs Event Grid vs Event Hubs, Front Door/AppGW/APIM, Bicep vs Terraform & OIDC CI/CD, Azure Monitor KQL & FinOps) with diagrams & 500+ word scripts.',
  },
  {
    course: 'AWS',
    slug: 'aws',
    badge: 'AWS',
    tagline:
      'Complete 10-topic Amazon Web Services cloud architecture roadmap (IAM/Orgs/SCP/STS, VPC/NAT/TransitGW/PrivateLink, EC2 Graviton vs ECS Fargate vs EKS Karpenter vs Lambda SnapStart/RDS Proxy, S3 Classes/Presigned/Object Lock, RDS Aurora/DynamoDB PK/ElastiCache Valkey, KMS Envelope Encryption & Secrets/SSM, SQS/SNS/EventBridge/Kinesis, CloudFront OAC/WAF/ALB/API GW, CDK vs Terraform & GitHub OIDC, CloudWatch ADOT & FinOps) with diagrams & 500+ word scripts.',
  },
  {
    course: 'DSA',
    slug: 'dsa',
    badge: 'DSA',
    tagline:
      '38 Pure-Loop DSA problems (no built-in shortcuts): 15 Array, 15 String, Searching, Sorting, Bit Manipulation, HashMap & HashSet — Brute -> Optimal.',
  },
];

export const BLOG_COURSES: BlogCourse[] = COURSE_CATALOG.map((c) => c.course);

export const BLOG_LEVELS: BlogLevel[] = [
  'Beginner',
  'Intermediate',
  'Advanced',
];

export function getCourseSlug(course: BlogCourse): string {
  return (
    COURSE_CATALOG.find((c) => c.course === course)?.slug ??
    course.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  );
}

export function getCourseBySlug(slug: string): CourseMeta | null {
  const normalized = slug.trim().toLowerCase();
  return COURSE_CATALOG.find((c) => c.slug === normalized) ?? null;
}

export const DEFAULT_BLOGS: BlogPost[] = [
  ...CSHARP_BASICS_BLOGS,
  ...CSHARP_ADVANCED_BLOGS,
  ...SQL_BASICS_BLOGS,
  ...SQL_ADVANCED_BLOGS,
  ...DOTNET_LEGACY_BLOGS,
  ...DOTNET_CORE_BLOGS,
  ...REACT_BASICS_BLOGS,
  ...REACT_ADVANCED_BLOGS,
  ...ANGULAR_BASICS_BLOGS,
  ...ANGULAR_ADVANCED_BLOGS,
  ...NODE_BASICS_BLOGS,
  ...NODE_ADVANCED_BLOGS,
  ...EXPRESS_BASICS_BLOGS,
  ...EXPRESS_ADVANCED_BLOGS,
  ...PYTHON_BASICS_BLOGS,
  ...PYTHON_ADVANCED_BLOGS,
  ...FASTAPI_BASICS_BLOGS,
  ...FASTAPI_ADVANCED_BLOGS,
  ...DJANGO_BASICS_BLOGS,
  ...DJANGO_ADVANCED_BLOGS,
  ...JAVA_BASICS_BLOGS,
  ...JAVA_ADVANCED_BLOGS,
  ...SPRING_CORE_BASICS_BLOGS,
  ...SPRING_CORE_ADVANCED_BLOGS,
  ...SPRING_BOOT_BASICS_BLOGS,
  ...SPRING_BOOT_ADVANCED_BLOGS,
  ...AZURE_BASICS_BLOGS,
  ...AZURE_ADVANCED_BLOGS,
  ...AWS_BASICS_BLOGS,
  ...AWS_ADVANCED_BLOGS,
  ...JS_BASICS_BLOGS,
  ...JS_ADVANCED_BLOGS,
  ...DSA_ARRAY_BLOGS,
  ...DSA_STRING_BLOGS,
  ...DSA_CORE_BLOGS,
];
