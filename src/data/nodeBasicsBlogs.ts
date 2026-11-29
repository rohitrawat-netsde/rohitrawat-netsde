import type { BlogPost } from './blogsPortal';

export const NODE_BASICS_BLOGS: BlogPost[] = [
  {
    id: 'blog-node-01-architecture-eventloop',
    title: '01. Node.js Runtime Architecture: V8, libuv Thread Pool & Event Loop Phases',
    course: 'Node.js',
    level: 'Beginner',
    status: 'Published',
    summary:
      'V8 + libuv internal engine stack, OS kernel epoll/IOCP vs 4-thread libuv pool, 6 Event Loop phases, process.nextTick vs Promise priority, aur setImmediate trap.',
    theoryDefinition:
      'Node.js runs single-threaded JavaScript on Chrome V8 coupled via C++ bindings to libuv, which handles asynchronous non-blocking I/O. Network sockets use OS kernel event notification directly (epoll, kqueue, IOCP), while blocking system APIs like file I/O, DNS lookup, and heavy crypto offload to libuv worker threads (default UV_THREADPOOL_SIZE = 4). Execution loops cleanly through six deterministic phases while draining process.nextTick() and Promise microtask queues between transitions.',
    hinglishContent: `Node.js interviews ki shuruwat isi classic sawaal se hoti hai: **"Agar Node.js single-threaded hai, toh yeh ek saath 10,000 concurrent API requests kaise handle karta hai — aur kab hang ho jaata hai?"**

Diagram ke teeno blocks ko step-by-step samjhein:

1. **Internal Stack (V8 Engine + C++ Bindings + libuv):**
Jab aap \`node server.js\` chalate ho toh aapka JS code **V8 Engine** par single call-stack me chalta hai — par OS se files padhne ya network socket kholne ki power **C++ bindings** aur **\`libuv\`** library deti hain!

2. **OS Kernel Async vs \`libuv\` Thread Pool (Important Difference!):**
Log aksar bolte hain ki Node ke saare async kaam 4 threads me chalte hain — yeh **aadha sach** hai!
- **OS Kernel Async (Zero Thread Pool Cost):** TCP sockets, \`node:http\`, aur network traffic seedha OS kernel (\`epoll\` Linux par, \`kqueue\` Mac par, \`IOCP\` Windows par) handle karta hai — isliye 10,000 WebSockets bhi libuv pool fill nahi karte!
- **\`libuv\` Worker Thread Pool (Default \`UV_THREADPOOL_SIZE = 4\`, Max 1024):** File System (\`fs.readFile\`), \`dns.lookup()\`, \`crypto.pbkdf2\`, aur \`zlib\` compression in 4 threads me jaate hain! Heavy cryptographic load wale production servers me \`UV_THREADPOOL_SIZE=16\` set karna padta hai. **Danger:** Agar kisi ek route ne \`fs.readFileSync()\` ya \`while(true)\` CPU loop chala diya toh single main JS thread freeze ho kar poore server ki saari incoming requests block kar dega!

3. **6 Event Loop Phases & Microtask Priority:**
Event loop har tick me 6 phases ghoomta hai: **Timers (\`setTimeout\`) -> Pending Callbacks -> Idle/Prepare -> Poll (I/O callbacks) -> Check (\`setImmediate\`) -> Close Callbacks**!
Har sync stack aur phase step ke baad pehle **\`process.nextTick()\`** queue poori drain hoti hai, phir **\`Promise.then()\` / \`queueMicrotask()\`** drain hoti hai! (Warning: recursive \`process.nextTick\` I/O phases ko starve kar sakta hai!). Plus classic quiz rule: agar \`fs.readFile\` I/O callback ke andar \`setTimeout(fn, 0)\` aur \`setImmediate(fn)\` dono likho toh Poll phase ke baad agla phase **Check** aata hai — isliye **\`setImmediate\` hamesha pehle** chalta hai!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Node.js achieves high concurrency for I/O-bound workloads on a single main JavaScript thread by combining Chrome's V8 engine, C++ bindings, and the libuv asynchronous runtime.

Crucially, not all asynchronous operations touch the libuv thread pool. Network sockets and HTTP requests delegate directly to native OS kernel multiplexing mechanisms like epoll on Linux, kqueue on macOS, or IOCP on Windows without consuming worker threads. By contrast, non-async OS APIs such as filesystem reads, dns.lookup(), zlib compression, and crypto hashing offload onto the libuv thread pool — sized at four threads by default via UV_THREADPOOL_SIZE, which can be tuned for crypto-heavy workloads. Blocking the main thread with synchronous APIs like readFileSync or heavy CPU loops stalls every active client request.

The libuv Event Loop cycles through Timers, Pending Callbacks, Poll for new I/O events, Check for setImmediate callbacks, and Close cleanup phases. After the current synchronous stack finishes and between phases, Node drains high-priority microtask queues first — executing process.nextTick() callbacks before Promise microtasks. Within an I/O Poll callback, setImmediate always executes before setTimeout(0) because Check follows Poll directly."`,
    codeExample: `import fs from 'node:fs';

const order: string[] = [];

// Input: Schedule nextTick, Promise microtask, setTimeout(0), and setImmediate inside I/O callback
fs.readFile(new URL(import.meta.url), () => {
  setTimeout(() => order.push('4. setTimeout(0)'), 0);
  setImmediate(() => order.push('3. setImmediate (Check phase runs right after Poll!)'));
  Promise.resolve().then(() => order.push('2. Promise.then microtask'));
  process.nextTick(() => {
    order.push('1. process.nextTick (Highest microtask priority)');
    setTimeout(() => console.log('Execution Order:', order), 20);
  });
});

// Output:
// Execution Order: [
//   '1. process.nextTick (Highest microtask priority)',
//   '2. Promise.then microtask',
//   '3. setImmediate (Check phase runs right after Poll!)',
//   '4. setTimeout(0)'
// ]`,
    diagramImage: 'images/node-01-architecture-eventloop.svg',
    diagramCaption:
      'V8 + C++ Bindings + libuv Stack, OS Kernel Async vs Thread Pool & 6-Phase Event Loop with Microtask Priority.',
    tags: ['Node.js', 'Event Loop', 'libuv', 'V8', 'Microtasks'],
    updatedAt: '2026-11-28',
    createdAt: 1764210000000,
  },
  {
    id: 'blog-node-02-modules-cjs-esm',
    title: '02. Module Systems: CommonJS (require) vs ES Modules (ESM), package.json & SemVer',
    course: 'Node.js',
    level: 'Beginner',
    status: 'Published',
    summary:
      'CommonJS IIFE wrapper & require.cache vs ESM static tree-shaking + top-level await, Node 22 require(ESM), node: prefix security, package.json exports & npm ci.',
    theoryDefinition:
      'Node.js supports two module formats: dynamic synchronous CommonJS (wrapped inside a module function receiving exports, require, module, __filename, __dirname and cached per resolved path) and standardized static ES Modules (parsed asynchronously in three phases enabling bundler tree-shaking, live read-only bindings, and Top-Level Await). Node 20/22 add import.meta.dirname, conditional package.json "exports" entrypoints, "node:" core-module prefixes preventing typosquatting, and synchronous require(esm) interoperability.',
    hinglishContent: `Node.js projects me aaj bhi adhe packages CommonJS (\`require\`) me aur adhe modern ES Modules (\`import/export\`) me milte hain — dono ka internal loading behavior aur production traps samajhna har backend dev ke liye zaroori hai!

Diagram ke teeno comparison blocks ko carefully dekhein:

1. **CommonJS (\`.cjs\` / Classic Default):**
- **Synchronous Runtime Load:** \`require('./db')\` kisi \`if\` condition ke andar bhi chal sakta hai kyunki files execute hote waqt synchronously disk se padhi jaati hain!
- **Module Wrapper IIFE:** Node har CJS file ko execute karne se pehle internally wrap karta hai: \`(function(exports, require, module, __filename, __dirname) { ... })\` — isi wajah se aapko har file me \`__dirname\` magic variable milta hai!
- **Caching & Trap:** Pehli baar load hone par module **\`require.cache\`** me store ho jaata hai (singleton behavior!). Aur **Live Binding NAHI hoti:** primitive export copy hota hai (plus agar \`exports = myFn\` reassign kar diya toh \`module.exports\` se reference toot jaata hai!).

2. **ES Modules (\`.mjs\` ya \`"type": "module"\`):**
- **3-Phase Async Graph (Construction -> Instantiation -> Evaluation):** Pehle saari dependency tree static parse hoti hai — isi static structure ki wajah se **Tree-Shaking** aur **Top-Level \`await\`** possible hota hai!
- **Live Read-Only Bindings:** Exporter module me value increment ho toh importer ko bhi updated live value dikhti hai! Notice: relative imports me file extension (\`./math.js\`) dena zaroori hai, aur Node 20.11+ me \`__dirname\` ke bajaye clean **\`import.meta.dirname\`** milta hai!

3. **CJS <-> ESM Interop, \`node:\` Prefix & \`npm ci\`:**
- ESM module CJS ko seedhe \`import\` kar sakta hai, aur Node 22+ me ab CJS bhi non-async ESM modules ko direct \`require()\` kar sakta hai!
- Core modules hamesha **\`node:\` prefix** (\`import crypto from 'node:crypto'\`) ke saath import karo taaki malicious npm typosquat package kabhi hijack na kar sake! Library authors \`package.json\` ke **\`"exports"\`** map se internal private files chhupakar clean \`"./utils"\` entrypoints expose karte hain, aur CI/CD me lockfile-strict **\`npm ci\`** (rather than \`npm install\` with \`^\` SemVer drift) lagate hain.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Node.js resolves code using either CommonJS or ES Modules. CommonJS loads modules synchronously at runtime by wrapping each file inside a module wrapper function providing exports, require, module, __filename, and __dirname, caching resolved exports in require.cache and copying values without live bindings. ES Modules load asynchronously across construction, instantiation, and evaluation phases, establishing live read-only bindings and static AST graphs that enable bundler tree-shaking and Top-Level Await — with modern Node 20.11+ providing import.meta.dirname natively.

When migrating libraries or building dual-format packages, I configure conditional 'exports' fields inside package.json to restrict private subpaths cleanly and map both import and require targets. While ESM can import CommonJS directly, Node 22+ also allows require() on synchronous ESM graphs, bridging ecosystem compatibility cleanly.

Finally, for supply-chain hygiene and repeatable builds, I explicitly import built-ins using the 'node:' protocol prefix (such as node:fs/promises) to prevent dependency shadowing, respect SemVer caret versus tilde ranges carefully, and enforce 'npm ci' inside CI/CD pipelines so production deployments strictly match package-lock.json rather than drifting on minor updates."`,
    codeExample: `// ESM Module Example (package.json: { "type": "module" })
import path from 'node:path';

// 1. Live Read-Only Binding Simulation vs Copy
export let counter = 0;
export function increment() { counter += 1; }

// 2. Modern Node 20.11+ Path Resolution without __dirname boilerplate
export function resolveConfigPath(fileName: string): string {
  const safeBase = import.meta.dirname ?? process.cwd();
  return path.join(safeBase, 'config', fileName);
}

// Input: Call increment() twice, then resolveConfigPath('prod.json')
increment();
increment();
const cfgPath = resolveConfigPath('prod.json');
console.log(\`counter=\${counter}, endsWith=\${cfgPath.endsWith('prod.json')}\`);
// Output: counter=2, endsWith=true`,
    diagramImage: 'images/node-02-modules-cjs-esm.svg',
    diagramCaption:
      'CommonJS Wrapper + Sync Cache vs ESM 3-Phase Async Tree-Shaking, node: Prefix & package.json Exports.',
    tags: ['Node.js', 'CommonJS', 'ES Modules', 'package.json', 'SemVer'],
    updatedAt: '2026-11-28',
    createdAt: 1764209900000,
  },
  {
    id: 'blog-node-03-buffers-streams',
    title: '03. Buffers, Streams, Backpressure & stream/promises.pipeline()',
    course: 'Node.js',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Buffer off-heap binary allocations (alloc vs allocUnsafe), Readable/Writable/Transform streams, Backpressure highWaterMark drain loop, aur pipeline() leak safety.',
    theoryDefinition:
      'Node.js processes raw binary streams through Buffer (a Uint8Array subclass allocated outside the V8 JS heap) and four Stream abstractions: Readable, Writable, Duplex, and Transform. Streaming large payloads chunk-by-chunk (~64KB highWaterMark) maintains constant flat RAM footprint rather than spiking heap memory via readFile. Backpressure automatically pauses fast upstream producers until slow downstream sockets emit "drain", while stream/promises.pipeline() prevents file-descriptor leaks by propagating errors across chained streams cleanly.',
    hinglishContent: `Socho aapka API ek 2 GB CSV report export karta hai ya 500 MB video file stream karta hai — agar aapne naive tarike se \`fs.readFile('big.csv')\` likh diya, toh 5 concurrent users par hi aapka server **Out-Of-Memory (OOM) crash** ho jayega! Yahan aate hain **Buffers** aur **Streams**!

Diagram ke 3 pillars ko depth me samjhein:

1. **\`Buffer\` Class (Binary Data Outside V8 JS Heap):**
JavaScript strings Unicode UTF-16 hoti thin, par TCP packets aur disk files raw bytes me aati hain — isliye Node **\`Buffer\`** (jo \`Uint8Array\` ka subclass hai) deta hai!
- **Security Tip:** Hamesha **\`Buffer.from('abc')\`** ya zero-filled **\`Buffer.alloc(1024)\`** use karo! Kabhi **\`Buffer.allocUnsafe()\`** bina immediately overwrite kiye client ko mat bhejna kyunki usme purane RAM memory passwords ya tokens ka residual data leak ho sakta hai!

2. **4 Stream Types & Backpressure Mechanism:**
Streams poore file ko ek saath RAM me laane ke bajaye chhote chunks (default \`highWaterMark\` ~64 KB file / 16 KB stream) process karti hain — 2 GB file bhi constant ~15 MB RAM me stream ho jaati hai!
4 types hain: **Readable** (\`fs.createReadStream\`, \`req\`), **Writable** (\`fs.createWriteStream\`, \`res\`), **Duplex** (TCP Socket — read+write dono), aur **Transform** (\`zlib.createGzip\`, encryption — chunk modifiying pipe!).
- **Backpressure Kya Hai?** Agar Fast SSD Disk 1 GB/sec par data read kar rahi hai aur Slow 3G Client Socket sirf 2 MB/sec accept kar paa raha hai, toh internal buffer bhar jaata hai! Tab \`writable.write()\` **\`false\`** return karta hai -> producer **pause** ho jaata hai -> jaise hi client socket empty hokar **\`'drain'\`** event fire karta hai, reading dobara resume hoti hai!

3. **\`pipeline()\` Over \`.pipe()\` & Async Iterators (\`for await\`):**
Purana \`src.pipe(gzip).pipe(dest)\` **dangerous** hai kyunki agar beech ka \`gzip\` transform stage error throw kare toh baaki upstream/downstream streams auto-close nahi hotin (**Memory & File-Descriptor Leak**)! Isliye production me hamesha **\`await pipeline(src, createGzip(), dest)\`** (\`node:stream/promises\`) use karo jo automatic backpressure + error propagation + full stream cleanup guarantee karta hai, aur Node 18+ Web Streams interop ke saath \`for await (const chunk of readable)\` loop best hai!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Buffers allow Node.js to manipulate raw binary byte sequences allocated outside the V8 JavaScript heap, enabling fast I/O with TCP sockets and files. In security-sensitive code, I always initialize buffers via Buffer.alloc() rather than Buffer.allocUnsafe(), because allocUnsafe leaves old unzeroed memory bytes readable if not immediately overwritten.

When serving or transforming multi-megabyte payloads, loading files completely with fs.readFile spikes RAM usage linearly per concurrent user and risks Out-Of-Memory crashes. Instead, Node Streams — Readable, Writable, Duplex, and Transform — process data incrementally in bounded highWaterMark chunks with a near-constant memory footprint.

Crucially, streams implement Backpressure: when a fast disk Readable outpaces a slow network Writable, the internal buffer saturates and writable.write() returns false, signaling the source to pause reading until the destination flushes and emits a 'drain' event. In production, I always chain streams using stream/promises.pipeline() rather than legacy .pipe(), because pipeline automatically propagates failures across every stage and destroys open file descriptors cleanly without leaks, and pairs nicely with 'for await...of' consumption and Web Streams interop."`,
    codeExample: `import { Readable, Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';

// Input: Array of log lines streamed chunk-by-chunk with Transform + safe pipeline()
const inputLines = ['req=1 status=200\n', 'req=2 status=500\n'];
const outputChunks: string[] = [];

const upperTransform = new Transform({
  transform(chunk: Buffer, _enc, cb) {
    cb(null, chunk.toString('utf8').toUpperCase());
  },
});

async function runStreamDemo() {
  const source = Readable.from(inputLines);
  await pipeline(source, upperTransform, async function (transformed) {
    for await (const chunk of transformed) {
      outputChunks.push(String(chunk).trim());
    }
  });
  console.log('Streamed Output:', outputChunks);
}

void runStreamDemo();
// Output: Streamed Output: [ 'REQ=1 STATUS=200', 'REQ=2 STATUS=500' ] (zero memory spike + auto cleanup)`,
    diagramImage: 'images/node-03-buffers-streams.svg',
    diagramCaption:
      'Buffer Zero-Fill Safety, 4 Stream Types, HighWaterMark Backpressure Drain Loop & pipeline() Leak Prevention.',
    tags: ['Node.js', 'Streams', 'Buffers', 'Backpressure', 'pipeline'],
    updatedAt: '2026-11-28',
    createdAt: 1764209800000,
  },
  {
    id: 'blog-node-04-events-async-errors',
    title: '04. EventEmitter, Async Control Flow & Production Error Handling',
    course: 'Node.js',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'EventEmitter synchronous dispatch, MaxListeners leak warning, unhandled error crash trap, util.promisify / AbortSignal.timeout, aur Operational vs Programmer errors.',
    theoryDefinition:
      'Node.js implements Observer patterns natively via EventEmitter, which invokes registered listeners synchronously in registration order and immediately throws an unhandled exception that crashes the process if an "error" event fires with zero listeners. Modern async code migrates error-first callbacks via util.promisify() and enforces request cancellations cleanly using AbortController and AbortSignal.timeout(). Production resilience strictly separates Operational errors (handled via HTTP 4xx/503 responses) from fatal Programmer errors requiring graceful log-and-restart recovery.',
    hinglishContent: `Node.js ko **"Event-Driven Runtime"** kaha jaata hai kyunki Streams, HTTP Server, aur Process khud internally \`EventEmitter\` se inherit karte hain! Lekin EventEmitter ke 2 chhote traps poora production server gira sakte hain!

Diagram ke 3 pillars ko carefully samjhein:

1. **\`EventEmitter\` Internals & Do Bade Crash Traps:**
- **Myth Bust (Sync vs Async):** Log sochte hain \`emitter.emit('paid', order)\` async chalta hai — **GALAT!** \`emit()\` saare registered listeners ko usi waqt **Synchronously** registration order me run karta hai!
- **Trap #1 — Missing \`'error'\` Listener Crash:** Agar aapke custom \`EventEmitter\` (ya Stream) ne \`emitter.emit('error', err)\` kiya aur kisi ne \`.on('error', fn)\` attach nahi kiya, toh Node us error ko throw karke **poora process turant crash** kar deta hai! Hamesha \`.on('error', ...)\` handler attach rakho!
- **Trap #2 — Listener Memory Leak:** By default \`maxListeners = 10\` hota hai! Agar aap har HTTP request me shared singleton emitter par \`.on()\` lagakar \`.off()\` ya \`.once()\` lagana bhool gaye toh Node \`MaxListenersExceededWarning\` deta hai!

2. **Callbacks -> Promises -> \`AbortSignal.timeout()\`:**
Purane Node APIs **(err, data) Error-First Callback** convention follow karte the — jinko aaj \`util.promisify()\` ya native \`node:fs/promises\` se convert karte hain! External APIs call karte waqt kabhi timeout ke bina wait mat karo — Node 18+ built-in **\`fetch(url, { signal: AbortSignal.timeout(3000) })\`** use karo, aur independent calls ke liye \`Promise.allSettled()\` lagao taaki ek fail hone par baaki valid results waste na hon!

3. **Operational Errors vs Programmer Bugs (\`uncaughtException\`):**
- **Operational Error (Expected):** Invalid email payload, DB connection timeout, upstream gateway 503, ya 404 resource missing -> Gracefully catch karke structured HTTP \`400/503\` JSON response bhejo.
- **Programmer Bug (Unexpected):** Null pointer \`TypeError\` ya assertion crash jo catch nahi hua (**\`uncaughtException\` / \`unhandledRejection\`**)! Production Best Practice: Crash handler par detailed context **log karo**, open HTTP server & DB pools cleanly drain/close karo, aur **\`process.exit(1)\`** karke **PM2 / Kubernetes** se fresh healthy container immediately start karvao — corrupted memory state ke saath API chalu mat chhodo!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"EventEmitter underpins core Node.js APIs such as HTTP servers and streams. Contrary to a common misconception, emitter.emit() executes registered listeners synchronously in registration order rather than asynchronously. Two safeguards are essential: always attaching at least one 'error' listener so an emitted error does not crash the entire Node process immediately, and cleaning up subscriptions with .once() or .off() to avoid exceeding the default listener threshold and leaking memory.

In asynchronous control flow, I migrate legacy error-first callbacks using util.promisify() or native promise modules, guard outbound calls against hanging sockets via AbortSignal.timeout(), and prefer Promise.allSettled() over Promise.all() when partial batch results remain valuable.

Architecturally, I separate expected Operational errors — like validation failures, timeouts, or upstream 503s, which translate cleanly into predictable HTTP status codes — from unexpected Programmer bugs triggering uncaughtException or unhandledRejection. For uncaught exceptions, staying alive with potentially corrupted shared state is unsafe; the resilient pattern is to flush fatal logs, attempt bounded graceful teardown of servers and pools, and exit with status 1 so process orchestrators like PM2 or Kubernetes spin up a clean replacement instance."`,
    codeExample: `import { EventEmitter } from 'node:events';

// Input: OrderEventBus emits 'placed' and 'error' safely with error guard + async helper
class OrderBus extends EventEmitter {}
const bus = new OrderBus();
const eventsLog: string[] = [];

// Mandatory error guard prevents Node process crash!
bus.on('error', (err: Error) => eventsLog.push(\`Handled Error: \${err.message}\`));
bus.once('placed', (id: string) => eventsLog.push(\`Order Confirmed: \${id}\`));

bus.emit('placed', 'ORD-901');
bus.emit('placed', 'ORD-902'); // Ignored cleanly because of .once()
bus.emit('error', new Error('Payment gateway timeout'));

console.log(eventsLog);
// Output:
// [
//   'Order Confirmed: ORD-901',
//   'Handled Error: Payment gateway timeout'
// ]`,
    diagramImage: 'images/node-04-events-async-errors.svg',
    diagramCaption:
      'EventEmitter Sync Execution & Crash Traps, Async AbortSignal Timeouts & Operational vs Fatal Crash Recovery.',
    tags: ['Node.js', 'EventEmitter', 'Error Handling', 'AbortController', 'Async'],
    updatedAt: '2026-11-28',
    createdAt: 1764209700000,
  },
  {
    id: 'blog-node-05-fs-process-graceful',
    title: '05. File System Security (Path Traversal), Process Env & Graceful Shutdown',
    course: 'Node.js',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'path.join vs path.resolve traversal defense, native --env-file (.env), Zod startup env validation, SIGTERM vs SIGINT signals, aur zero-downtime graceful shutdown.',
    theoryDefinition:
      'Node.js handles cross-platform files via node:fs/promises and node:path, requiring strict prefix verification on path.resolve() results to block ../../ Path Traversal attacks against sensitive configuration files. Node 20.6+ natively loads .env variables via --env-file while enterprise backends validate process.env schemas at boot. On SIGTERM or SIGINT signals from Docker or Kubernetes, servers execute graceful shutdown: flagging readiness probes unhealthy, closing listeners to stop new connections while draining active sockets, closing DB pools cleanly, and terminating under a forced fallback timer.',
    hinglishContent: `File download APIs me ek chhoti si security mistake attackers ko aapki server ki \`.env\` passwords padhne de sakti hai — aur bina **Graceful Shutdown** ke Docker deploy karte hi active users ko **502 Bad Gateway** errors milte hain!

Diagram ke teeno blocks ko carefully samjhein:

1. **File System & Path Traversal Security (\`../../etc/passwd\` Trap):**
Hamesha OS-independent slashes (\`/\` vs \`\\\`) ke liye \`path.join\` aur \`path.resolve\` use karo! Lekin agar aapne user input se file serve ki (\`path.join(UPLOAD_DIR, req.query.file)\`) aur hacker ne bhej diya **\`../../.env\`**, toh path directory se bahar nikal kar sensitive secrets read kar lega (**Path Traversal Attack**)!
**Mandatory Security Fix:** Pehle \`const safePath = path.resolve(BASE_DIR, userFile)\` nikalo, aur check karo **\`if (!safePath.startsWith(BASE_DIR + path.sep)) return 403\`**! Plus concurrent file writes corrupt na hon iske liye pehle temp file likh kar atomic \`fs.rename()\` use karte hain.

2. **Native \`.env\` (Node 20.6+), Startup Validation & OS Signals:**
Ab local dev me \`dotenv\` package install karne ki zaroorat nahi — seedhe **\`node --env-file=.env server.js\`** chalao! Production safety ke liye boot hote hi **Zod** schema se check karo ki \`DATABASE_URL\` aur \`JWT_SECRET\` present hain — warna invalid config ke saath app start hi mat hone do!
Docker/Kubernetes container stop karte waqt Node process ko **\`SIGTERM\`** (graceful stop signal) aur local Ctrl+C **\`SIGINT\`** bhejta hai (Notice: \`SIGKILL -9\` ko koi catch nahi kar sakta!).

3. **Zero-Downtime Graceful Shutdown Flow:**
Kubernetes ya Docker rolling deploy ke waqt ek bhi live payment request beech me na kate iske liye \`SIGTERM\` aate hi yeh **5 production steps** chalao:
1) \`/health/ready\` readiness endpoint ko turant \`503\` mark karo taaki Load Balancer naya traffic bhejna band kare.
2) \`server.close()\` call karo (naye HTTP connections stop, aur active in-flight requests cleanly finish hone do!).
3) Active sockets drain hote hi Postgres DB Pool (\`pool.end()\`) aur Redis client disconnect karo.
4) Clean \`process.exit(0)\` call karo.
5) Ek 10-second **force timeout timer** (\`setTimeout(...).unref()\`) lagao taaki agar koi zombie Keep-Alive socket hang ho toh pod indefinitely stuck na rahe aur Kubernetes gracefully pod swap complete kar sake!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"When serving or writing files from user-supplied filenames, naive string concatenation or unvalidated path.join() calls expose servers to Path Traversal attacks such as '../../.env'. To harden filesystem endpoints, I normalize the resolved target path with path.resolve(BASE_DIR, userInput), verify strictly that it begins with BASE_DIR + path.sep, and reject symlinks or invalid extensions before invoking node:fs/promises APIs.

For environment management, modern Node 20.6+ natively supports '--env-file=.env' without third-party dotenv packages, and I validate process.env schemas cleanly with Zod at process boot so misconfigured deployments fail fast rather than crashing lazily mid-request.

During rolling Kubernetes or ECS deployments, zero-downtime releases depend on handling SIGTERM signals gracefully. Upon receiving SIGTERM, my shutdown sequence immediately flips the /health/ready endpoint to 503 so load balancers stop routing new traffic, invokes server.close() to halt new connections while allowing active in-flight HTTP requests to drain cleanly, closes PostgreSQL/Redis connection pools, and schedules an unref() safety timer — forcing exit only if lingering sockets refuse to close within the pod termination grace period."`,
    codeExample: `import path from 'node:path';

const UPLOAD_ROOT = path.resolve('/srv/app/uploads');

// Guarded File Resolver blocking "../../.env" Path Traversal
function resolveSafeUploadPath(userFileName: string): string {
  const target = path.resolve(UPLOAD_ROOT, userFileName);
  if (!target.startsWith(UPLOAD_ROOT + path.sep)) {
    throw new Error('403 Forbidden: Path traversal detected');
  }
  return target;
}

// Input A: Normal user filename "invoices/inv-2026.pdf"
// Input B: Attacker payload "../../.env"
try {
  console.log('Valid:', resolveSafeUploadPath('invoices/inv-2026.pdf').endsWith('inv-2026.pdf'));
  resolveSafeUploadPath('../../.env');
} catch (err) {
  console.log('Blocked:', (err as Error).message);
}
// Output:
// Valid: true
// Blocked: 403 Forbidden: Path traversal detected`,
    diagramImage: 'images/node-05-fs-process-graceful.svg',
    diagramCaption:
      'Path Traversal Blocking, Native --env-file Validation & 5-Step SIGTERM Zero-Downtime Graceful Shutdown.',
    tags: ['Node.js', 'File System', 'Security', 'Process', 'Graceful Shutdown'],
    updatedAt: '2026-11-28',
    createdAt: 1764209600000,
  },
];
