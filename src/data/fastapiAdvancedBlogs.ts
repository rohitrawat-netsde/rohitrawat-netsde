import type { BlogPost } from './blogsPortal';

export const FASTAPI_ADVANCED_BLOGS: BlogPost[] = [
  {
    id: 'blog-fastapi-06-sqlalchemy-asyncpg-alembic',
    title: '06. Async SQLAlchemy 2.0 + AsyncPG: Pooling, selectinload N+1 & Alembic',
    course: 'FastAPI',
    level: 'Advanced',
    status: 'Published',
    summary:
      'MissingGreenlet async crash & expire_on_commit=False fix, solving N+1 via selectinload vs joinedload, pool_pre_ping, atomic session.begin(), aur Alembic async migrations.',
    theoryDefinition:
      'Production async data access in FastAPI relies on SQLAlchemy 2.0 AsyncEngine backed by asyncpg connection pools configured with pool_pre_ping=True and async_sessionmaker(..., expire_on_commit=False). Setting expire_on_commit=False prevents synchronous lazy-load IO crashes (MissingGreenlet) when accessing committed attributes in async response serialization. Preventing N+1 bottlenecks mandates explicit eager loading strategies — selectinload() for 1-to-many collections and joinedload() for scalar parents — paired cleanly with declarative atomic session.begin() transactions and versioned Alembic schema migrations.',
    hinglishContent: `FastAPI + Async SQLAlchemy 2.0 + PostgreSQL (\`asyncpg\`) stack me shift karte waqt almost har team ko pehli baar ek cryptic crash milta hai: **\`MissingGreenlet: greenlet_spawn has not been called\`**! Aaj iska root cause aur clean N+1 fix samajhte hain:

Diagram ke teeno blocks ko step-by-step samjhein:

1. **\`expire_on_commit=False\` & \`MissingGreenlet\` Crash Fix:**
Sync SQLAlchemy me jab aap \`session.commit()\` karte ho aur baad me \`user.email\` padhte ho, toh SQLAlchemy silently ek hidden sync SQL \`SELECT\` chalakar attributes reload karta hai!
Lekin **AsyncSession** me hidden synchronous lazy-loading **IMPOSSIBLE hai** — woh turant **\`MissingGreenlet\` crash** deta hai!
**Golden Rules:**
1) Hamesha **\`async_sessionmaker(engine, expire_on_commit=False)\`** set karo taaki commit ke baad bhi Pydantic \`response_model\` attributes cleanly read kar sake!
2) Relationships par implicit lazy loading band karke explicit eager loading lagao!

2. **N+1 Queries Khatam Karo (\`selectinload\` vs \`joinedload\`):**
Agar 50 Users load karke unke orders access kiye aur lazy loading chali toh 51 queries (\`1 + 50\`) chalengi! SQLAlchemy 2.0 me clean typed \`Mapped[T]\` models par 2 options lagao:
- **\`select(User).options(selectinload(User.orders))\`:** **1-to-Many** collections ke liye best! Yeh sirf 2 fast queries chalata hai (\`WHERE user_id IN (...)\`) aur duplicate parent rows nahi laata!
- **\`joinedload(Order.customer)\`:** **Many-to-1 / 1-to-1** single parent object ke liye single SQL \`LEFT OUTER JOIN\` chalata hai.
Plus \`create_async_engine(..., pool_pre_ping=True, pool_size=10, max_overflow=5)\` lagao taaki Postgres restart par dead TCP sockets automatically refresh hon!

3. **Atomic Transactions & Alembic Schema Migrations:**
Multi-step writes ko \`async with session.begin():\` ke andar rakho — exception par automatic \`ROLLBACK\` aur success par \`COMMIT\`! Production me kabhi \`Base.metadata.create_all()\` mat chalao — hamesha **\`alembic init -t async\`** migrations generate karke review karne ke baad apply karo, aur \`workers * (pool_size + max_overflow) < DB max_connections\` pool math verify rakho!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"When integrating FastAPI with SQLAlchemy 2.0 and asyncpg, two async rules prevent production failures immediately. First, async_sessionmaker must explicitly set expire_on_commit=False; otherwise, committing a transaction expires ORM attributes, causing FastAPI's Pydantic response serialization to trigger implicit lazy reloading and crash with MissingGreenlet errors because hidden synchronous I/O cannot execute inside an AsyncSession. Second, relationships must never rely on default lazy loading inside async handlers.

To eliminate N+1 query bottlenecks on SQLAlchemy 2.0 Mapped[T] models, I select explicit eager loaders by cardinality: selectinload() emits two fast queries using an IN clause to load 1-to-many collections cleanly without Cartesian row duplication, whereas joinedload() uses a single SQL JOIN cleanly for scalar many-to-one references. For connection resilience behind cloud databases, I enable pool_pre_ping=True and size pools mathematically across total Uvicorn/Gunicorn workers so aggregate pool connections never exhaust PostgreSQL's max_connections cap.

Finally, multi-step writes execute atomically inside explicit 'async with session.begin():' transaction boundaries for deterministic rollback on any domain or network failure, while long-running read streams avoid blocking sockets or exhausting connection pool slots by returning results into memory cleanly before streaming. Database schema evolution runs strictly through versioned, peer-reviewed Alembic async migration revisions (generated, audited for table locks, and verified with full downgrade paths against staging Postgres containers) rather than invoking create_all() dynamically during production container startup."`,
    codeExample: `from sqlalchemy import ForeignKey, String, select
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship, selectinload

class Base(DeclarativeBase):
    pass

class UserOrm(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(80))
    orders: Mapped[list["OrderOrm"]] = relationship(back_populates="user")

class OrderOrm(Base):
    __tablename__ = "orders"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    user: Mapped[UserOrm] = relationship(back_populates="orders")

# Input: Build SQLAlchemy 2.0 N+1-free query using selectinload()
stmt = select(UserOrm).options(selectinload(UserOrm.orders)).where(UserOrm.id >= 1)
compiled_sql = str(stmt).replace("\n", " ")
print({"eagerStrategy": "selectinload", "sqlPreview": compiled_sql})
# Output: {'eagerStrategy': 'selectinload', 'sqlPreview': 'SELECT users.id, users.name FROM users WHERE users.id >= :id_1'}`,
    diagramImage: 'images/fastapi-06-sqlalchemy-asyncpg-alembic.svg',
    diagramCaption:
      'expire_on_commit=False & MissingGreenlet Prevention, selectinload vs joinedload N+1 Fix & Alembic Async Migrations.',
    tags: ['FastAPI', 'SQLAlchemy', 'AsyncPG', 'Alembic', 'N+1 Queries'],
    updatedAt: '2026-11-28',
    createdAt: 1764212500000,
  },
  {
    id: 'blog-fastapi-07-auth-oauth2-jwt-cors',
    title: '07. FastAPI Security: OAuth2, JWT Scopes (Security()), Argon2id & CORSMiddleware',
    course: 'FastAPI',
    level: 'Advanced',
    status: 'Published',
    summary:
      'OAuth2PasswordBearer tokenUrl flow, Argon2id vs SHA-256, Security() vs Depends() OAuth2 scopes (401 vs 403), IDOR checks, & CORSMiddleware outer layer trap.',
    theoryDefinition:
      'FastAPI security utilities integrate RFC-compliant OAuth2 authentication flows directly with OpenAPI Swagger locking via OAuth2PasswordBearer (expecting application/x-www-form-urlencoded token logins). Password persistence requires salted memory-hard hashing (Argon2id / pwdlib), while JWT verification pins exact algorithms (HS256/RS256) and pairs short-lived access tokens with rotating HttpOnly refresh cookies. Fine-grained permissions use Security(..., scopes=[...]) separating 401 authentication from 403 scope/IDOR errors, while CORSMiddleware registers last as the outermost ASGI layer so even error responses carry valid CORS headers.',
    hinglishContent: `FastAPI security utilities me \`OAuth2PasswordBearer\`, \`Security()\`, aur \`CORSMiddleware\` ka sahi combination aapko production-ready Auth aur automatic Swagger padlock login dono de deta hai — par 2 classic mistakes har project me dikhti hain!

Diagram ke 3 security pillars ko depth me samjhein:

1. **\`OAuth2PasswordBearer\`, Form Login & Password Hashing:**
- \`oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/token")\` header se \`Authorization: Bearer <jwt>\` nikalta hai aur Swagger \`/docs\` me **Authorize padlock** enable karta hai! **Dhyan Rahe:** OAuth2 password spec login par **JSON nahi**, balki \`application/x-www-form-urlencoded\` (\`OAuth2PasswordRequestForm\`) bhejta hai!
- Passwords ke liye \`pwdlib[argon2]\` / Argon2id use karo, \`jwt.decode(..., algorithms=["HS256"])\` me algorithm pin karo (\`alg: none\` attack rokne ke liye), aur Access Token (15m) + \`HttpOnly; Secure; SameSite=Lax\` Refresh Cookie rotation lagao!

2. **\`Security()\` Scopes & 401 vs 403 vs IDOR Ownership:**
- \`Depends(get_current_user)\` token missing/invalid hone par **\`401 Unauthorized\`** (\`WWW-Authenticate: Bearer\`) deta hai.
- Jab route par fine-grained scopes (\`scopes=["orders:write"]\`) check karne hon toh \`Depends()\` ki jagah **\`Security(require_user, scopes=["orders:write"])\`** use karo — permission miss hone par **\`403 Forbidden\`** milta hai + OpenAPI me exact required scopes dikhte hain!
- Aur API keys / webhook HMAC checks par hamesha \`hmac.compare_digest()\`, plus SQL queries me \`WHERE id = :oid AND owner_id = :uid\` (**IDOR Protection**) lagayein!

3. **\`CORSMiddleware\` Order Trap (Important Prod Bug!):**
- Kabhi \`allow_origins=["*"]\` ke saath \`allow_credentials=True\` mat set karo — strict explicit domain list do!
- **Outer Stack Rule:** Starlette ASGI stack me **last added middleware sabse OUTERMOST** chalta hai! Isliye \`app.add_middleware(CORSMiddleware, ...)\` ko custom auth/logging middlewares ke **BAAD (last)** register karo — warna kisi internal 401/500 exception response par browser ko CORS header nahi milega aur frontend ko opaque Network CORS Error dikhega!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"FastAPI streamlines RFC-compliant authentication through utilities like OAuth2PasswordBearer and OAuth2PasswordRequestForm, extracting Bearer tokens cleanly while illuminating the interactive Authorize dialog in OpenAPI Swagger UI (noting that OAuth2 token login forms expect URL-encoded form bodies rather than JSON). On the backend, I hash credentials using memory-hard salted Argon2id, pin explicit accepted algorithms inside jwt.decode() to prevent 'alg: none' bypasses, verify webhooks via constant-time hmac.compare_digest(), and pair short-lived access tokens with rotating HttpOnly refresh cookies.

For granular authorization, I distinguish Depends() from FastAPI's Security() helper: unauthenticated calls return HTTP 401 with Bearer challenge headers, whereas Security(..., scopes=['orders:write']) injects SecurityScopes cleanly, documents required route permissions inside OpenAPI, returns HTTP 403 when claims fall short, and combines with repository-level owner_id filtering to prevent IDOR breaches.

Finally, because Starlette executes ASGI middlewares in reverse registration order, I register CORSMiddleware very last so it sits as the outermost perimeter firewall layer — guaranteeing that even unhandled 401/403 authorization failures, rate-limit 429 rejections, or internal 500 error responses still deliver valid Access-Control-Allow-Origin headers rather than triggering opaque browser CORS blocks, pairing this strictly with explicit origin allow-lists whenever allow_credentials=True (never combining wildcard origins with credentialed cookies or cross-site tokens) alongside CSRF double-submit token protection, strict SameSite cookie attributes, token revocation checks inside Redis, and brute-force login rate checks for cookie-authenticated write mutations across distributed worker clusters, public gateways, and multi-tenant API environments cleanly."`,
    codeExample: `from typing import Annotated
from fastapi import FastAPI, HTTPException, Security
from fastapi.security import OAuth2PasswordBearer, SecurityScopes
from fastapi.testclient import TestClient

oauth2 = OAuth2PasswordBearer(tokenUrl="/token", scopes={"admin:write": "Modify items"})

def require_scopes(needed: SecurityScopes, token: Annotated[str, Security(oauth2)]) -> str:
    granted = {"read:items"} if token == "user-tok" else {"read:items", "admin:write"}
    for scope in needed.scopes:
        if scope not in granted:
            raise HTTPException(status_code=403, detail=f"Missing scope: {scope}")
    return token

app = FastAPI()

@app.post("/admin/items")
def admin_action(tok: Annotated[str, Security(require_scopes, scopes=["admin:write"])]):
    return {"allowed": True, "token": tok}

# Input: Caller with read-only token hits admin:write scoped endpoint
res = TestClient(app).post("/admin/items", headers={"Authorization": "Bearer user-tok"})
print(res.status_code, res.json())
# Output: 403 {'detail': 'Missing scope: admin:write'}`,
    diagramImage: 'images/fastapi-07-auth-oauth2-jwt-cors.svg',
    diagramCaption:
      'OAuth2PasswordBearer + Argon2id, Security() Scopes (401 vs 403 vs IDOR) & Outermost CORSMiddleware Stack Order.',
    tags: ['FastAPI', 'OAuth2', 'JWT', 'Security', 'CORS', 'RBAC'],
    updatedAt: '2026-11-28',
    createdAt: 1764212400000,
  },
  {
    id: 'blog-fastapi-08-background-sse-websockets',
    title: '08. BackgroundTasks vs Celery/ARQ, StreamingResponse, SSE & WebSockets',
    course: 'FastAPI',
    level: 'Advanced',
    status: 'Published',
    summary:
      'BackgroundTasks same-process limitations vs Redis Celery/ARQ queues, StreamingResponse AI/CSV O(1) streaming, Nginx X-Accel-Buffering SSE fix, & WebSocket Pub/Sub.',
    theoryDefinition:
      'FastAPI differentiates lightweight in-process post-response work (BackgroundTasks, executing inside the serving Uvicorn worker without retry persistence) from durable distributed task queues like ARQ or Celery backed by Redis/RabbitMQ for heavy retries and isolation. Real-time streaming outputs employ StreamingResponse over async generators with O(1) RAM overhead — setting X-Accel-Buffering: no for Nginx SSE token streams and checking request.is_disconnected() cleanly — while duplex WebSockets scale horizontally across multiple workers using Redis Pub/Sub room broadcasting.',
    hinglishContent: `FastAPI me async webhooks, AI LLM token streaming, 1 GB CSV exports, aur live chat WebSockets banana bohot easy hai — lekin \`BackgroundTasks\` vs Celery/ARQ aur multi-worker WebSockets me bohot log production bugs kar baithte hain!

Diagram ke 3 pillars ko depth me samjhein:

1. **\`BackgroundTasks\` vs Celery / ARQ Workers:**
\`background_tasks.add_task(send_audit_log, user_id)\` HTTP response bhejne ke turant baad **usi serving Uvicorn process** ke andar background me chalta hai!
- **Kab Safe Hai?** Chhote quick tasks (< 1 sec, jaise audit email trigger ya telemetry log) jahan loss tolerate ho sake!
- **Trap:** Agar worker container deploy par restart hua toh task hamesha ke liye LOST ho jayega, koi retry mechanism nahi hai, aur heavy sync function AnyIO threads bhar dega! Heavy video processing, ML inference, aur guaranteed-retry invoices ke liye **ARQ (async Redis queue)** ya **Celery** use karo!

2. **\`StreamingResponse\` & AI Server-Sent Events (SSE):**
LLM ChatGPT-style token streaming ya 100k-row CSV export ke liye \`StreamingResponse(async_gen(), media_type="text/event-stream")\` lagao — **constant ~O(1) RAM** use hota hai!
- **Nginx Reverse Proxy Trap:** By default Nginx response buffer kar leta hai jisse frontend ko AI tokens chunk-by-chunk dikhne ke bajaye ek saath delay ke baad aate hain! Header **\`X-Accel-Buffering: no\`** aur \`Cache-Control: no-cache\` zaroor lagao!
- Loop ke andar **\`if await request.is_disconnected(): break\`** check karo taaki user browser tab band kare toh mehnga LLM/DB stream wahin ruk jaye!

3. **Real-Time Duplex WebSockets & Multi-Worker Scaling:**
\`@app.websocket("/ws/{room}")\` me \`await ws.accept()\` karke loop me messages process karte hain aur **\`except WebSocketDisconnect:\`** par gracefully cleanup karte hain!
**Multi-Worker Bug Alert:** Agar aapne \`active_sockets = []\` Python list me rakha aur server \`--workers 4\` par chalaya toh Worker 1 par connected User A ka message Worker 2 par connected User B tak kabhi nahi jayega! Production me workers sync karne ke liye **Redis Pub/Sub** broadcast channel use karo!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"In FastAPI, picking the right asynchronous execution pattern separates resilient systems from fragile ones. Built-in BackgroundTasks runs functions in the same serving Uvicorn process right after flushing the HTTP response — great for sub-second non-critical work like audit logs, yet unsuitable for heavy video, billing, or ML jobs because tasks disappear if a pod restarts and lack retries or dead-letter queues. For reliable durable processing, I offload work to async Redis queues like ARQ or Celery workers scaled independently from HTTP pods.

For high-volume CSV exports or AI LLM token streaming via Server-Sent Events, I return Starlette's StreamingResponse driven by an async generator to keep server memory constant. In production behind Nginx, I add 'X-Accel-Buffering: no' so chunks stream instantly rather than buffering at the proxy, poll 'await request.is_disconnected()' inside loops to cancel upstream work cleanly when clients drop, and open database scopes inside the generator itself rather than relying on expired route-level yield sessions.

Finally, for stateful WebSockets handling real-time bidirectional rooms, single-process Python connection lists fail completely once scaled across multiple Uvicorn workers or Kubernetes pods, so I coordinate cross-worker fan-out cleanly over Redis Pub/Sub channels while handling WebSocketDisconnect exceptions gracefully and authenticating handshakes securely during connection setup."`,
    codeExample: `from fastapi import BackgroundTasks, FastAPI
from fastapi.responses import StreamingResponse
from fastapi.testclient import TestClient

audit_log: list[str] = []
app = FastAPI()

def record_audit(action: str) -> None:
    audit_log.append(f"DONE:{action}")

@app.post("/jobs")
async def trigger_job(bg: BackgroundTasks):
    bg.add_task(record_audit, "EXPORT")  # Executes right after response flushes cleanly
    return {"queued": True}

@app.get("/stream-sse")
async def stream_tokens():
    async def gen():
        for tok in ("hello ", "fastapi"):
            yield f"data: {tok}\n\n"
    return StreamingResponse(gen(), media_type="text/event-stream", headers={"X-Accel-Buffering": "no"})

# Input: Hit POST /jobs (triggers BackgroundTask) + GET /stream-sse SSE chunks
client = TestClient(app)
job_res = client.post("/jobs").json()
sse_body = client.get("/stream-sse").text
print({"job": job_res, "auditRanAfterResponse": audit_log, "sseHasTokens": "data: fastapi" in sse_body})
# Output: {'job': {'queued': True}, 'auditRanAfterResponse': ['DONE:EXPORT'], 'sseHasTokens': True}`,
    diagramImage: 'images/fastapi-08-background-sse-websockets.svg',
    diagramCaption:
      'BackgroundTasks vs ARQ/Celery Queues, StreamingResponse SSE Nginx Unbuffering & Multi-Worker WebSocket Redis Pub/Sub.',
    tags: ['FastAPI', 'BackgroundTasks', 'Streaming', 'SSE', 'WebSockets'],
    updatedAt: '2026-11-28',
    createdAt: 1764212300000,
  },
  {
    id: 'blog-fastapi-09-middleware-errors-uploads',
    title: '09. Pure ASGI Middleware, Global Exception Handlers & UploadFile Streaming',
    course: 'FastAPI',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'BaseHTTPMiddleware streaming bug vs Pure ASGI middleware, @app.exception_handler RequestValidationError / RFC 9457 formatting, rate limits, & UploadFile disk spooling.',
    theoryDefinition:
      'Cross-cutting concerns in FastAPI scale cleanly via raw ASGI middlewares (__call__(scope, receive, send)) rather than Starlette BaseHTTPMiddleware, avoiding response buffering overhead and ContextVar propagation edge cases under StreamingResponse or WebSockets. Global error handling attaches custom @app.exception_handler hooks for domain exceptions, HTTPException, and RequestValidationError to unify JSON contracts alongside trace ContextVars. For multipart uploads, UploadFile backs small payloads in RAM and automatically spools larger streams to disk, guarding against OOM crashes through chunked byte counting.',
    hinglishContent: `FastAPI docs me quick middleware likhne ke liye \`@app.middleware("http")\` dikhta hai, par high-scale streaming production apps me usme ek hidden performance aur bug trap hai! Same tarah file uploads me \`bytes\` vs \`UploadFile\` difference server RAM bacha sakta hai!

Diagram ke teeno blocks ko step-by-step samjhein:

1. **\`BaseHTTPMiddleware\` Trap vs Pure ASGI Middleware:**
Jab aap \`@app.middleware("http")\` likhte ho toh FastAPI andar Starlette ka \`BaseHTTPMiddleware\` lagata hai — jo har response stream ko wrap/buffer karta hai, \`StreamingResponse\` par memory/hang bugs la sakta hai, aur Python \`ContextVar\` cleanup me subtle issues deta hai!
**Production Standard:** Pure ASGI Middleware class likho: \`async def __call__(self, scope, receive, send)\`! Yeh zero memory copy ke saath request timing, **Request-ID \`ContextVar\` injection**, aur non-HTTP WebSocket filtering super fast karta hai! Plus built-in \`TrustedHostMiddleware\` (host header spoof block) aur \`GZipMiddleware(minimum_size=1024)\` lagayein.

2. **Global Exception Handlers & Unified Error Contract:**
Default \`422 ValidationError\` ya custom exceptions ka format company standard (RFC 9457 Problem JSON) me badalne ke liye hooks register karo:
- \`@app.exception_handler(DomainError)\` -> clean \`404/409\` JSON with \`trace_id\`!
- \`@app.exception_handler(RequestValidationError)\` -> Pydantic errors ko frontend-friendly field array me format karo!
- Generic \`Exception\` fallback par internal tracebacks mask karo aur Redis-backed **\`slowapi\` / \`fastapi-limiter\`** se per-IP rate limiting attach karein!

3. **File Uploads: \`UploadFile\` (\`SpooledTemporaryFile\`) vs Raw \`bytes\`:**
**Trap:** Kabhi \`file: bytes = File()\` mat likho agar large files aa sakti hain — woh upload ke 100% bytes sidhe RAM me load karta hai (10 concurrent 200 MB files = instant OOM crash!).
**Solution:** Hamesha **\`file: UploadFile\`** use karo! Yeh tiny files fast RAM me rakhta hai aur size cross hote hi automatically OS temp disk par spool karta hai! \`while chunk := await file.read(1024 * 1024):\` loop me **exact running byte limit + Magic Bytes** check karo, \`try/finally\` me \`await file.close()\` lagao, aur S3 par \`uuid4()\` key se save karo!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"For production cross-cutting concerns such as injecting X-Request-ID correlation ContextVars or timing API responses, I write pure ASGI middlewares implementing async def __call__(scope, receive, send) rather than @app.middleware('http') BaseHTTPMiddleware decorators. Pure ASGI middleware avoids wrapping and buffering response streams, prevents edge-case ContextVar teardown bugs, and works cleanly alongside WebSockets, TrustedHostMiddleware, and GZipMiddleware.

To standardize error responses across endpoints, I register custom @app.exception_handler hooks covering domain error hierarchies, HTTPException, RequestValidationError (reformatting verbose 422 details for UI forms cleanly), and a catch-all generic handler that logs full stack traces internally via Structlog while returning sanitized JSON with the request correlation ID externally, backed by Redis rate limiting.

For multipart file uploads, annotating 'file: bytes = File()' pulls entire uploads eagerly into Python heap memory and triggers Out-Of-Memory crashes under concurrent traffic. Instead, I always type parameters as FastAPI's UploadFile wrapping Python's SpooledTemporaryFile, stream file bytes chunk-by-chunk inside a bounded async read loop verifying cumulative max size caps and real magic-byte file headers, ensure file handles close deterministically inside finally blocks, attach Redis-backed distributed rate limits cleanly per endpoint, and upload verified streams straight to cloud object storage under random UUID keys rather than trusting user-supplied filenames, directory paths, or raw MIME headers."`,
    codeExample: `from fastapi import FastAPI, Request, UploadFile
from fastapi.responses import JSONResponse
from fastapi.testclient import TestClient

class DomainError(Exception):
    def __init__(self, code: str, status: int = 409):
        self.code, self.status = code, status

app = FastAPI()

@app.exception_handler(DomainError)
async def handle_domain(_req: Request, exc: DomainError):
    return JSONResponse(status_code=exc.status, content={"code": exc.code, "sanitized": True})

@app.post("/upload")
async def safe_upload(file: UploadFile):
    size = 0
    try:
        while chunk := await file.read(64):  # Bounded streaming chunk loop
            size += len(chunk)
            if size > 1024:
                raise DomainError("FILE_TOO_LARGE", status=413)
        return {"filename": file.filename, "bytes": size}
    finally:
        await file.close()

# Input: Stream a tiny upload via UploadFile SpooledTemporaryFile -> Output: bounded byte count cleanly
res = TestClient(app).post("/upload", files={"file": ("note.txt", b"fastapi stream ok", "text/plain")})
print(res.status_code, res.json())
# Output: 200 {'filename': 'note.txt', 'bytes': 17}`,
    diagramImage: 'images/fastapi-09-middleware-errors-uploads.svg',
    diagramCaption:
      'Pure ASGI Middleware vs BaseHTTPMiddleware Trap, Unified Exception Handlers & UploadFile Bounded Streaming.',
    tags: ['FastAPI', 'Middleware', 'ASGI', 'Exception Handler', 'UploadFile'],
    updatedAt: '2026-11-28',
    createdAt: 1764212200000,
  },
  {
    id: 'blog-fastapi-10-testing-deployment',
    title: '10. FastAPI Testing (AsyncClient + Overrides) & Multi-Worker Deployment',
    course: 'FastAPI',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Sync TestClient lifespan vs httpx AsyncClient ASGITransport, dependency_overrides cleanup, Gunicorn UvicornWorker vs 1-worker K8s pods, Redis state & health probes.',
    theoryDefinition:
      'Testing FastAPI spans fast synchronous TestClient suites wrapped as context managers (triggering lifespan setup cleanly) and genuine asynchronous integration tests via httpx.AsyncClient(transport=ASGITransport(app=app)), sharing one event loop cleanly with asyncpg PostgreSQL rollback fixtures and app.dependency_overrides swaps. Production deployments scale via FastAPI CLI or Gunicorn UvicornWorkers on VMs (versus single-worker horizontal containers in Kubernetes paired with --proxy-headers), exposing /health/live and /health/ready probes, externalizing all state into Redis, and tracing ASGI spans with OpenTelemetry.',
    hinglishContent: `FastAPI app build karne ke baad usko cleanly test karna aur zero-downtime Docker / Kubernetes ya VM par deploy karna production reliability tay karta hai!

Diagram ke teeno blocks ko step-by-step samjhein:

1. **Testing Stack (\`TestClient\` vs \`httpx.AsyncClient\` & \`dependency_overrides\`):**
- **Sync Fast Unit/Smoke Tests:** \`with TestClient(app) as client:\` likhna zaroori hai — bina \`with\` ke \`lifespan\` DB startup/shutdown nahi chalega!
- **Async DB Integration Tests:** Jab aapko **\`asyncpg\`** test database ke saath rollback transactions share karni hon toh sync \`TestClient\` alag event loop banakar loop-mismatch crash deta hai! Tab **\`httpx.AsyncClient(transport=ASGITransport(app=app), base_url="http://test")\`** + \`pytest-asyncio\` lagao jo exact **same event loop** share karta hai!
- \`app.dependency_overrides[get_db] = override_db\` se cleanly test DB swap karo aur fixture teardown me \`app.dependency_overrides.clear()\` chalao!

2. **Deployment: Gunicorn \`UvicornWorker\` vs Kubernetes 1-Worker Pods:**
- **VM / Bare Metal (4–8 Cores):** Single \`uvicorn main:app\` sirf 1 CPU core use karta hai! Multiple cores utilize karne ke liye **\`gunicorn main:app -k uvicorn.workers.UvicornWorker -w 4\`** (ya modern **\`fastapi run main.py --workers 4\`** CLI 0.111+) chalao!
- **Kubernetes Containers:** K8s me pod ke andar 4 workers chalane ke bajaye aksar **1 Uvicorn process per container + Horizontal Pod Autoscaler** best hota hai taaki container RAM limits, cgroups, aur worker restarts clean rahein! Reverse proxy Nginx/ALB ke peeche **\`--proxy-headers --forwarded-allow-ips\`** aur \`--timeout-keep-alive 65\` (ALB 60s timeout > 5s default!) set karna mat bhoolna!

3. **Multi-Worker State Trap, Probes & Observability:**
Jaise hi aap 4 workers run karoge, har worker ki apni alag Python memory hogi — isliye rate limits, sessions, aur WebSocket rooms **Redis** me rakho! Kubernetes ke liye fast \`/health/live\` (200 OK) aur \`/health/ready\` (asyncpg \`SELECT 1\` + Redis \`PING\`) expose karo, plus **Slim Multi-Stage Docker (\`uv sync --locked\` + non-root user)** + **OpenTelemetry ASGI instrumentation** wire karein!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"I structure FastAPI testing around two tools. For fast endpoint contract and validation tests, Starlette's TestClient wrapped inside a 'with TestClient(app) as client:' block guarantees lifespan startup and teardown execute properly. When running asynchronous integration suites against real Postgres containers using asyncpg and SQLAlchemy transaction rollbacks, I switch to httpx.AsyncClient with ASGITransport(app=app) under pytest-asyncio so test fixtures and routes share the exact same asyncio event loop without loop-conflict errors. Swapping auth or database providers uses app.dependency_overrides cleanly, always cleared via yield fixture teardown.

For production hosting on VMs, single Uvicorn instances utilize only one CPU core, so I deploy via Gunicorn orchestrating UvicornWorker processes or modern 'fastapi run --workers N'. Inside Kubernetes containers, however, I generally prefer one Uvicorn worker per lean container scaled horizontally with HPA for predictable cgroup memory limits, adding --proxy-headers behind Nginx or AWS ALB and tuning --timeout-keep-alive to 65 seconds to avoid upstream 502 errors.

Finally, running multiple Gunicorn/Uvicorn workers invalidates local in-process state completely, so rate-limiting counters, refresh-token revocation lists, and WebSocket room broadcasts live cleanly in shared Redis clusters. I package builds using slim non-root multi-stage Docker images installed strictly with 'uv sync --locked', exposing distinct /health/live and database-verifying /health/ready probes wired into Structlog JSON logs and OpenTelemetry ASGI instrumentation for full distributed observability."`,
    codeExample: `from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient

def prod_db_name() -> str:
    return "postgres-prod-cluster"

app = FastAPI()

@app.get("/health/ready")
def readiness(db_name: str = Depends(prod_db_name)):
    return {"ready": True, "db": db_name}

# Input: Swap prod_db_name via app.dependency_overrides cleanly inside pytest, then clear!
app.dependency_overrides[prod_db_name] = lambda: "sqlite-isolated-test"
try:
    res = TestClient(app).get("/health/ready").json()
finally:
    app.dependency_overrides.clear()  # Prevents test state leakage across files!

print({"overriddenResult": res, "overridesCleared": len(app.dependency_overrides) == 0})
# Output: {'overriddenResult': {'ready': True, 'db': 'sqlite-isolated-test'}, 'overridesCleared': True}`,
    diagramImage: 'images/fastapi-10-testing-deployment.svg',
    diagramCaption:
      'TestClient vs AsyncClient ASGITransport, Gunicorn UvicornWorker vs K8s Pods, Redis Multi-Worker State & Docker Probes.',
    tags: ['FastAPI', 'Testing', 'TestClient', 'Deployment', 'Gunicorn', 'Docker'],
    updatedAt: '2026-11-28',
    createdAt: 1764212100000,
  },
];
