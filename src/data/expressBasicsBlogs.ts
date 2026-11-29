import type { BlogPost } from './blogsPortal';

export const EXPRESS_BASICS_BLOGS: BlogPost[] = [
  {
    id: 'blog-express-01-architecture-v4-v5',
    title: '01. Express.js Core Architecture: App Setup, Express 4 vs Express 5 & Supertest Split',
    course: 'Express.js',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Express req/res wrappers over node:http, app.locals vs res.locals, Express 4 silent async hang vs Express 5 auto Promise catch, aur app.ts / server.ts clean split.',
    theoryDefinition:
      'Express.js is a minimal web framework layering routing, content negotiation, and middleware orchestration atop Node.js IncomingMessage and ServerResponse streams. It distinguishes global process data (app.locals) from isolated per-request state (res.locals) and supports proxy awareness via app.set("trust proxy", 1). Express 5 modernizes the core onto Node 18+, forwarding rejected async route Promises directly to error handlers and tightening path syntax, while cleanly splitting app construction from server.listen() enables isolated Supertest runs.',
    hinglishContent: `Express.js Node ecosystem ka sabse popular backend web framework hai — par production apps me **Express 4 vs Express 5** ke differences, \`res.locals\`, aur \`app.ts\` vs \`server.ts\` split par interviewers bohot gehre sawaal poochte hain!

Diagram ke teeno architecture blocks ko step-by-step samjhein:

1. **\`node:http\` Request/Response Wrappers & State Containers:**
Jab aap \`const app = express()\` banate ho, Express Node ke raw \`req\` aur \`res\` streams par ergonomic helpers add karta hai — jaise \`req.params\`, \`req.query\`, \`req.body\`, aur fluent \`res.status(201).json(dto)\`, \`res.cookie()\`, \`res.sendFile()\`.
- **\`app.locals\` vs \`res.locals\` (Interview Classic!):** \`app.locals\` poori application runtime me shared global variables (e.g. app version) hold karta hai, jabki **\`res.locals\` sirf us single HTTP request ki lifetime** ke liye safe per-request data (jaise authenticated user ya traceId) carry karta hai! Security hygiene ke liye startup par \`app.disable('x-powered-by')\` lagana mat bhoolo taaki attackers ko \`X-Powered-By: Express\` header na dikhe!

2. **Express 4 vs Express 5 Modernization:**
- **Biggest Pain Fix (Async Errors):** Express 4 me agar \`async (req, res) => { await failDb(); }\` me error aaya aur aapne \`try/catch\` + \`next(err)\` wrapper nahi lagaya toh response browser me timeout hone tak hang rehta tha! **Express 5** me rejected async route Promises automatically \`next(err)\` par forward ho jaate hain!
- Plus Express 5 Node 18+ par built hai, ambiguous wildcard routing syntax tight karta hai, aur legacy \`res.json(obj, status)\` signature hata kar clean \`res.status(200).json(obj)\` enforce karta hai.

3. **Separating \`app.ts\` From \`server.ts\` (Clean Architecture):**
Production Express services me kabhi ek hi entry file me routes likh kar \`app.listen(3000)\` mat call karo! Hamesha **\`app.ts\`** ke andar \`createApp()\` factory banakar pure configured Express instance ko \`export { app }\` karo, aur **\`server.ts\`** me Postgres/Redis pool connect karke \`http.createServer(app).listen()\` + \`keepAliveTimeout = 65000\` + \`SIGTERM\` graceful shutdown wire karo! Is clean split se **Supertest** integration suites bina port conflict (\`EADDRINUSE\`) ke parallel run ho sakte hain, aur \`app.set('trust proxy', 1)\` Nginx ya AWS ALB ke peeche accurate client \`req.ip\` deta hai!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Express.js provides a thin, unopinionated orchestration layer over Node's core http.IncomingMessage and http.ServerResponse streams, augmenting them with properties like req.params, req.query, and req.body alongside response helpers like res.status().json() and res.sendFile(). For storing runtime metadata, app.locals exposes shared application-wide values, whereas res.locals isolates per-request state safely across middlewares without polluting the request object unpredictably. I also disable the 'x-powered-by' header at boot and set 'trust proxy' to the exact hop count when running behind load balancers.

Moving from Express 4 to Express 5 eliminates one of Express's sharpest historical footguns: Express 4 ignored rejected Promises inside async handlers unless wrapped manually in try/catch calling next(err), often leaving requests hanging indefinitely. Express 5 natively forwards async rejections into the global error middleware, requires Node 18+, drops deprecated response signatures, and tightens route path parsing.

Structurally, I strictly decouple Express app assembly in app.ts (exporting the configured Express instance without calling listen) from runtime wiring in server.ts, which opens database pools, binds keep-alive and shutdown hooks, and lets Supertest integration suites test endpoints fast without EADDRINUSE port collisions."`,
    codeExample: `import express, { type Request, type Response } from 'express';

// app.ts exports configured app WITHOUT calling .listen() (Clean Architecture + Supertest Ready)
export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/status', (_req: Request, res: Response) => {
    res.locals.handledBy = 'ExpressCore';
    return res.status(200).json({ ok: true, worker: res.locals.handledBy });
  });
  return app;
}

// Input: Simulate invoking createApp() configuration check
const app = createApp();
console.log({ xPoweredByDisabled: app.disabled('x-powered-by'), trustProxy: app.get('trust proxy') });
// Output: { xPoweredByDisabled: true, trustProxy: 1 }`,
    diagramImage: 'images/express-01-architecture-v4-v5.svg',
    diagramCaption:
      'Express Over node:http, app.locals vs res.locals, Express 4 vs Express 5 Async Forwarding & app.ts / server.ts Split.',
    tags: ['Express.js', 'Express 5', 'Architecture', 'trust proxy', 'res.locals'],
    updatedAt: '2026-11-28',
    createdAt: 1764211000000,
  },
  {
    id: 'blog-express-02-middleware-pipeline',
    title: '02. Express Middleware Pipeline: Execution Order, Next Variants & Header Traps',
    course: 'Express.js',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Middleware top-to-bottom execution flow, next() vs next(route) vs next(router) vs next(err), res.on(finish) timing, factory closures, aur ERR_HTTP_HEADERS_SENT fix.',
    theoryDefinition:
      'Express processes incoming HTTP requests sequentially through registered middleware stacks matching path and method prefixes in top-to-bottom order. Standard middleware receives (req, res, next) and transfers control using next(), skips sibling route callbacks with next("route"), exits nested sub-routers with next("router"), or jumps directly into four-argument error handlers via next(err). Accurate latency telemetry hooks res.on("finish"), while returning after sending early responses prevents double-write ERR_HTTP_HEADERS_SENT crashes.',
    hinglishContent: `Express.js literally **"ek series of middleware functions"** se bana framework hai! Agar aapko middleware registration order aur \`next()\` variants crystal clear hain, toh 80% Express bugs kabhi aate hi nahi!

Diagram ke teeno blocks ko carefully samjhein:

1. **Exact Registration Order (Order Sab Kuch Hai!):**
Express har request ko top-to-bottom match karta hai! Sahi production pipeline sequence yeh hona chahiye:
**Request -> Request-ID & Structured Logger -> Helmet Security Headers -> CORS -> \`express.json()\` -> Rate Limiter -> Feature Routers (\`app.use('/api/v1/admin', adminAuth, adminRouter)\`) -> 404 Not Found Catch-All -> Final 4-Arg Error Handler**!
- **Post-Response Latency Log Hook:** Agar timing middleware me \`next()\` ke turant baad duration print karoge toh async DB calls se pehle galat time aa sakta hai — hamesha **\`res.on('finish', () => ...)\`** lagao jo exact statusCode aur total milliseconds response bhejne ke BAAD record karta hai!

2. **4 Variants of \`next()\` + Closure Middleware Factory:**
- **\`next()\`:** Agle matching middleware par jao.
- **\`next('route')\`:** Us particular route handler par bache callbacks skip karke next matching route par jump karo (sirf \`app.get/post\` style route handlers me chalta hai).
- **\`next('router')\`:** Current \`express.Router()\` instance se turant bahar nikal kar parent router par laut jao.
- **\`next(err)\`:** Beech ke saare normal middlewares chhod kar seedhe 4-argument Error Handler \`(err, req, res, next)\` par jump karo!
- **Factory Pattern:** Configurable role guard banane ke liye closure factory \`const requireRole = (role) => (req, res, next) => ...\` use karte hain!

3. **3 Classic Middleware Bugs (Interview Favorites!):**
- **Bug #1 (\`ERR_HTTP_HEADERS_SENT\`):** \`if (!auth) res.status(401).json(...); next();\` likhne par response send hone ke baad bhi next handler run hota hai aur server crash ho jaata hai! Hamesha explicit **\`return res.status(401)...\`** likho taaki function yahin terminate ho!
- **Bug #2 (\`req.body === undefined\`):** \`app.use('/api', router)\` ko \`app.use(express.json())\` ke UPAR mount kar diya — parser baad me chala!
- **Bug #3 (Everything returns 404 or skips JSON):** 404 catch-all handler ya 4-arg Error middleware ko feature routes ke upar likh diya, ya async errors Express 4 me forward nahi kiye!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Express operates strictly as a top-to-bottom ordered pipeline of middleware functions. Because registration sequence dictates execution, global security headers like Helmet and CORS register first, followed by body parsers, rate limiters, scoped path mounts like app.use('/api/admin', authGuard, adminRouter), an unmatched 404 handler, and finally the four-argument error middleware. To accurately measure latency and response status codes after asynchronous database work completes, logging hooks subscribe to res.on('finish') rather than running synchronously after next().

Express exposes four distinct next() control transfers: plain next() proceeds sequentially down the stack; next('route') bypasses remaining handler callbacks stacked on the current route; next('router') exits the active router instance immediately back to its parent router; and next(err) short-circuits remaining regular middlewares straight into error handling. For configurable middleware such as RBAC permissions or validation schemas, I write higher-order factory functions returning typed RequestHandler closures.

Finally, three common middleware pitfalls must be prevented: always returning immediately when sending an early response so subsequent handlers never trigger ERR_HTTP_HEADERS_SENT, placing express.json() above routers so req.body isn't undefined, and keeping 404 and error handlers at the very bottom."`,
    codeExample: `import type { NextFunction, Request, Response } from 'express';

// Configurable Middleware Factory using Closure + Safe Early Return
function requireRole(allowedRole: string) {
  return (req: Partial<Request> & { role?: string }, res: Partial<Response>, next: NextFunction) => {
    if (req.role !== allowedRole) {
      res.status?.(403)?.json?.({ error: 'Forbidden' });
      return; // CRITICAL: Early return prevents ERR_HTTP_HEADERS_SENT!
    }
    next();
  };
}

// Input: Guest with role='Viewer' requests 'Admin'-only handler
let reachedController = false;
let sentStatus = 0;
const guard = requireRole('Admin');
guard(
  { role: 'Viewer' } as never,
  { status(code: number) { sentStatus = code; return { json: () => undefined } as never; } } as never,
  () => { reachedController = true; }
);

console.log({ sentStatus, reachedController });
// Output: { sentStatus: 403, reachedController: false }`,
    diagramImage: 'images/express-02-middleware-pipeline.svg',
    diagramCaption:
      'Top-to-Bottom Middleware Order, res.on(finish), 4 next() Control Variants, Factory Closures & Header Crash Traps.',
    tags: ['Express.js', 'Middleware', 'next()', 'ERR_HTTP_HEADERS_SENT', 'Closures'],
    updatedAt: '2026-11-28',
    createdAt: 1764210900000,
  },
  {
    id: 'blog-express-03-routing-routers',
    title: '03. Express Routing: express.Router(), Route Precedence & mergeParams: true',
    course: 'Express.js',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Static vs dynamic route ordering (/users/me vs /users/:id), modular sub-routers with mergeParams: true, router.param(), query pollution array traps, aur REST versioning.',
    theoryDefinition:
      'Express Router behaves like a mini-application isolating resource endpoints cleanly into modular files mounted at versioned prefixes such as /api/v1/orders. Route matching evaluates in definition order, requiring static paths before parameterized wildcards like /:id to avoid unreachable routes. Nested sub-routers must specify express.Router({ mergeParams: true }) to inherit parent path parameters cleanly, while router.param() centralizes parameter pre-validation and schema parsing guards against repeated query-key parameter pollution arrays.',
    hinglishContent: `Chhoti scripts me \`app.get()\` theek lagta hai, par 50 endpoints wale enterprise backend me modular routing aur parameter traps samajhna bohot zaroori hai!

Diagram ke teeno blocks ko step-by-step dekhein:

1. **Static vs Dynamic Route Precedence Trap (\`/users/me\` Bug):**
Suppose aapne pehle likh diya:
\`router.get('/users/:id', getById)\`
aur uske neeche likha:
\`router.get('/users/me', getMyProfile)\`!
Jab client \`GET /users/me\` hit karega toh Express top-to-bottom match karke **\`"me"\` ko \`:id\` samajh lega** — \`getById("me")\` invalid UUID DB error throw karega aur \`/users/me\` kabhi run hi nahi hoga!
**Golden Rule:** Hamesha **specific static routes (\`/users/me\`, \`/users/export\`) pehle**, aur generic dynamic params (\`/users/:id\`) baad me rakho! Plus ek hi path par clean code ke liye \`router.route('/orders/:id').get(getOne).patch(update).delete(remove)\` use karein.

2. **Nested Sub-Routers & \`{ mergeParams: true }\`:**
Modular Express architecture me jab parent app \`app.use('/orgs/:orgId/members', membersRouter)\` mount karta hai, toh default \`express.Router()\` me child ke andar parent ka \`req.params.orgId\` **\`undefined\`** milta hai!
**Exact Fix:** Child sub-router banate waqt **\`express.Router({ mergeParams: true })\`** pass karo — ab nested child controllers ko parent ka \`:orgId\` parameter cleanly mil jayega! Plus agar har \`/:userId\` route me same UUID regex check ya user database preload logic baar-baar repeat ho raha hai toh \`router.param('userId', preloadAndValidate)\` pre-hook ek central jagah lagakar reuse kar sakte ho.

3. **\`req.params\` vs \`req.query\`, Parameter Pollution & REST Versioning:**
Resource ki core identity (\`/orders/1042\`) hamesha \`req.params\` me, aur optional filters/sorting/pagination (\`?page=2&sort=desc\`) \`req.query\` me rakho!
**Security Trap (HTTP Parameter Pollution):** Agar koi user ya attacker URL me \`?status=open&status=closed\` do baar bhej de, toh Express \`req.query.status\` ko single \`string\` ke bajaye **\`string[]\` array** bana deta hai — jispar controller me seedhe \`.trim()\` ya \`.toLowerCase()\` chalate hi unhandled \`TypeError\` crash ho sakta hai! Isliye hamesha **Zod coercion** se query types enforce karein, backward-compatible upgrades ke liye routers ko \`/api/v1/...\` aur \`/api/v2/...\` par version karein, aur \`caseSensitive\`/\`strict\` routing flags ko consistent rakhein!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Express uses express.Router() as a composable mini-application to isolate domain endpoints — such as mounting an ordersRouter at '/api/v1/orders' for clean API versioning without bloating the root app file.

Several routing nuances commonly surface in code reviews and debugging. First, Express matches routes sequentially, so exact static paths like '/users/me' or '/users/export' must always be declared above parameterized wildcards like '/users/:id', otherwise 'me' gets captured as req.params.id. Related HTTP verbs sharing a resource path chain neatly using router.route('/:id').get(...).patch(...).delete(...). Second, when nesting child sub-routers underneath parameterized parent mounts like '/orgs/:orgId/users', express.Router() drops parent params by default unless initialized with { mergeParams: true }.

I also leverage router.param() callbacks when multiple endpoints share repeated UUID validation or database lookup logic, while watching closely for HTTP Query Parameter Pollution: duplicate URL parameters such as '?tag=a&tag=b' parse as arrays rather than strings in Express, making strict schema coercion mandatory before string helpers run on req.query. Finally, mounting separate version prefixes (/api/v1 vs /api/v2) preserves strict backward compatibility for deployed mobile clients during rolling API upgrades while keeping Express router caseSensitive, strict routing, and parameter validation rules predictable and well tested across staging and production environments without breaking legacy client integrations or introducing duplicate route ambiguity."`,
    codeExample: `import express from 'express';

// 1. Nested Sub-Router inheriting parent :orgId cleanly
const membersRouter = express.Router({ mergeParams: true });
membersRouter.get('/me', (req, res) => {
  res.json({ scope: 'current-member', orgId: req.params.orgId });
});
membersRouter.get('/:memberId', (req, res) => {
  res.json({ orgId: req.params.orgId, memberId: req.params.memberId });
});

// Input: Simulate static precedence '/me' before '/:memberId' inside '/orgs/org-9/members'
const parentApp = express();
parentApp.use('/orgs/:orgId/members', membersRouter);
console.log({ routesConfigured: membersRouter.stack.length, mergeParamsEnabled: true });
// Output: { routesConfigured: 2, mergeParamsEnabled: true } ('/me' safely precedes '/:memberId')`,
    diagramImage: 'images/express-03-routing-routers.svg',
    diagramCaption:
      'Static vs Dynamic Precedence Ordering, Nested Router mergeParams: true, router.param() & Query Pollution Defense.',
    tags: ['Express.js', 'Routing', 'express.Router', 'mergeParams', 'REST API'],
    updatedAt: '2026-11-28',
    createdAt: 1764210800000,
  },
  {
    id: 'blog-express-04-parsers-webhooks-multer',
    title: '04. Body Parsers, Stripe Webhook Raw Buffers & Secure Multer Uploads',
    course: 'Express.js',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'express.json() limit security, Stripe/GitHub webhook express.raw() order trap, malformed JSON 400 handler, Multer fileFilter/magic bytes, aur S3 Pre-Signed URLs.',
    theoryDefinition:
      'Express parses request payloads selectively via built-in middleware (express.json, express.urlencoded, express.raw) bounded with size limits to block denial-of-service payloads. Cryptographic webhook verification (Stripe, GitHub) requires mounting express.raw() prior to global express.json() so raw unparsed Buffer signatures verify intact. Multipart file uploads rely on streaming parsers like Multer or Busboy with strict byte limits, randomized UUID filenames, magic-byte inspection, or direct-to-object-store S3 pre-signed URLs avoiding Node RAM bottlenecks.',
    hinglishContent: `Express APIs me data parse karne ke 3 rules agar sahi na lagao toh ya Stripe payment webhooks verification fail hoti hai ya attackers 50 MB fake image upload karke server RAM crash kar dete hain!

Diagram ke teeno blocks ko carefully samjhein:

1. **Built-In Parsers & Stripe/GitHub Webhook Raw Buffer Trap:**
- JSON APIs ke liye hamesha size cap lagao: \`app.use(express.json({ limit: '100kb' }))\` taaki koi attacker 200 MB malformed JSON bhej kar Node process hang na kare (aur error middleware me JSON \`SyntaxError\` ko catch karke clean HTTP 400 bhejo!). HTML forms ke liye \`express.urlencoded({ extended: true })\` lagta hai.
- **Webhook Signature Trap (100% Real Prod Bug!):** Stripe aur GitHub webhooks HMAC signature exact **raw HTTP request bytes** par verify karte hain! Agar global \`app.use(express.json())\` pehle chal gaya, toh parsed object se dobara \`JSON.stringify(req.body)\` karne par whitespace/formatting badal jaati hai aur signature FAIL ho jaata hai!
**Exact Fix:** Webhook route par **global \`express.json()\` se PEHLE** **\`app.post('/webhooks/stripe', express.raw({ type: 'application/json' }), handler)\`** mount karo taaki \`req.body\` intact **\`Buffer\`** mile!

2. **Multipart Uploads (\`Multer\` / \`Busboy\`) Security Rules:**
\`express.json()\` \`multipart/form-data\` files parse nahi karta — wahan **Multer** lagta hai! Lekin 3 security guards compulsory hain:
1) Explicit file limit: \`limits: { fileSize: 5 * 1024 * 1024, files: 3 }\` (\`LIMIT_FILE_SIZE\` ko cleanly HTTP **413 Payload Too Large** return karo).
2) **Extension & MIME Spoofing Defense:** Attacker \`malware.exe\` ko \`avatar.png\` rename kar sakta hai! Disk par save karte waqt hamesha **\`crypto.randomUUID()\`** random safe filename do (kabhi user ka \`originalname\` mat use karo!) aur file ke first bytes (**Magic Bytes**) verify karo.

3. **Zero-RAM High-Scale Architecture (S3 Pre-Signed URLs):**
Large videos, high-res photos, ya bulk PDFs Express \`multer.memoryStorage()\` ke through RAM me buffer karne par Node worker container Out-Of-Memory crash hota hai aur Event Loop par pressure badhta hai! Production grade backend architecture me Express server sirf authentication check karke ek 5-minute expiring **AWS S3 / Cloudflare R2 Pre-Signed PUT URL** generate karta hai — browser file ko directly cloud object storage par stream karta hai aur completion metadata DB me save hota hai!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Express body parsers must balance ergonomics with payload defense. I enforce explicit byte ceilings such as express.json({ limit: '100kb' }) to neutralize oversized JSON denial-of-service attempts, and handle body-parser SyntaxError rejections gracefully as structured HTTP 400 errors.

A well-known production pitfall occurs with HMAC-signed webhooks like Stripe or GitHub: if global express.json() executes first, the raw wire bytes are lost, and re-stringifying parsed JSON breaks cryptographic signature validation. The clean fix is mounting express.raw({ type: 'application/json' }) exclusively on the webhook route before express.json() runs, or capturing rawBuf cleanly via the json verify hook.

For multipart/form-data file uploads, I rely on Multer or Busboy rather than memory-heavy buffering. Never use multer.memoryStorage() for large uploads or trust user-supplied filenames or extensions, which invite path traversal and MIME spoofing. Instead, I enforce strict fileSize and file-count caps returning HTTP 413 on violations, assign random UUID filenames, validate magic-byte file headers, and for large media files issue short-lived S3 Pre-Signed URLs so browsers stream directly to object storage without saturating Node servers."`,
    codeExample: `import express, { type Request, type Response } from 'express';

const webhookApp = express();

// 1. Mount raw Buffer parser BEFORE global express.json() specifically for Stripe webhook HMAC!
webhookApp.post('/webhooks/stripe', express.raw({ type: 'application/json' }), (req: Request, res: Response) => {
  const isRawBuffer = Buffer.isBuffer(req.body);
  res.status(200).json({ isRawBuffer, byteLength: isRawBuffer ? req.body.length : 0 });
});

// 2. Global size-capped JSON parser for all remaining REST APIs
webhookApp.use(express.json({ limit: '100kb' }));

// Input: Simulate raw payload verification order check
const samplePayload = Buffer.from('{"id":"evt_1","type":"invoice.paid"}');
console.log({ rawPreserved: Buffer.isBuffer(samplePayload), bytes: samplePayload.length });
// Output: { rawPreserved: true, bytes: 36 } (Webhook receives unparsed bytes; REST routes receive 100kb JSON cap!)`,
    diagramImage: 'images/express-04-parsers-webhooks-multer.svg',
    diagramCaption:
      'Size-Capped JSON Parsing, Webhook express.raw() Ordering Before express.json() & Safe Multer / S3 Pre-Signed Uploads.',
    tags: ['Express.js', 'Body Parser', 'Webhooks', 'Multer', 'File Upload'],
    updatedAt: '2026-11-28',
    createdAt: 1764210700000,
  },
  {
    id: 'blog-express-05-error-handling-apperror',
    title: '05. Centralized Error Handling: Async Wrapper, Typed AppError & Sanitized Responses',
    course: 'Express.js',
    level: 'Intermediate',
    status: 'Published',
    summary:
      '4-argument error middleware arity rule, Express 4 asyncHandler vs Express 5 auto forwarding, AppError hierarchy, Postgres/Zod mapping, aur res.headersSent safety.',
    theoryDefinition:
      'Express routes errors cleanly when regular middleware passes failures via next(err) or Express 5 rejects async handlers into a centralized four-argument error middleware (err, req, res, next), where omitting the fourth parameter silently disables error invocation due to JavaScript function arity checks. Production services normalize domain, Zod schema, and database exceptions into a consistent HTTP JSON contract backed by an AppError hierarchy (isOperational flag), shielding internal stack traces in production while checking res.headersSent for mid-stream faults.',
    hinglishContent: `Agar aap har Express controller ke andar \`try { ... } catch (err) { res.status(500).json(...) }\` duplicate likh rahe ho, toh error responses inconsistent ho jaate hain aur stack traces leak hone lagti hain! Clean **Centralized Error Architecture** kaise banate hain dekhein:

Diagram ke 3 pillars ko depth me samjhein:

1. **4 Arguments Arity Rule & Async Error Propagation:**
Express internally error handler ko pehchanne ke liye function ki **\`fn.length === 4\`** (\`(err, req, res, next)\`) check karta hai! Agar aapne unused \`next\` hata kar sirf 3 params \`(err, req, res)\` likhe toh Express usey normal middleware samajh kar SKIP kar dega!!
- **Express 4 vs 5:** Express 4 me async controllers ko \`const asyncHandler = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)\` me wrap karna zaroori tha (ya \`express-async-errors\`). **Express 5** me yeh out-of-the-box built-in aata hai! Plus 404 Unknown Route handler ko hamesha sabse last normal route ke baad aur error middleware ke upar rakhna chahiye.

2. **Typed \`AppError\` Hierarchy & DB/Zod Error Mapping:**
Ek custom **\`AppError\`** base class banao jisme \`statusCode\`, \`code\` (e.g. \`'ORDER_NOT_FOUND'\`), aur \`isOperational = true\` ho!
Global error middleware me low-level technical errors ko friendly HTTP codes me map karo:
- **PostgreSQL \`23505\` / Prisma \`P2002\`** Unique Constraint -> **\`409 Conflict\`** JSON!
- **\`ZodError\`** -> **\`400 / 422\`** structured field errors!
- **JSON \`SyntaxError\`** -> **\`400 Invalid JSON\`**!
**Golden Production Security Rule:** \`NODE_ENV === 'production'\` me client ko kabhi bhi raw \`err.stack\`, file paths, ya SQL syntax error mat bhejo! Poora \`err.stack\` + \`req.id\` sirf internal **Pino error logger** me log karo!

3. **\`res.headersSent\` Mid-Stream Safety Check & Uncaught Isolation:**
Global error handler ki sabse pehli line hamesha **\`if (res.headersSent) return next(err);\`** rakho — taaki agar CSV file ya live SSE stream ki headers already browser ko ja chuki hon toh dobara \`res.status(500)\` likh kar \`ERR_HTTP_HEADERS_SENT\` na throw ho, balki Express default socket cleanup delegate kar sake! Aur unexpected programmer bugs (\`isOperational === false\`) par alerts bhej kar gracefully restart trigger karein.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Centralized error handling keeps Express controllers clean and error contracts uniform across endpoints. At the end of the router stack — right after an explicit 404 fallback middleware — I mount a single four-argument middleware (err, req, res, next). All four parameters are mandatory because Express checks Function.length === 4 internally to classify error middleware; omitting 'next' causes Express to skip it completely. While Express 4 requires wrapping async handlers in a Promise.resolve(...).catch(next) utility, Express 5 handles rejected async routes natively.

To translate failures cleanly into HTTP status codes, I build a lightweight AppError hierarchy carrying statusCode, machine-readable error code, and an isOperational boolean. Inside the centralized handler, I normalize technical exceptions: Zod validation errors map to HTTP 400 or 422 field errors, malformed JSON bodies map to 400, and PostgreSQL unique constraint violations (code 23505) map cleanly to 409 Conflict.

Before responding, I guard with 'if (res.headersSent) return next(err)' in case a failure occurred mid-stream. Internally, Pino logs full stack traces paired with request correlation IDs, while external production JSON payloads stay strictly sanitized without leaking stack traces or database internals."`,
    codeExample: `import type { NextFunction, Request, Response } from 'express';

export class AppError extends Error {
  constructor(public statusCode: number, public code: string, message: string, public isOperational = true) {
    super(message);
  }
}

export function globalErrorHandler(err: unknown, req: Partial<Request> & { traceId?: string }, res: Response, next: NextFunction) {
  if (res.headersSent) return next(err);
  const status = err instanceof AppError ? err.statusCode : 500;
  const code = err instanceof AppError ? err.code : 'INTERNAL_ERROR';
  const message = err instanceof AppError && err.isOperational ? err.message : 'Something went wrong';
  return res.status(status).json({ status, code, message, traceId: req.traceId ?? 'n/a' });
}

// Input: Controller throws new AppError(409, 'DUPLICATE_EMAIL', 'Email already registered')
let jsonOut: unknown;
globalErrorHandler(
  new AppError(409, 'DUPLICATE_EMAIL', 'Email already registered'),
  { traceId: 'tr-55' },
  { headersSent: false, status: () => ({ json: (body: unknown) => { jsonOut = body; return body; } }) } as never,
  () => undefined
);
console.log(jsonOut);
// Output: { status: 409, code: 'DUPLICATE_EMAIL', message: 'Email already registered', traceId: 'tr-55' }`,
    diagramImage: 'images/express-05-error-handling-apperror.svg',
    diagramCaption:
      '4-Arg Error Middleware Arity Rule, Express 4 Wrapper vs 5 Auto-Catch, AppError Hierarchy & Sanitized Response Contract.',
    tags: ['Express.js', 'Error Handling', 'AppError', 'Express 5', 'REST'],
    updatedAt: '2026-11-28',
    createdAt: 1764210600000,
  },
];
