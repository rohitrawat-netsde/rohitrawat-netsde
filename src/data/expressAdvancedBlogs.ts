import type { BlogPost } from './blogsPortal';

export const EXPRESS_ADVANCED_BLOGS: BlogPost[] = [
  {
    id: 'blog-express-06-validation-zod-dto',
    title: '06. Request Validation: Reusable Zod Middleware, Coercion & Mass-Assignment Fix',
    course: 'Express.js',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Mass-Assignment / Over-Posting privilege escalation attack, generic validate(schema) middleware, query z.coerce types, Express 5 req.query getter rule & Response DTOs.',
    theoryDefinition:
      'Input validation protects Express services against malformed queries, runtime type crashes, and Mass Assignment (Over-Posting) vulnerabilities where attackers inject unpermitted properties such as role="ADMIN" into req.body. A reusable higher-order Zod middleware validates params, query, and body simultaneously — automatically coercing URL strings via z.coerce, stripping unknown keys, generating static TypeScript DTO types with z.infer, and shaping clean outgoing response DTOs free of internal database columns.',
    hinglishContent: `Express controllers me manually \`if (!req.body.email)\` likhna na sirf messy hota hai, balki **Mass Assignment (Over-Posting)** jaisi serious security vulnerability chhod deta hai!

Diagram ke 3 sections ko depth me samjhein:

1. **Mass Assignment Attack & Query Type Trap:**
Socho User Signup API me aapne controller ke andar likh diya: \`await db.users.create(req.body)\`! Attacker signup form me extra field bhejega: \`{ "email": "h@x.com", "role": "ADMIN", "isVerified": true }\` — aur agar DB model mass-assign karega toh attacker seedha **Admin** ban jayega!
- Doosra bug: URL query string \`?limit=abc\` hamesha JS string hoti hai — agar bina numeric check ke SQL \`LIMIT\` me bheja toh PostgreSQL error throw karega!

2. **Reusable Schema-First \`validate(schema)\` Middleware:**
Ek generic higher-order middleware banao jo ek hi declarative schema ke andar \`body\`, \`params\`, aur \`query\` ko simultaneously verify kare:
- **\`safeParse()\`:** Validation fail hote hi clean **HTTP 400 / 422** structured JSON with exact field path (\`body.email\`) return karta hai before controller DB pool touch kare!
- **Unknown Key Stripping:** Zod by default unrecognized extra keys (\`role: "ADMIN"\`, \`isVerified: true\`) ko cleanly **strip** kar deta hai (ya \`.strict()\` lagane par reject kar deta hai), jisse Mass Assignment aur Prototype Pollution zero ho jaate hain!
- **Express 5 Compatibility Catch:** Express 5 me \`req.query\` ab ek **read-only getter** property ban gaya hai (aap directly \`req.query = parsed.query\` overwrite nahi kar sakte)! Isliye parsed validated DTOs ko hamesha **\`res.locals.validated\`** ya **\`req.validated\`** property par cleanly attach karein!

3. **\`z.coerce\` Power & Outgoing Response DTOs:**
URL query pagination \`?page=2&limit=20&sort=desc\` parse karne ke liye **\`z.coerce.number().int().min(1).max(100).default(20)\`** aur enum allow-lists lagao — raw URL query strings automatically safe bounded TypeScript types ban jaati hain! Plus **\`type CreateOrderDto = z.infer<typeof OrderSchema>\`** se runtime validation rules aur compile-time TypeScript DTO interfaces dono **100% single-source-of-truth** rehte hain! Aur response bhejte waqt hamesha **Response DTO mapper** chalao taaki sensitive columns jaise \`passwordHash\` ya internal tokens kabhi bahar leak na hon.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Validating inputs declaratively at the route boundary eliminates defensive controller clutter and prevents Mass Assignment vulnerabilities. If controllers pass req.body directly into ORM models, attackers can inject privileged fields like role: 'ADMIN' or unexpected query-string arrays causing runtime TypeErrors.

To enforce strict contracts, I write a reusable higher-order validate(schema) middleware powered by Zod that validates req.body, req.query, and req.params simultaneously using safeParse(). Because Zod strips unrecognized fields by default (or rejects them via .strict()), unpermitted keys never propagate into service or repository layers. Using z.coerce transforms incoming string query flags and pagination numbers like '?page=2&limit=25' safely with bounded ranges and sensible defaults, while z.infer provides single-source-of-truth TypeScript DTO types for controllers and services.

One important compatibility detail in Express 5 is that req.query became a read-only getter property; assigning back onto req.query throws an error, so I attach sanitized parsed outputs onto res.locals.validated or a typed custom req property cleanly, map outgoing database records through explicit Response DTO helpers so internal fields like password hashes or audit metadata never leak externally, and convert Zod schema validation failures deterministically inside a uniform HTTP 400 Bad Request JSON payload for frontend forms."`,
    codeExample: `import { z } from 'zod';
import type { NextFunction, Request, Response } from 'express';

const SearchUsersSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(20),
  }),
  body: z.object({ email: z.string().email() }), // Strips unknown keys like 'role: ADMIN'!
});

function validate<T extends z.ZodTypeAny>(schema: T) {
  return (req: Request, res: Response, next: NextFunction) => {
    const parsed = schema.safeParse({ body: req.body, query: req.query });
    if (!parsed.success) return res.status(400).json({ error: 'VALIDATION_FAILED' });
    res.locals.validated = parsed.data; // Express 5 safe (avoids overwriting req.query getter!)
    return next();
  };
}

// Input: body={ email: 'dev@app.com', role: 'ADMIN' }, query={ page: '3' }
const result = SearchUsersSchema.safeParse({ body: { email: 'dev@app.com', role: 'ADMIN' }, query: { page: '3' } });
console.log(result.success ? result.data : 'fail', validate.name);
// Output: { query: { page: 3, limit: 20 }, body: { email: 'dev@app.com' } } validate ('role: ADMIN' stripped!)`,
    diagramImage: 'images/express-06-validation-zod-dto.svg',
    diagramCaption:
      'Over-Posting Privilege Escalation Defense, Higher-Order Zod Middleware, Query Coercion & Express 5 res.locals DTOs.',
    tags: ['Express.js', 'Zod', 'Validation', 'DTO', 'Security'],
    updatedAt: '2026-11-28',
    createdAt: 1764210500000,
  },
  {
    id: 'blog-express-07-auth-jwt-rbac',
    title: '07. Express Authentication: Sessions vs Dual JWT Cookies, Refresh Rotation & RBAC',
    course: 'Express.js',
    level: 'Advanced',
    status: 'Published',
    summary:
      'express-session Redis store vs Stateless Access JWT + HttpOnly Refresh rotation, jwt.verify algorithm pinning, requireAuth vs requireRoles vs IDOR checks, & clearCookie.',
    theoryDefinition:
      'Express authentication architectures typically adopt either stateful Redis-backed server sessions (via express-session enabling instant invalidation) or dual-token JWT flows pairing short-lived access tokens with HttpOnly Refresh Cookies rotated in Redis/DB to detect token replay theft. Production middleware chains enforce layered authorization: requireAuth (401), requireRoles (403 RBAC), and service-level resource ownership checks preventing Insecure Direct Object Reference (IDOR) leaks, alongside explicit JWT algorithm pinning and matching cookie attributes on logout.',
    hinglishContent: `Authentication aur Authorization Express apps ka sabse critical module hota hai! Interviewer hamesha poochta hai: **Session vs JWT kab chunein, aur Refresh Token theft / IDOR kaise rokein?**

Diagram ke 3 blocks ko depth me samjhein:

1. **Stateful Sessions (\`express-session + connect-redis\`) vs Dual-Token JWT:**
- **Server Session + Redis:** Browser sirf chhoti signed SessionID cookie carry karta hai; real user data Redis me rehta hai! **Bada Fayda:** Instant **force-logout / device revoke** seconds me kaam karta hai! (Warning: default MemoryStore sirf dev ke liye hai — prod me Redis store mandatory hai).
- **Dual JWT Flow (Mobile + Microservices):** Short-lived **Access JWT (10–15 min)** + long-lived **Refresh Token** in **\`HttpOnly; Secure; SameSite=Lax\` Cookie**! Refresh hone par purana refresh token delete karke naya issue karo (**Rotation**) — aur agar koi stolen purana refresh token reuse karne ki koshish kare (**Reuse Detection**) toh us user ki poori token family turant revoke kar do!

2. **3-Layer Defense: Auth (401) -> RBAC (403) -> IDOR Ownership Check:**
- **Layer 1 (\`requireAuth\`):** Missing/expired JWT -> **\`401 Unauthorized\`** + \`req.user\` set karo (TypeScript me \`Express.Request\` interface augment karke!).
- **Layer 2 (\`requireRoles('Admin', 'Editor')\`):** Authenticated user ka role permission nahi rakhta -> **\`403 Forbidden\`**!
- **Layer 3 (IDOR Protection — Bahut Zaroori!):** Sirf \`req.user\` check karna kaafi nahi! Agar User #101 \`GET /api/invoices/999\` mangta hai aur 999 User #202 ka invoice hai, toh service SQL me hamesha **\`AND owner_id = req.user.id\`** check karo taaki koi doosre ka data na padh sake!

3. **Critical Traps (\`alg: none\` & \`res.clearCookie\`):**
- JWT verify karte waqt hamesha explicitly **\`jwt.verify(tok, secret, { algorithms: ['HS256'] })\`** pass karo taaki attacker forged \`"alg": "none"\` token bhej kar signature bypass na kar sake!
- Logout endpoint par \`res.clearCookie('rt', { httpOnly: true, secure: true, sameSite: 'lax', path: '/api/auth' })\` me **exact wahi attributes (\`path\`, \`domain\`, \`httpOnly\`, \`sameSite\`)** pass karo jo \`res.cookie()\` set karte waqt diye the — warna browser silent rehta hai aur old session cookie delete hi nahi karta! Social OAuth2 logins ke liye **Passport.js** ya lightweight PKCE state verification lagayein.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"When architecting Express authentication, I choose between Redis-backed express-session stores — ideal for web backends prioritizing instant server-side session revocation — and a dual-token JWT strategy pairing short-lived 15-minute access tokens with rotating HttpOnly, Secure, SameSite refresh cookies stored in Redis or PostgreSQL for microservices and mobile APIs. With refresh token rotation and reuse detection, any replay of an already-rotated token immediately invalidates the user's entire token family.

To verify JWTs safely, I explicitly pin accepted algorithms (such as algorithms: ['HS256']) in jwt.verify() to eliminate 'alg: none' bypass attacks and use TypeScript module augmentation cleanly to attach typed claims onto Express.Request. Authorization then enforces three progressive layers: requireAuth returns 401 for unauthenticated requests, parameterized requireRoles guards return 403 for insufficient privileges, and repository queries enforce row-level ownership filters like owner_id = req.user.id to prevent IDOR leaks.

Finally, on logout endpoints calling res.clearCookie(), I pass identical path, domain, httpOnly, and sameSite attributes used during cookie issuance so browsers reliably evict the cookie."`,
    codeExample: `import type { NextFunction, Request, Response } from 'express';

interface AuthReq extends Request { user?: { id: string; role: string }; }

// Layered RBAC Factory: Separates 401 Auth vs 403 Permission
function requireRoles(...allowed: string[]) {
  return (req: AuthReq, res: Partial<Response>, next: NextFunction) => {
    if (!req.user) return res.status?.(401)?.json?.({ error: 'Unauthorized' });
    if (!allowed.includes(req.user.role)) return res.status?.(403)?.json?.({ error: 'Forbidden' });
    return next();
  };
}

// Input: Signed-in 'Viewer' hits an Admin/Editor endpoint
let statusOut = 0;
requireRoles('Admin', 'Editor')(
  { user: { id: 'u7', role: 'Viewer' } } as AuthReq,
  { status(s: number) { statusOut = s; return { json: () => undefined } as never; } } as never,
  () => undefined
);
console.log({ statusOut });
// Output: { statusOut: 403 } (Correctly returns 403 Forbidden rather than 401!)`,
    diagramImage: 'images/express-07-auth-jwt-rbac.svg',
    diagramCaption:
      'express-session Redis vs Dual-Token JWT Rotation, 401 -> 403 -> IDOR Layers, Alg Pinning & clearCookie Match.',
    tags: ['Express.js', 'Authentication', 'JWT', 'RBAC', 'Sessions', 'IDOR'],
    updatedAt: '2026-11-28',
    createdAt: 1764210400000,
  },
  {
    id: 'blog-express-08-security-cors-proxy',
    title: '08. Express Perimeter Hardening: Helmet, CORS Allow-List, Rate Limit & Trust Proxy',
    course: 'Express.js',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Helmet CSP/HSTS headers, CORS wildcard + credentials error & preflight cache, app.set(trust proxy, 1) rate-limiter IP bug, RedisStore limits & Auth throttling.',
    theoryDefinition:
      'Hardening an Express API perimeter combines Helmet (setting CSP, HSTS, and X-Content-Type-Options headers) with strict dynamic CORS allow-lists, avoiding the illegal wildcard origin="*" + credentials=true pairing while caching OPTIONS preflights cleanly. When deployed behind Nginx, Cloudflare, or AWS load balancers, configuring app.set("trust proxy", 1) accurately exposes real client req.ip values so express-rate-limit throttles abusive IPs per client via distributed Redis stores rather than accidentally banning 127.0.0.1 globally.',
    hinglishContent: `Express deploy karte waqt agar aapne **\`trust proxy\`** ya **CORS allow-list** sahi nahi set ki, toh ya browser cookies reject karega ya ek noisy user ke chakkar me poora production API sabhi users ke liye block ho jayega!

Diagram ke teeno security blocks ko step-by-step samjhein:

1. **\`helmet()\` Security Headers & CORS Allow-List:**
- **Helmet:** Ek single line \`app.use(helmet())\` lagane se 10+ HTTP security headers automatic set ho jaate hain (jaise \`X-Content-Type-Options: nosniff\`, \`Strict-Transport-Security\`, aur strict \`Content-Security-Policy\`)!
- **CORS Trap:** \`cors({ origin: '*', credentials: true })\` browser security specification me invalid hai aur error deta hai! Production me hamesha trusted frontend URLs ka explicit **\`ALLOWED_ORIGINS\` Set** banao: \`origin: (o, cb) => !o || ALLOWED.has(o) ? cb(null, true) : cb(new Error('CORS blocked'))\`! Aur **\`maxAge: 86400\`** set karo taaki browser har POST call se pehle baar-baar preflight \`OPTIONS\` request na bheje!

2. **\`trust proxy\` & \`express-rate-limit\` Global Ban Bug:**
Socho aapka Express server Nginx ya AWS ALB load balancer ke peeche port 3000 par chal raha hai!
- **Trap:** Agar aapne \`app.set('trust proxy', 1)\` nahi set kiya, toh Express ko har client ka \`req.ip\` sirf load balancer ka IP (**\`127.0.0.1\`** ya private VPC IP) dikhega! Result? Jab ek bot user limit cross karega toh **poori duniya ke sabhi real users rate-limit (429) se block ho jayenge!**
- **Sahi Fix:** Proxy hops count ke hisaab se **\`app.set('trust proxy', 1)\`** lagao (kabhi blind \`true\` mat lagao warna \`X-Forwarded-For\` spoof ho sakta hai!) aur multi-pod scaling ke liye rate limiter ko **\`RedisStore\`** se connect karo!

3. **Endpoint-Specific Auth Throttling, Slowloris & CSRF/Body Guards:**
General read/catalog API routes par 200 req/min global limit lagao, par credential stuffing aur brute-force password guessing rokne ke liye \`/api/auth/login\`, \`/register\`, aur \`/forgot-password\` par ultra-tight rate limiter (**5 requests / 15 min per IP + email**) alag se mount karo! Cookie-authenticated state mutations (\`POST/PATCH/DELETE\`) par \`SameSite=Lax\` cookies ke saath custom CSRF header ya double-submit token verification add karein, aur Node server timeouts ke saath size-capped \`express.json()\` rakhein.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Perimeter security in Express combines HTTP header hardening, strict CORS policy, accurate proxy IP resolution, and distributed rate limiting. Applying helmet() immediately enforces protective headers such as HSTS, X-Content-Type-Options: nosniff, and Content Security Policy defaults while disabling X-Powered-By.

For cross-origin requests requiring cookies or Authorization headers, pairing origin: '*' with credentials: true fails browser security checks and leaks APIs if reflected naively. Instead, I implement a dynamic CORS origin callback checked strictly against an environment allow-list, and configure maxAge preflight caching so browsers avoid firing redundant OPTIONS checks.

A critical deployment pitfall behind Nginx, Cloudflare, or AWS Application Load Balancers is omitting app.set('trust proxy', 1). Without it, Express sees every user's req.ip as the proxy's local loopback IP, causing express-rate-limit to block all legitimate users simultaneously when one client hits the limit. I configure exact proxy hop counts rather than blind 'true' to prevent X-Forwarded-For spoofing, attach a shared RedisStore for horizontal Kubernetes pods, protect cookie-based state writes against CSRF attacks, and mount stricter brute-force limits onto login and password-reset endpoints."`,
    codeExample: `import express from 'express';

const ALLOWED_ORIGINS = new Set(['https://rohitrawat-netsde.github.io', 'http://localhost:5173']);

function checkCorsOrigin(origin: string | undefined): boolean {
  return !origin || ALLOWED_ORIGINS.has(origin); // Allow server-to-server/no-origin OR explicit allow-list
}

const app = express();
app.set('trust proxy', 1); // Exact 1 proxy hop (Nginx / AWS ALB) -> safe req.ip for rate limiter!

// Input: Verify CORS allow-list + proxy hop config
console.log({
  trustProxyHops: app.get('trust proxy'),
  prodAllowed: checkCorsOrigin('https://rohitrawat-netsde.github.io'),
  evilBlocked: checkCorsOrigin('https://evil-phishing.example'),
});
// Output: { trustProxyHops: 1, prodAllowed: true, evilBlocked: false }`,
    diagramImage: 'images/express-08-security-cors-proxy.svg',
    diagramCaption:
      'Helmet Security Headers, Dynamic CORS Allow-List, Proxy Hop trust proxy Rate-Limit Bug & Auth Brute-Force Throttling.',
    tags: ['Express.js', 'Helmet', 'CORS', 'Rate Limiting', 'trust proxy'],
    updatedAt: '2026-11-28',
    createdAt: 1764210300000,
  },
  {
    id: 'blog-express-09-performance-caching-streaming',
    title: '09. Express Performance: Compression, ETag 304 Caching, CSV Streaming & SSE',
    course: 'Express.js',
    level: 'Advanced',
    status: 'Published',
    summary:
      'compression threshold & Nginx offloading, Express weak ETag 304 caching vs private Cache-Control, streaming large DB exports via pipeline, aur SSE req.on(close).',
    theoryDefinition:
      'Optimizing Express response performance involves selectively compressing text payloads above ~1KB (avoiding compressed images or offloading Gzip/Brotli entirely to Nginx/CDNs), leveraging Express weak ETags and conditional Cache-Control headers for lightweight 304 Not Modified responses, and streaming huge CSV/JSON exports directly from database cursors to HTTP responses via pipeline() to preserve flat heap usage. Real-time Server-Sent Events (SSE) require flushing response headers, skipping compression buffers, and listening on req.on("close") to clean up active producers.',
    hinglishContent: `Fast database queries likhne ke baad bhi agar Express response serialization aur network payload delivery optimized na ho toh mobile users ko slow APIs aur high cloud bandwidth bills milte hain!

Diagram ke 3 performance blocks ko carefully samjhein:

1. **Response Compression & Reverse Proxy Offloading:**
JSON payloads par \`app.use(compression({ threshold: 1024 }))\` lagane se 70–80% network size kam hota hai — lekin 2 traps yaad rakho:
- 1 KB se chhote payloads ya already compressed \`.png\`/\`.zip\` files ko compress karna CPU waste karta hai!
- Production high-scale architecture me static asset serving (\`express.static\`) aur Gzip/Brotli compression Node Event Loop par chalane ke bajaye **Nginx ya Cloudflare CDN** par offload karna sabse fastest hota hai!

2. **ETag (304 Not Modified) & \`Cache-Control\` Headers:**
Express by default JSON aur string responses ke liye automatic weak **\`ETag: W/"..."\`** hash generate karta hai! Agar client repeat request me **\`If-None-Match\`** header bheje aur data change na hua ho, toh Express body bheje bina lightweight **\`304 Not Modified\`** reply karta hai!
- Static hashed Vite JS/CSS chunks: \`Cache-Control: public, max-age=31536000, immutable\`!
- **Security Catch:** Private user profile ya payment JSON endpoints par kabhi \`public\` cache mat lagao — hamesha **\`Cache-Control: private, no-store\`** rakho taaki shared CDN doosre user ka data cache na kare!

3. **Streaming Large CSV Exports & Server-Sent Events (SSE):**
- **Large CSV Export:** 200,000 database rows ko array me load karke \`res.json()\` karne par server Out-Of-Memory ho sakta hai! Uske bajaye DB cursor stream ko Transform stream + **\`await pipeline(dbStream, csvTransform, res)\`** se directly HTTP client par constant-memory stream karo!
- **Real-Time SSE (AI Token Streaming / Live Notifications):** \`Content-Type: text/event-stream\` + \`res.flushHeaders()\` set karo (Notice: SSE routes par \`compression()\` middleware me skip filter lagao warna tokens buffer ho kar real-time stream nahi honge!), aur browser tab close hone par database ya AI generation stream leak rokne ke liye **\`req.on('close', cleanup)\`** zaroor lagao!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Optimizing Express throughput focuses on payload reduction, smart HTTP caching, and non-blocking streaming. Adding compression middleware above a 1KB threshold shrinks JSON payloads significantly — avoiding tiny payloads or pre-compressed binaries, and ideally offloading compression and static file delivery to Nginx or a CDN so the single-threaded Node Event Loop focuses strictly on API logic.

By default, Express computes weak ETags on responses, returning empty 304 Not Modified answers automatically when a client's If-None-Match header matches unchanged payloads. Pairing ETag validation with explicit Cache-Control policies — immutable public long-term headers for fingerprinted static builds versus 'private, no-store' on authenticated endpoints — prevents both redundant data transfer and accidental CDN cross-user leakage.

For massive datasets like 100k-row CSV reports, assembling responses in memory risks heap exhaustion; instead, I set Content-Disposition headers and pipe database cursor streams through transform streams straight into 'res' using stream/promises.pipeline() for automatic backpressure. Similarly, when implementing Server-Sent Events for live feeds or AI token streaming, I configure compression skip-filters to bypass buffering, flush response headers immediately, and attach req.on('close') listeners to abort upstream AI or database streams cleanly whenever browser clients disconnect prematurely."`,
    codeExample: `import type { Request, Response } from 'express';

// 1. Safe Compression Filter: Skip Server-Sent Events (SSE) so live tokens flush immediately!
function shouldCompressResponse(req: Partial<Request>, res: Partial<Response>): boolean {
  if (req.headers?.['accept'] === 'text/event-stream') return false;
  return String(res.getHeader?.('Content-Type') ?? '').includes('json');
}

// Input: Compare SSE token stream request vs normal JSON API response
const sseCompress = shouldCompressResponse({ headers: { accept: 'text/event-stream' } }, {});
const jsonCompress = shouldCompressResponse({ headers: {} }, { getHeader: () => 'application/json' });

console.log({ sseCompress, jsonCompress });
// Output: { sseCompress: false, jsonCompress: true } (SSE bypasses gzip buffer; JSON compresses cleanly!)`,
    diagramImage: 'images/express-09-performance-caching-streaming.svg',
    diagramCaption:
      'Selective Compression & Proxy Offloading, Weak ETag 304 + Private Cache-Control & Streaming CSV / SSE Lifecycle.',
    tags: ['Express.js', 'Performance', 'ETag', 'SSE', 'Streaming', 'Compression'],
    updatedAt: '2026-11-28',
    createdAt: 1764210200000,
  },
  {
    id: 'blog-express-10-clean-arch-supertest',
    title: '10. Clean Feature Architecture, /live vs /ready Health Probes & Supertest',
    course: 'Express.js',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Feature-based Route -> Controller -> Pure Service -> Repository layers, Kubernetes /health/live vs /health/ready + SIGTERM shutdown, Swagger/OpenAPI & Supertest.',
    theoryDefinition:
      'Production Express codebases scale cleanly through feature-sliced layering (Routes handling paths/middleware, Controllers extracting DTOs and formatting HTTP responses, pure Domain Services completely decoupled from Express req/res objects, and Repositories encapsulating SQL/ORM access). Operational reliability splits /health/live (process responsiveness) from /health/ready (database/Redis connectivity and graceful shutdown flags), while Vitest + Supertest exercise full router, validation, auth, and error chains cleanly against exported app factories without network port conflicts.',
    hinglishContent: `Chhote Express tutorials me saara SQL aur business logic \`routes.ts\` ke andar hi likh dete hain — lekin 30 developers ki team jab ek saath kaam karti hai tab **Clean Layered Architecture**, **Health Probes**, aur **Supertest Integration Testing** codebase ko maintainable rakhti hai!

Diagram ke 3 pillars ko depth me samjhein:

1. **Feature-Sliced Layered Architecture (\`Route -> Controller -> Service -> Repository\`):**
Domain ke hisaab se folders banao (\`src/modules/orders/\`):
- **\`orders.routes.ts\`:** URL paths, auth middleware (\`requireAuth\`), aur Zod \`validate()\` attach karta hai.
- **\`orders.controller.ts\`:** Validated inputs extract karta hai, Service call karta hai, aur proper HTTP status (\`201 Created\`, \`res.json\`) return karta hai.
- **\`orders.service.ts\`:** **100% Framework-Agnostic Pure TypeScript!** Isme kabhi Express ke \`req\` ya \`res\` objects pass mat karo — isse aap business rules bina HTTP mock kiye unit-test aur CLI/Queue workers me reuse kar sakte ho!
- **\`orders.repo.ts\`:** Clean Postgres / Prisma / Drizzle DB queries.

2. **Kubernetes Probes (\`/health/live\` vs \`/health/ready\`):**
- **\`GET /health/live\`:** Sirf check karta hai Event Loop zinda hai ya nahi -> instant \`200 OK\` (yahan har 5s par DB query mat chalao warna DB freeze par K8s saare pods restart loop me daal dega!).
- **\`GET /health/ready\`:** \`SELECT 1\`, Redis \`PING\`, aur \`!isShuttingDown\` check karta hai! Deploy stop (\`SIGTERM\`) aate hi flag flip hokar \`503\` deta hai -> Load Balancer turant traffic rok kar \`server.close()\` ko safe drain karne deta hai! (Plus Pino-HTTP logs me \`/health\` spam skip karo).

3. **Supertest HTTP Integration Testing & OpenAPI Docs:**
Kyunki humne Topic 01 me \`createApp()\` ko \`app.listen()\` se cleanly alag rakha tha, ab Vitest + **Supertest** seedhe \`await request(app).post('/api/orders').send(dto)\` chala kar **poore middleware stack** (Zod 400 validation, RBAC 401/403 permissions, idempotent 201 create flow, 404 fallback, aur sanitized 500 error handler) ko blazing fast parallel tests me verify karta hai — bina kisi port-binding crash ke! Aur Zod schemas se automated **Swagger / OpenAPI 3.1** live documentation generate kar sakte hain.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"As Express codebases grow across teams, I organize modules by domain feature — separating responsibilities strictly across Routes, Controllers, pure Services, and Repositories. Routes declare HTTP paths, auth guards, and Zod validation middlewares; Controllers translate request inputs and shape HTTP status responses; Services contain pure domain logic completely decoupled from Express req and res types for effortless unit testing and background-worker reuse; and Repositories encapsulate database queries.

For containerized production deployments, I expose two distinct health endpoints: a lightweight GET /health/live probe verifying Event Loop responsiveness without hitting external databases so temporary DB blips don't trigger cascading pod restarts, paired with GET /health/ready checking PostgreSQL and Redis connectivity plus an in-flight shutdown flag that flips immediately to 503 on SIGTERM while server.close() drains active requests cleanly.

Finally, because createApp() constructs and exports the configured Express instance independently of server.listen(), Vitest and Supertest integration suites execute directly against the full middleware stack, Zod validation rules, JWT authentication guards, and centralized error handler in milliseconds without port binding collisions, while shared Zod route schemas automatically generate live OpenAPI/Swagger documentation synced cleanly across client teams and environments."`,
    codeExample: `import express, { type Request, type Response } from 'express';

// Feature Readiness Probe State decoupling /live (Event Loop) vs /ready (DB + Shutdown)
let isShuttingDown = false;
const isDbHealthy = async () => true;

const healthRouter = express.Router();
healthRouter.get('/live', (_req: Request, res: Response) => res.status(200).json({ alive: true }));
healthRouter.get('/ready', async (_req: Request, res: Response) => {
  const ready = !isShuttingDown && (await isDbHealthy());
  return res.status(ready ? 200 : 503).json({ ready });
});

// Input: Simulate SIGTERM setting isShuttingDown = true right before K8s drains sockets
isShuttingDown = true;
void (async () => {
  const readyNow = !isShuttingDown && (await isDbHealthy());
  console.log({ healthRouterMounted: healthRouter.stack.length, readyAfterSigterm: readyNow, statusCode: readyNow ? 200 : 503 });
})();
// Output: { healthRouterMounted: 2, readyAfterSigterm: false, statusCode: 503 }`,
    diagramImage: 'images/express-10-clean-arch-supertest.svg',
    diagramCaption:
      'Feature-Sliced Layering (Route -> Controller -> Pure Service -> Repo), /live vs /ready Probes & Supertest App Factory.',
    tags: ['Express.js', 'Clean Architecture', 'Supertest', 'Health Check', 'OpenAPI'],
    updatedAt: '2026-11-28',
    createdAt: 1764210100000,
  },
];
