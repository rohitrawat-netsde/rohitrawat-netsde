import type { BlogPost } from './blogsPortal';

export const FASTAPI_BASICS_BLOGS: BlogPost[] = [
  {
    id: 'blog-fastapi-01-asgi-core-annotated',
    title: '01. FastAPI Core Architecture: ASGI Stack, Annotated & OpenAPI 3.1 Docs',
    course: 'FastAPI',
    level: 'Beginner',
    status: 'Published',
    summary:
      'WSGI (Flask/Django) vs ASGI (Starlette + Uvicorn + Pydantic v2), modern Annotated syntax cleanly reusable across endpoints, ORJSONResponse & production docs locking.',
    theoryDefinition:
      'FastAPI is a high-performance ASGI Python web framework unifying Starlette (routing, WebSockets, streaming, middleware) with Rust-accelerated Pydantic v2 validation running on async servers such as Uvicorn with uvloop. Unlike synchronous thread-per-request WSGI servers, ASGI supports massive concurrent I/O and WebSockets natively. Modern FastAPI (0.95+) adopts PEP 593 Annotated type aliases to keep function call signatures intact for unit testing and automatically compiles Python type hints into OpenAPI 3.1 Swagger schemas.',
    hinglishContent: `FastAPI Python ki sabse fastest-growing backend framework kyun ban gayi? Kyunki yeh **Starlette (Async ASGI)** ki speed, **Pydantic v2 (Rust validation)** ki safety, aur Python **Type Hints** se automatic **Swagger OpenAPI docs** ek hi jagah deti hai!

Diagram ke teeno architecture layers ko step-by-step samjhein:

1. **WSGI (Flask/Legacy Django) vs ASGI Stack (FastAPI + Starlette + Uvicorn):**
Purane WSGI frameworks (Flask, traditional Django) synchronous request-per-thread model par chalte the — yani WebSockets, SSE streaming, aur 10,000 idle connections me threads consume ho jaate the!
FastAPI teen pillars par khada hai: **Uvicorn + \`uvloop\`** (ultra-fast async event loop HTTP server), **Starlette** (routing, middleware, WebSockets, FileResponse), aur **Pydantic v2** (Rust \`pydantic-core\` boundary parsing)! Is combo se FastAPI Node/Go ke level ki raw API throughput deta hai.

2. **Modern \`Annotated\` Syntax & Clean Type Aliases:**
Purane FastAPI code me log \`def get_item(q: str | None = Query(default=None))\` likhte the — jisse plain Python unit test call karne par default \`QueryInfo\` object crash de deta tha!
Modern FastAPI (0.95+) **\`typing.Annotated\`** recommend karta hai:
- **\`q: Annotated[str | None, Query(max_length=50)] = None\`:** Isse Python metadata aur actual runtime default clean rehta hai — unit tests me function bina HTTP mock ke call hota hai!
- **Type Alias Superpower:** \`CurrentUser = Annotated[User, Depends(get_user)]\` ek jagah define karke 50 endpoints par \`user: CurrentUser\` likho — zero duplicate \`Depends()\` clutter!

3. **OpenAPI 3.1 Auto Docs, Security Lock & \`ORJSONResponse\`:**
Python hints se automatically **\`/docs\` (Swagger UI)**, **\`/redoc\`**, aur **\`/openapi.json\`** build hote hain jisse frontend teams client SDKs auto-generate karti hain!
- **Prod Tip #1:** Internal banking APIs me \`FastAPI(docs_url=None, redoc_url=None, openapi_url=None)\` lagakar public docs band rakhein!
- **Prod Tip #2:** Large JSON responses par default serializer ki jagah **\`default_response_class=ORJSONResponse\`** set karo jo C/Rust \`orjson\` se 3x–5x faster serialization aur clean \`datetime\`/\`UUID\` encoding karta hai!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"FastAPI delivers Node and Go-class throughput in Python by layering validation, dependency injection, and OpenAPI generation directly atop Starlette's ASGI toolkit and Rust-powered Pydantic v2, served cleanly by Uvicorn running uvloop on Linux. Unlike synchronous WSGI servers like classic Flask that block OS threads on slow network I/O and lack native WebSockets, ASGI handles massive concurrent I/O and streaming protocols asynchronously inside a single event loop.

Today, I author parameters and dependencies using PEP 593 Annotated syntax — for example, 'CurrentUser = Annotated[User, Depends(get_current_user)]' — rather than assigning Query() or Depends() as Python default values. Keeping metadata inside Annotated preserves natural Python default semantics so endpoint functions remain cleanly testable directly as plain functions without repetitive dependency boilerplate across routes.

Finally, FastAPI inspects these exact type annotations to emit OpenAPI 3.1 schemas powering interactive /docs and automated TypeScript client SDK generation across frontend teams. In production environments, I explicitly disable public documentation endpoints when APIs are internal-only, document expected error contracts via custom exception response schemas cleanly in Swagger, tune Starlette request size boundaries at the ASGI proxy layer, and configure ORJSONResponse as the default response class for dramatically faster native UUID, dataclass, and datetime JSON serialization under heavy production traffic bursts."`,
    codeExample: `from typing import Annotated
from fastapi import Depends, FastAPI, Query
from fastapi.testclient import TestClient

app = FastAPI(title="Portfolio API")

def get_tenant() -> str:
    return "acme-prod"

# Clean reusable PEP 593 Annotated dependency alias
TenantDep = Annotated[str, Depends(get_tenant)]

@app.get("/search")
def search_docs(tenant: TenantDep, q: Annotated[str, Query(min_length=2)] = "fastapi"):
    return {"tenant": tenant, "query": q.upper()}

# Input: Simulated GET /search?q=asgi using FastAPI TestClient
res = TestClient(app).get("/search", params={"q": "asgi"})
print({"status": res.status_code, "json": res.json()})
# Output: {'status': 200, 'json': {'tenant': 'acme-prod', 'query': 'ASGI'}}`,
    diagramImage: 'images/fastapi-01-asgi-core-annotated.svg',
    diagramCaption:
      'ASGI Stack (FastAPI + Starlette + Pydantic v2 + Uvicorn), Modern Annotated Aliases & ORJSONResponse / Docs Locking.',
    tags: ['FastAPI', 'ASGI', 'Annotated', 'OpenAPI', 'Starlette'],
    updatedAt: '2026-11-28',
    createdAt: 1764213000000,
  },
  {
    id: 'blog-fastapi-02-routing-params-apirouter',
    title: '02. Routing & Parameters: Path, Query, Body, Enums & Modular APIRouter',
    course: 'FastAPI',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Path/Query/Body parameter inference, route ordering precedence (/users/me trap), Enum path constraints, modular APIRouter prefixes, aur Query Param Model packing.',
    theoryDefinition:
      'FastAPI inspects function signatures to map URL template placeholders into Path parameters, non-path primitive scalars or lists into Query strings, and BaseModel annotations into JSON Request Bodies automatically. Route matching runs sequentially, requiring static paths such as /users/me above parameterized /users/{user_id} definitions, while (str, Enum) classes validate allowed route segments natively. Enterprise applications split domains across versioned APIRouter instances packing shared prefixes, tags, and router-level authentication dependencies cleanly.',
    hinglishContent: `FastAPI parameter parsing itni smart hai ki aap sirf Python function arguments likhte ho aur woh automatically samajh leta hai kaun Path param hai, kaun Query string hai, aur kaun JSON Body! Lekin route precedence aur multi-parameter tricks interviews me zaroor pooche jaate hain:

Diagram ke teeno blocks ko carefully samjhein:

1. **Smart Parameter Inference & Static Precedence Trap (\`/users/me\`):**
- Path template me \`/orders/{order_id}\` diya toh \`order_id: int\` automatic Path param hai; bache hue \`limit: int = 20\` scalar args Query params ban jaate hain; aur koi Pydantic \`BaseModel\` parameter JSON request body ban jaata hai!
- Multi-value tags (\`?tag=py&tag=sql\`) capture karne ke liye **\`tags: Annotated[list[str], Query()]\`** likho!
- **Order Bug Alert:** Agar \`@app.get("/users/{user_id}")\` pehle likh diya aur \`@app.get("/users/me")\` neeche, toh \`"me"\` \`user_id: int\` validation me **HTTP 422 crash** karega! Hamesha static routes pehle rakho! Plus allowed route categories lock karne ke liye \`class Role(str, Enum)\` use karo!

2. **Modular Feature Routers (\`APIRouter\`):**
Saare 80 endpoints \`main.py\` me kabhi mat daalo! Har module (\`orders/router.py\`, \`auth/router.py\`) me ek **\`router = APIRouter(prefix="/orders", tags=["Orders"], dependencies=[Depends(require_auth)])\`** banao aur \`main.py\` me \`app.include_router(orders_router, prefix="/api/v1")\` mount karo — isse poori REST API versioned, clean, aur Swagger grouped rehti hai!

3. **Boundary Constraints, Reusable Query Models & \`204 No Content\`:**
- Direct validation boundaries: \`Path(ge=1)\`, \`Query(min_length=2, pattern="^[a-z]+$")\`, \`Header()\`, \`Cookie()\` — galat input par FastAPI aapka handler run karne se PEHLE clean **HTTP 422 Unprocessable Entity** JSON bhej deta hai!
- **FastAPI 0.115+ Pro Feature:** Agar endpoint me 6 search query parameters (\`page\`, \`limit\`, \`sort\`, \`status\`, \`q\`) hain toh har route me repeat mat karo — sabko ek Pydantic \`FilterParams\` model me daal kar **\`filters: Annotated[FilterParams, Query()]\`** lagao! Aur \`DELETE\` routes par khali JSON bhejne ke bajaye \`status_code=204\` ke saath empty \`Response(status_code=204)\` return karo!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"FastAPI maps endpoint signatures automatically by inspecting route templates and types: parameters matching braces in the path template bind as Path arguments, Pydantic BaseModels bind as JSON request bodies (or Query models via FastAPI 0.115+ Annotated[Model, Query()]), and remaining scalars or Annotated[list[str], Query()] parameters parse cleanly from URL query strings before endpoint code runs, returning HTTP 422 automatically on constraint violations.

Just like other sequential routers, declaration order is critical — fixed paths such as '/users/me' must precede parameterized paths like '/users/{user_id}', otherwise 'me' gets captured and rejected by integer/UUID validation. I also leverage (str, Enum) subclasses on path parameters to enforce finite allowed options cleanly inside Swagger UI, alongside Body(embed=True) when a single JSON key wrapper is desired.

At application scale, I slice large backends into clean domain APIRouter instances bundling URL prefixes, OpenAPI tags, standardized 404/409 responses, and shared dependencies like rate limits or authentication guards, then mount them cleanly onto '/api/v1' or '/api/v2' prefixes without bloating main.py. For repetitive filtering endpoints, I consolidate query flags into one reusable Pydantic query model via Annotated[FilterParams, Query()], validate Header() and Cookie() metadata explicitly including underscore conversion rules, document parameter examples cleanly in Swagger schemas, separate optional path prefixes from multi-tenant sub-routers cleanly, and return empty Response(status_code=204) on deletes to avoid wasteful JSON serialization and empty network frames."`,
    codeExample: `from enum import Enum
from typing import Annotated
from fastapi import APIRouter, FastAPI, Path, Query
from fastapi.testclient import TestClient

class TrackName(str, Enum):
    python = "python"
    fastapi = "fastapi"

router = APIRouter(prefix="/api/v1/tracks", tags=["Tracks"])

@router.get("/featured")  # Static path MUST stay above dynamic /{track}/{item_id}!
def featured_tracks():
    return {"featured": ["fastapi", "python"]}

@router.get("/{track}/{item_id}")
def get_topic(
    track: TrackName,
    item_id: Annotated[int, Path(ge=1, le=500)],
    tags: Annotated[list[str], Query()] = [],
):
    return {"track": track.value, "item_id": item_id, "tags": tags}

app = FastAPI()
app.include_router(router)
# Input: GET /api/v1/tracks/fastapi/7?tags=async&tags=di
res = TestClient(app).get("/api/v1/tracks/fastapi/7", params=[("tags", "async"), ("tags", "di")])
print(res.status_code, res.json())
# Output: 200 {'track': 'fastapi', 'item_id': 7, 'tags': ['async', 'di']}`,
    diagramImage: 'images/fastapi-02-routing-params-apirouter.svg',
    diagramCaption:
      'Path/Query/Body Parameter Binding, Static Route Ordering, Enum Path Validation & Modular APIRouter Splits.',
    tags: ['FastAPI', 'Routing', 'APIRouter', 'Query', 'Path', 'Enum'],
    updatedAt: '2026-11-28',
    createdAt: 1764212900000,
  },
  {
    id: 'blog-fastapi-03-pydantic-v2-response-model',
    title: '03. Pydantic v2 Models, Response Filtering (response_model) & Leak Shield',
    course: 'FastAPI',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'UserIn vs UserInDB vs UserOut split, response_model secret filtering, ConfigDict(from_attributes/extra=forbid), PATCH exclude_unset=True & Discriminated Unions.',
    theoryDefinition:
      'FastAPI pairs Pydantic v2 schema modeling with dedicated response filtering (response_model=UserOut) so accidental extra attributes returned from SQLAlchemy ORM rows (hashed passwords, internal tokens, private admin columns) are stripped declaratively before HTTP serialization. Strict schemas utilize ConfigDict(from_attributes=True, extra="forbid"), @field_validator and cross-field @model_validator(mode="after") hooks, O(1) discriminated unions for polymorphic payloads, partial PATCH updates via model_dump(exclude_unset=True), and BaseSettings startup validation.',
    hinglishContent: `FastAPI security aur schema design me sabse bada rule hai ki **Input Schema**, **DB ORM Model**, aur **Output Response Schema** teen alag models hone chahiye — warna database se aaya \`hashed_password\` ek galti par poora client ko serialize ho sakta hai!

Diagram ke 3 pillars ko depth me samjhein:

1. **\`UserIn\` vs \`UserInDB\` vs \`UserOut\` & \`response_model\` Secret Shield:**
Kai developers sochte hain: "Jab maine function return type \`-> UserOut:\` likh diya toh alag se \`@app.post(..., response_model=UserOut)\` ki kya zaroorat?"
- Agar aap function ke andar ORM object \`db_user\` return karo aur Type hint mismatch kare (ya Pydantic filtering skip ho), toh secret columns leak ho sakte hain — jabki **\`response_model=UserOut\`** FastAPI ko explicit instruction deta hai ki return object me se sirf \`UserOut\` wali fields hi validate aur filter karke bahar bhejni hain!
- SQLAlchemy ORM models ko convert karne ke liye output model par **\`model_config = ConfigDict(from_attributes=True)\`** zaroor lagao!

2. **Pydantic v2 Validators, \`extra='forbid'\` & Cross-Field Checks:**
- **Mass-Assignment Lock:** Config me **\`ConfigDict(extra='forbid')\`** lagane par agar hacker payload me \`"role": "admin"\` bheje toh silent strip ki jagah seedha **HTTP 422 error** milta hai!
- \`@field_validator('email')\` single field clean/normalize karta hai, aur \`@model_validator(mode='after')\` multi-field checks (e.g. \`password == confirm_password\` ya \`start_date < end_date\`) run karta hai! \`@computed_field\` response JSON me runtime calculated fields add karta hai without DB storage.

3. **Partial PATCH Updates (\`exclude_unset=True\`), Discriminated Unions & \`BaseSettings\`:**
- **PATCH Update Trap:** Agar user ne sirf \`{"title": "New"}\` bheja aur aapne \`payload.model_dump()\` se DB update kiya toh bache hue fields \`None\` se overwrite ho jayenge! Hamesha **\`payload.model_dump(exclude_unset=True)\`** use karo jo sirf client ke bheje hue keys nikalta hai!
- Payment gateways jaisi polymorphic inputs me \`Field(discriminator="type")\` lagane se Rust engine **O(1)** time me exact model parse karta hai, aur **\`BaseSettings\`** startup par \`.env\` config safely validate karta hai!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"In FastAPI production services, I strictly separate incoming request schemas, internal database ORM entities, and outgoing response DTOs rather than passing raw database models out of endpoints. Decorating routes with response_model=UserOut — paired with ConfigDict(from_attributes=True) — instructs FastAPI to validate, coerce, and strip any unlisted ORM attributes such as hashed_password or internal audit flags declaratively before JSON serialization even when endpoints return full SQLAlchemy objects.

Within Pydantic v2 schemas, I apply ConfigDict(extra='forbid') on critical write inputs to reject unexpected privilege-escalation fields immediately with HTTP 422, leverage @field_validator for single-field normalization, and use @model_validator(mode='after') for cross-field invariants like password confirmation or date ranges. For high-performance multi-variant payloads, tagged Discriminated Unions via Field(discriminator='...') allow Rust's pydantic-core to select matching schemas in constant O(1) time without fallback scanning.

Two practical production habits complete my schema layer: partial PATCH routes exclusively apply payload.model_dump(exclude_unset=True) so omitted fields never overwrite existing database columns with None, response_model_exclude_unset=True slims outgoing JSON payloads further on bandwidth-constrained mobile endpoints, @computed_field adds derived read properties cleanly without storing redundant database columns or stale projections, and application configuration relies strictly on @lru_cache-backed pydantic-settings BaseSettings classes so missing API secrets abort container startup cleanly before accepting any live HTTP traffic in Kubernetes or Docker."`,
    codeExample: `from fastapi import FastAPI
from fastapi.testclient import TestClient
from pydantic import BaseModel, ConfigDict

class ProfilePatch(BaseModel):
    model_config = ConfigDict(extra="forbid")  # Blocks unpermitted keys like role="admin"!
    name: str | None = None
    bio: str | None = None

class PublicUserOut(BaseModel):
    id: int
    name: str

app = FastAPI()

@app.patch("/users/1", response_model=PublicUserOut)
def update_user(payload: ProfilePatch):
    # exclude_unset=True ignores 'bio' because caller only sent 'name'
    updates = payload.model_dump(exclude_unset=True)
    db_row = {"id": 1, "name": updates.get("name", "Old"), "hashed_password": "secret_argon2_hash"}
    return db_row  # response_model automatically strips 'hashed_password'!

# Input: PATCH {"name": "Rohit"} -> Verify secret strip & exclude_unset behavior
res = TestClient(app).patch("/users/1", json={"name": "Rohit"})
print(res.status_code, res.json(), "excluded_bio:", "bio" not in ProfilePatch(name="Rohit").model_dump(exclude_unset=True))
# Output: 200 {'id': 1, 'name': 'Rohit'} excluded_bio: True ('hashed_password' completely stripped!)`,
    diagramImage: 'images/fastapi-03-pydantic-v2-response-model.svg',
    diagramCaption:
      'In/DB/Out Schema Split, response_model Secret Stripping, extra=forbid, PATCH exclude_unset=True & Discriminated Unions.',
    tags: ['FastAPI', 'Pydantic v2', 'response_model', 'Security', 'Validation'],
    updatedAt: '2026-11-28',
    createdAt: 1764212800000,
  },
  {
    id: 'blog-fastapi-04-async-threadpool-lifespan',
    title: '04. Async vs Sync Endpoints: AnyIO ThreadPool, Blocking Traps & Lifespan',
    course: 'FastAPI',
    level: 'Advanced',
    status: 'Published',
    summary:
      'async def ASGI loop vs normal def AnyIO 40-thread pool execution, blocking requests.get freeze outage, asyncio.to_thread, aur @asynccontextmanager lifespan.',
    theoryDefinition:
      'FastAPI schedules async def path operations and dependencies directly onto the single-threaded ASGI event loop, requiring strict non-blocking I/O (httpx, asyncpg, aiofiles) so concurrent requests never stall. Synchronous def routes and sync dependencies run inside an AnyIO worker thread pool (default 40 limiter tokens) without freezing the event loop, while pure CPU workloads offload safely to ProcessPoolExecutor or external task queues. Modern FastAPI replaces deprecated startup/shutdown on_event hooks with a unified @asynccontextmanager lifespan managing pooled clients and engines cleanly.',
    hinglishContent: `FastAPI interviews ka #1 architecture sawaal: **"Agar mai ek \`async def\` route likhun aur uske andar \`time.sleep(5)\` ya \`requests.get()\` daal dun vs agar mai normal \`def\` route likhun, toh dono me kya farq padega?"**

Diagram ke teeno blocks ko carefully samjhein:

1. **\`async def\` vs Normal \`def\` Execution Model (Huge Performance Catch!):**
- **\`async def endpoint():\`** FastAPI ise seedhe **Main ASGI Event Loop Thread** par chalata hai! Agar andar true \`await httpx.get()\` ya \`await asyncpg\` hai toh ek thread hazaron concurrent requests handle karega — **LEKIN** agar aapne galti se \`time.sleep(2)\`, \`requests.get()\`, ya sync SQL \`psycopg2\` likh diya toh **poora FastAPI server saare users ke liye 2 seconds freeze ho jayega!**
- **Normal \`def endpoint():\`** FastAPI smartly usey Starlette/AnyIO ke **Worker Thread Pool (default 40 thread tokens)** par chala deta hai! Isliye sync DB calls bhi Event Loop ko block nahi kartin! **Same Rule Applies to \`Depends()\`:** Sync dependency AnyIO thread me chalti hai, async dependency directly loop par!

2. **CPU Work Offloading & ThreadPool Limits:**
Agar \`def\` route me heavy Python CPU loop chal raha ho toh CPython GIL ki wajah se 40 threads bhi core contention karti hain — heavy PDF/ML/Image CPU work ke liye \`ProcessPoolExecutor\` ya **Celery / ARQ queue** lagao! Agar \`async def\` ke andar kabhi legacy sync call majboori me chalani ho toh **\`await asyncio.to_thread(sync_fn, arg)\`** use karo! (Plus agar 40 AnyIO tokens badhao toh DB pool size bhi match rakhna mat bhoolna).

3. **Modern \`@asynccontextmanager\` \`lifespan\` (Bye-Bye \`on_event\`):**
Purane \`@app.on_event("startup")\` / \`"shutdown"\` deprecated ho chuke hain! Ab ek clean **\`lifespan(app: FastAPI)\`** async context manager likho:
- \`yield\` se PEHLE: Single shared \`httpx.AsyncClient\`, Postgres \`AsyncEngine\`, Redis pool, ya ML model \`app.state\` me load karo (har request par naya HTTP client kabhi mat banao!).
- \`yield\` ke BAAD: Graceful shutdown par saare pools cleanly dispose/close karo! (Testing me \`with TestClient(app):\` lagane par hi \`lifespan\` execute hota hai!).`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"FastAPI handles 'async def' and plain 'def' endpoints through fundamentally different execution paths. Path operations and dependencies defined with 'async def' run directly inside the single-threaded ASGI event loop — delivering ultra-high concurrency when paired with true non-blocking drivers like httpx.AsyncClient, asyncpg, or aiofiles, yet stalling every single concurrent user immediately if blocking code like requests.get() or time.sleep() runs inside them.

In contrast, FastAPI executes synchronous 'def' endpoints and synchronous dependencies inside AnyIO's worker thread pool (defaulting to 40 capacity tokens) so synchronous database drivers never block the main event loop. When legacy sync calls must run inside an async route, I wrap them cleanly with 'await asyncio.to_thread()', while pushing CPU-intensive Python loops out to ProcessPoolExecutor or external ARQ/Celery workers to bypass GIL limits.

For managing shared database connection pools, single reusable HTTPX AsyncClients, Redis clusters, and loaded ML inference weights across requests, I replace deprecated on_event hooks with a unified @asynccontextmanager lifespan function initializing resources onto app.state cleanly before yield and disposing engines gracefully on SIGTERM teardown — making sure integration tests wrap 'with TestClient(app) as client:' so startup and shutdown invariants are thoroughly verified before deployment."`,
    codeExample: `from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.testclient import TestClient

@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.shared_config = {"pool_active": True, "timeout_ms": 3000}
    yield
    app.state.shared_config["pool_active"] = False

app = FastAPI(lifespan=lifespan)

@app.get("/health")
async def read_health(request: Request):
    return request.app.state.shared_config

# Input: 'with TestClient(app):' triggers FastAPI @asynccontextmanager lifespan startup & teardown!
with TestClient(app) as client:
    resp = client.get("/health").json()
print({"duringRequest": resp, "afterContextClosed": app.state.shared_config["pool_active"]})
# Output: {'duringRequest': {'pool_active': True, 'timeout_ms': 3000}, 'afterContextClosed': False}`,
    diagramImage: 'images/fastapi-04-async-threadpool-lifespan.svg',
    diagramCaption:
      'async def ASGI Loop vs AnyIO 40-Thread Pool, Blocking Freeze Prevention & @asynccontextmanager Lifespan Shutdown.',
    tags: ['FastAPI', 'Asyncio', 'AnyIO', 'Lifespan', 'Performance'],
    updatedAt: '2026-11-28',
    createdAt: 1764212700000,
  },
  {
    id: 'blog-fastapi-05-depends-di-yield',
    title: '05. Dependency Injection: Depends(), Request Tree Caching & yield Teardown',
    course: 'FastAPI',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Recursive Depends() hierarchy, automatic per-request use_cache=True deduplication, callable class dependencies, yield cleanup traps, aur dependency_overrides.',
    theoryDefinition:
      'FastAPI features a declarative recursive Dependency Injection graph resolved automatically via Depends() and Security(). By default (use_cache=True), shared sub-dependencies such as get_db_session execute once per incoming HTTP request and share their single resolved object across the entire dependency tree cleanly. Generator dependencies using try/yield/finally handle setup and deterministic resource teardown around requests, while class callables (__call__) encapsulate parameterized filters and app.dependency_overrides swaps dependencies cleanly in isolated test suites.',
    hinglishContent: `FastAPI ka **\`Depends()\` Dependency Injection (DI)** system itna clean aur powerful hai ki bina kisi heavy IoC XML/container config ke aap modular auth, database sessions, pagination, aur rate limits cleanly share kar sakte ho!

Diagram ke teeno blocks ko step-by-step samjhein:

1. **Recursive Dependency Graph & Request Caching (\`use_cache=True\`):**
Socho ek route me 3 cheezein inject hain: \`get_current_user\`, \`require_org_admin\`, aur \`audit_logger\` — aur **teeno** andar \`Depends(get_db)\` call karte hain! Kya ek HTTP request me 3 alag DB sessions khulenge?
**BILKUL NAHI!** FastAPI by default **\`use_cache=True\`** rakhta hai — matlab poore request lifecycle me \`get_db()\` **sirf EK baar execute** hota hai aur uska resolved session saare sub-dependencies me share hota hai! (Agar kisi rare case me har call par fresh unique token chahiye toh \`Depends(gen_nonce, use_cache=False)\` pass karein).
- Configurable Paginator/Permissions banane ke liye **Callable Class** (\`class Pagination: def __call__(self, page: int = 1, ...)\`) super readable pattern hai!

2. **\`yield\` Dependencies & Cleanup Ordering Traps:**
Database transaction ya HTTP client cleanup ke liye \`async def get_db(): try: yield session finally: await session.close()\` likho — setup endpoint se pehle aur cleanup \`finally\` block me endpoint ke baad deterministically run hota hai!
- **Important Caution:** \`yield\` dependency ke andar cleanup code me agar transaction commit/rollback exception handle karna ho toh \`except:\` me \`rollback()\` + re-raise zaroor karo, aur agar endpoint \`StreamingResponse\` return karta hai toh DB session premature close na ho iska dhyan rakho (generator ke andar apna scoped session kholo!).

3. **Router-Level Guards & Zero-Mock \`dependency_overrides\` Testing:**
Agar pure admin router par auth lagana hai aur endpoint ko \`user\` object nahi chahiye toh \`APIRouter(dependencies=[Depends(require_admin)])\` lagao!
Aur tests likhte waqt \`unittest.mock.patch\` hacks ki jagah sidha **\`app.dependency_overrides[get_db] = get_test_db\`** lagao (bas pytest fixture teardown me \`app.dependency_overrides.clear()\` karna mat bhoolna!).`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"FastAPI provides a recursive, declarative Dependency Injection engine driven by Depends() and Security(). A single endpoint can depend on an authorization guard, which depends on JWT verification, which in turn depends on a database session provider. By default, FastAPI caches resolved dependencies per incoming HTTP request via use_cache=True — meaning even if multiple sub-dependencies request get_db(), it executes once and shares the exact same transactional session across the entire request tree unless use_cache=False is explicitly passed.

For resource management, dependencies authored as generators with try / yield / finally perform deterministic setup before the route runs and teardown afterward — though I ensure exceptions inside yield blocks trigger explicit session rollbacks cleanly, and avoid binding short-lived yield DB sessions across long-lived StreamingResponse generators. For parameterized reusable components like sorting or pagination, callable classes implementing __call__ pair cleanly with Annotated aliases.

Finally, router-level and global 'dependencies=[Depends(...)]' enforce API key verification, tenant isolation, or rate checks uniformly across entire modules without polluting handler function signatures. For parameterized reusable filters like pagination, callable classes implementing __call__ combine seamlessly with Annotated aliases, while app.dependency_overrides swaps production PostgreSQL pools, Redis caches, or external OAuth identity providers deterministically inside isolated pytest fixtures (always reset cleanly via dependency_overrides.clear() during fixture teardown) without ever resorting to brittle global monkey-patching hacks."`,
    codeExample: `from typing import Annotated
from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient

call_counter = 0

def get_db_tag() -> str:
    global call_counter
    call_counter += 1
    return f"conn#{call_counter}"

def get_user(db: Annotated[str, Depends(get_db_tag)]) -> dict[str, str]:
    return {"user": "rohit", "using": db}

app = FastAPI()

@app.get("/check")
def check_di(db: Annotated[str, Depends(get_db_tag)], user: Annotated[dict[str, str], Depends(get_user)]):
    return {"directDb": db, "userSubDepDb": user["using"], "totalExecutions": call_counter}

# Input: Request hits /check where BOTH handler and sub-dep require get_db_tag()
res = TestClient(app).get("/check").json()
print(res)
# Output: {'directDb': 'conn#1', 'userSubDepDb': 'conn#1', 'totalExecutions': 1} (Per-request DI cache hit!)`,
    diagramImage: 'images/fastapi-05-depends-di-yield.svg',
    diagramCaption:
      'Recursive Depends() Tree, use_cache=True Deduplication, yield Cleanup & app.dependency_overrides Testing.',
    tags: ['FastAPI', 'Dependency Injection', 'Depends', 'yield', 'Testing'],
    updatedAt: '2026-11-28',
    createdAt: 1764212600000,
  },
];
