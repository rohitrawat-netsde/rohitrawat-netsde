import type { BlogPost } from './blogsPortal';

export const DJANGO_BASICS_BLOGS: BlogPost[] = [
  {
    id: 'blog-django-01-mtv-wsgi-asgi-middleware',
    title: '01. Django Core Architecture: MTV vs MVC, WSGI vs ASGI & Middleware Pipeline',
    course: 'Django',
    level: 'Beginner',
    status: 'Published',
    summary:
      'MTV vs MVC difference, Onion Middleware request/response order, SessionMiddleware ordering trap, WSGI vs ASGI Uvicorn/Channels & environment settings split.',
    theoryDefinition:
      'Django implements the Model-Template-View (MTV) architectural pattern where Models manage PostgreSQL/SQL schemas via the ORM, Templates render escaped HTML presentation, Views execute request business logic, and Django itself acts as the Controller through URL routing and WSGI/ASGI dispatch. Incoming requests pass top-to-bottom through ordered middleware layers before invoking views and return bottom-up cleanly. Production setups isolate modular settings by environment and choose WSGI (Gunicorn) for synchronous workloads or ASGI (Uvicorn/Daphne) for Django 5 async views and WebSockets.',
    hinglishContent: `Django enterprise Python backends me apni **"Batteries Included"** architecture ke liye famous hai — par sabse pehle interview me poochha jaata hai ki **Django MVC ke bajaye MTV kyun kehlata hai**, aur \`MIDDLEWARE\` list ka exact order kyun break hota hai!

Diagram ke teeno architecture blocks ko step-by-step samjhein:

1. **MTV / MVT Architecture vs Traditional MVC:**
- **Model (\`models.py\`):** Database schema, SQL queries, validation rules, aur business data layer.
- **Template (\`templates/*.html\`):** Presentation layer jo automatic XSS HTML escaping ke saath UI render karta hai.
- **View (\`views.py\`):** Python request handler jo DB se data laakar JSON ya Template return karta hai — **Important:** Classic MVC me jise *Controller action* kehte hain, Django me uska naam **View** hai, aur poora framework (URL Dispatcher + WSGI/ASGI) khud **Controller** ki bhumika nibhata hai! Modular codebase me \`config/\` folder + independent \`apps/\` rakho.

2. **Onion Middleware Pipeline & Order Traps:**
Django \`MIDDLEWARE\` list har request ko **Top-to-Bottom** aur har response ko **Bottom-to-Top** process karti hai!
- Modern callable factory middleware me \`get_response(request)\` ke upar pre-processing aur neeche post-processing hoti hai!
- **Critical Order Trap:** \`SessionMiddleware\` hamesha \`AuthenticationMiddleware\` ke **UPAR** hona chahiye (kyunki Auth middleware \`request.session\` padhta hai!), aur \`SecurityMiddleware\` sabse top par HSTS/HTTPS enforce karta hai!

3. **\`wsgi.py\` vs \`asgi.py\` & Environment Settings Split:**
Traditional synchronous CRUD aur DRF APIs **Gunicorn WSGI** par rock-solid chalti hain — jabki **Django 5 Async Views**, Streaming SSE, ya **Django Channels WebSockets** ke liye **Uvicorn / Daphne ASGI** lagate hain! Kabhi ek single \`settings.py\` me dev aur prod mix mat karo: \`settings/base.py\`, \`dev.py\`, aur \`prod.py\` split karke \`DJANGO_SETTINGS_MODULE\` se load karo — aur prod me hamesha **\`DEBUG = False\`** + explicit \`ALLOWED_HOSTS\` + strong env \`SECRET_KEY\` rakhein!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Django follows the Model-Template-View (MTV) architecture rather than traditional Model-View-Controller naming. Models encapsulate database schemas and ORM persistence, Templates govern presentation with automatic HTML escaping, Views implement request-handling business logic (analogous to MVC controller actions), and Django's framework core — URL routing and WSGI/ASGI dispatching — acts as the Controller itself. Keeping projects structured cleanly with a central config package and cohesive domain apps under apps/ avoids circular cross-module coupling as teams grow.

Requests traverse Django's MIDDLEWARE list top-to-bottom like onion layers before invoking the resolved view, then unwind bottom-to-top on the response. Modern factory middleware executes pre-logic before calling get_response(request) and post-logic afterward. Ordering here is non-negotiable: SecurityMiddleware must wrap requests earliest for HTTPS enforcement, and SessionMiddleware must sit strictly above AuthenticationMiddleware so session storage is initialized before request.user resolves.

For server runtimes, synchronous CRUD and REST services run reliably under WSGI with Gunicorn workers, whereas Django 5 async views, streaming endpoints, SSE telemetry, and Django Channels WebSockets run over ASGI with Uvicorn or Daphne. Finally, I split configuration cleanly into base, dev, and prod settings modules driven by DJANGO_SETTINGS_MODULE environment variables, keeping DEBUG set strictly to False, explicit ALLOWED_HOSTS configured, and SECRET_KEY loaded safely outside source control in production clusters while pinning clean logging and database timeouts globally across multi-worker container clusters for predictable fail-fast stability."`,
    codeExample: `import time

# Modern Django Callable Middleware Pattern (Pre -> View -> Post timing header)
def request_timing_middleware(get_response):
    def middleware(request: dict[str, str]):
        start = time.perf_counter()
        response = get_response(request)
        elapsed_ms = round((time.perf_counter() - start) * 1000, 3)
        response["headers"]["X-Process-Time-Ms"] = str(elapsed_ms)
        return response
    return middleware

def sample_view(req: dict[str, str]):
    return {"status": 200, "body": f"path={req['path']}", "headers": {}}

# Input: Wrap sample_view inside Django onion middleware and process GET /api/orders
wrapped = request_timing_middleware(sample_view)
out = wrapped({"path": "/api/orders"})
print({"status": out["status"], "hasTimingHeader": "X-Process-Time-Ms" in out["headers"], "body": out["body"]})
# Output: {'status': 200, 'hasTimingHeader': True, 'body': 'path=/api/orders'}`,
    diagramImage: 'images/django-01-mtv-wsgi-asgi-middleware.svg',
    diagramCaption:
      'Django MTV vs MVC Roles, Onion Middleware Stack Order & WSGI vs ASGI / Environment Settings Split.',
    tags: ['Django', 'Architecture', 'MTV', 'Middleware', 'WSGI', 'ASGI'],
    updatedAt: '2026-11-29',
    createdAt: 1764214000000,
  },
  {
    id: 'blog-django-02-urls-views-templates',
    title: '02. URL Dispatcher, FBV vs CBV Generics, MRO Mixins & Template Engine',
    course: 'Django',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Typed path converters & reverse() namespacing, Function vs Class-Based Generic Views, LoginRequiredMixin MRO trap, @method_decorator & Template auto-escaping.',
    theoryDefinition:
      'Django dispatches HTTP traffic using ordered path() expressions with built-in typed converters (int, slug, uuid, str) organized via app_name namespaces and include() trees, resolved dynamically via reverse() and {% url %}. Views balance explicit Function-Based Views (FBVs) for complex custom logic against reusable Class-Based Generic Views (ListView, DetailView, UpdateView), where authentication mixins must sit leftmost in MRO and decorators wrap dispatch() via @method_decorator. Django Template Language enforces automatic XSS escaping cleanly unless bypassed intentionally.',
    hinglishContent: `Django URL routing, Views choose karne ki strategy (**FBV vs CBV**), aur Template engine ke security rules har full-stack Python interview ka hissa hote hain!

Diagram ke teeno blocks ko carefully samjhein:

1. **Typed URL Converters & Namespacing (\`reverse()\` / \`{% url %}\`):**
Purane regex \`url()\` ki jagah clean typed \`path('orders/<uuid:order_id>/', view, name='detail')\` lagao (\`int\`, \`str\`, \`slug\`, \`uuid\`, \`path\`)!
Har app ke \`urls.py\` me **\`app_name = 'orders'\`** set karke root \`urls.py\` me \`include('apps.orders.urls')\` mount karo! Code me kabhi hardcoded string \`"/orders/5/"\` mat likho — hamesha **\`reverse('orders:detail', kwargs={'order_id': ...})\`** ya template me **\`{% url 'orders:detail' order.id %}\`** use karo taaki future URL rename par app na toote!

2. **FBV vs CBV (Class-Based Generic Views) & MRO Mixin Trap:**
- **Function-Based Views (FBV):** Explicit flat Python code, clean decorators (\`@login_required\`), aur custom multi-model flows ke liye best!
- **Class-Based Views (CBV):** Standard repetitive CRUD pages (\`ListView\`, \`DetailView\`, \`UpdateView\`) kam code me banata hai — lekin 2 traps yaad rakho:
  1) **MRO Order:** **\`class OrderEditView(LoginRequiredMixin, UpdateView):\`** — \`LoginRequiredMixin\` hamesha **LEFT-MOST** rakhna zaroori hai taaki unauthenticated user view run karne se pehle redirect ho!
  2) **Thread-Safety Bug:** CBV har request par naya instance banata hai, par shared class attributes par mutable state store karna ya \`dispatch()\` ke bina view decorators lagana galat hai — CBV me hamesha **\`@method_decorator(cache_page(60), name='dispatch')\`** lagao!

3. **Django Template Language (DTL), Auto-Escaping & Context Processors:**
\`{% extends 'base.html' %}\` + \`{% block content %}\` DRY layout inheritance deta hai! Django \`{{ user_bio }}\` me \`<script>\` tags automatically HTML-escape karta hai — kabhi untrusted user input par \`|safe\` filter bina \`bleach\`/\`nh3\` sanitization ke mat lagao! Plus **Context Processors** har HTML render par run hote hain isliye unme heavy database queries kabhi mat daalo!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Django's URL dispatcher matches incoming paths sequentially against typed path() converters such as int, slug, and uuid rather than verbose regexes unless complex parsing requires re_path(). By grouping feature routes with app_name namespaces and root include() mounts, I avoid brittle hardcoded paths and generate URLs dynamically using reverse() or {% url %} tags.

When choosing between Function-Based Views and Class-Based Generic Views, I use FBVs whenever business flows involve complex multi-service orchestration because explicit control flow stays trivial to read and trace. I reserve CBVs like ListView, DetailView, and UpdateView for predictable CRUD patterns cleanly avoiding excessive mixin chains. With CBVs, two rules are critical: authentication mixins such as LoginRequiredMixin must occupy the leftmost base-class position per Python's MRO so permission checks execute first, and view decorators wrap via @method_decorator rather than raw function decoration.

In the template layer, base.html inheritance blocks and reusable custom template tags eliminate markup duplication across views, while Django's Template Language enforces automatic XSS character escaping by default unless explicitly bypassed via '|safe' (reserved strictly for HTML pre-sanitized with nh3 or bleach). Furthermore, because Context Processors execute on every single rendered HTML response, I keep them completely free of expensive uncached database lookups or external HTTP calls so page render latency stays consistently low across every server-rendered template response."`,
    codeExample: `import re

# Simulated Typed URL Path Resolver + XSS Auto-Escape Helper (like Django DTL)
UUID_RE = re.compile(r"^/orders/(?P<order_id>[0-9a-f-]{36})/$")

def resolve_order_url(path: str) -> dict[str, str] | None:
    m = UUID_RE.match(path)
    return {"view": "orders:detail", "order_id": m.group("order_id")} if m else None

def escape_html(raw: str) -> str:
    return raw.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")

# Input: Match typed UUID URL path and safely render untrusted user input in DTL template
matched = resolve_order_url("/orders/550e8400-e29b-41d4-a716-446655440000/")
safe_bio = escape_html("<script>alert(1)</script>Hello Django")
print({"matched": matched, "escapedHtml": safe_bio})
# Output: {'matched': {'view': 'orders:detail', 'order_id': '550e8400-e29b-41d4-a716-446655440000'}, 'escapedHtml': '&lt;script&gt;alert(1)&lt;/script&gt;Hello Django'}`,
    diagramImage: 'images/django-02-urls-views-templates.svg',
    diagramCaption:
      'Typed URL Converters & reverse(), FBV vs CBV Leftmost MRO Mixin Order & DTL Auto-Escaping / Context Processors.',
    tags: ['Django', 'URLs', 'Views', 'CBV', 'Templates', 'XSS'],
    updatedAt: '2026-11-29',
    createdAt: 1764213900000,
  },
  {
    id: 'blog-django-03-models-managers-migrations',
    title: '03. Django Models, Lazy QuerySets, Constraints & Zero-Downtime Migrations',
    course: 'Django',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Meta CheckConstraint/UniqueConstraint/Composite Indexes, Custom QuerySet Managers, full_clean vs save trap, lazy QuerySet evaluation, & RunPython migrations.',
    theoryDefinition:
      'Django ORM models encode relational schemas declaratively, enforcing database-level integrity through Meta UniqueConstraint, CheckConstraint, and composite Index definitions alongside chainable custom QuerySets exposed via .as_manager(). Model.save() deliberately skips Model.full_clean() validation unless invoked explicitly or routed through Forms/Serializers. QuerySets execute lazily — building AST SQL until iterated, sliced, or counted, preferring .exists() and .iterator() for efficiency — while safe zero-downtime migrations follow Expand-and-Contract rollouts and apps.get_model() inside RunPython.',
    hinglishContent: `Django ORM developers ka sabse bada dost hai — par **Lazy QuerySets** kab DB hit karte hain, \`save()\` validation kyun skip karta hai, aur production database lock kiye bina **Migrations** kaise chalate hain yeh samajhna zaroori hai!

Diagram ke 3 pillars ko detail me dekhein:

1. **Model Constraints, Indexes & Custom Chainable Managers:**
- Sirf Python validation par bharosa mat karo — DB-level protection ke liye \`class Meta: constraints = [UniqueConstraint(...), CheckConstraint(condition=Q(qty__gt=0), name='qty_pos')]\` aur fast dashboard sorting ke liye **Composite Indexes** (\`models.Index(fields=['tenant_id', '-created_at'])\`) lagao!
- Abstract Base Model (\`class Meta: abstract = True\`) \`created_at\`/\`updated_at\` zero extra JOIN tables ke saath share karta hai! Plus \`class OrderQuerySet(models.QuerySet): def paid(self): ...\` ko **\`objects = OrderQuerySet.as_manager()\`** banakar \`Order.objects.paid().recent()\` chaining enable karo!
- **Trap:** \`order.save()\` automatic \`full_clean()\` NAHI chalata — ModelForms ya explicit \`full_clean()\` chalana zaroori hai!

2. **Lazy QuerySets & Evaluation Costs:**
\`qs = Order.objects.filter(paid=True)\` likhne par **0 SQL queries** chalti hain! SQL tabhi chalta hai jab QuerySet **evaluate** ho: \`for x in qs\`, slicing \`qs[:5]\`, \`list(qs)\`, \`len(qs)\`, ya \`bool(qs)\`!
- **Fast Checks:** Agar sirf check karna ho data hai ya nahi toh \`if qs:\` (poori rows load karta hai!) ke bajaye **\`if qs.exists():\`** lagao, aur count ke liye \`len(qs)\` ki jagah **\`qs.count()\`** lagao! Lakhs of rows script me \`qs.iterator(chunk_size=2000)\` se O(1) RAM stream karein!

3. **Zero-Downtime Migrations Workflow:**
\`makemigrations\` -> **\`python manage.py sqlmigrate app 0004\`** (pehle SQL audit karo!) -> \`migrate\`!
- **Production Rule (Expand & Contract):** Running app ke saath kabhi live column sidhe delete ya rename mat karo (old pods crash honge!) — pehle nullable naya column add karo, \`RunPython\` backfill karo, new code deploy karo, tab old column drop karo! Aur \`RunPython\` me kabhi direct \`from orders.models import Order\` mat likho — hamesha historical **\`apps.get_model('orders', 'Order')\`** use karo!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Django Models let me push relational invariants directly into PostgreSQL using Meta CheckConstraint, conditional UniqueConstraint, and composite Index definitions so bad data is rejected regardless of entry path — recognizing that Model.save() skips Model.full_clean() unless triggered explicitly or via Forms and Serializers. For DRY reusable domain queries, I prefer defining custom QuerySet methods exposed via .as_manager() so filters stay chainable across views and background workers, and use abstract base classes for shared audit timestamps without multi-table JOIN penalties.

Understanding QuerySet laziness prevents subtle bottlenecks. Chaining .filter(), .exclude(), and .order_by() incurs zero database cost until evaluation occurs through iteration, slicing, casting to list, len(), or boolean checks. Because bool(qs) and len(qs) pull full rows into Python's _result_cache, I use .exists() for presence checks, .count() for SQL COUNT(*), and .iterator(chunk_size=2000) for batch jobs cleanly.

Finally, for safe zero-downtime schema deployments across live containers, I inspect generated SQL upfront via 'sqlmigrate', verify backward-compatible nullability before shifting columns, pair RunPython data backfill migrations strictly with historical apps.get_model() lookups rather than live model imports so schema history never breaks, run batch migrations cleanly inside chunked loops, and follow two-phase Expand-and-Contract rollouts rather than dropping or renaming active columns directly underneath older running application pods during zero-downtime blue/green container releases without locking busy tables."`,
    codeExample: `from dataclasses import dataclass

# Simulated Lazy QuerySet Chain + Expand-and-Contract Check
@dataclass
class FakeOrder:
    id: int
    paid: bool
    amount: int

class LazyOrderQuery:
    def __init__(self, rows: list[FakeOrder]):
        self._rows, self._filters, self.sql_hits = rows, [], 0

    def filter_paid(self):
        self._filters.append(lambda o: o.paid)  # Lazy: zero execution yet!
        return self

    def count(self) -> int:
        self.sql_hits += 1  # Evaluates directly as COUNT(*)
        return sum(1 for r in self._rows if all(f(r) for f in self._filters))

# Input: Chain filter_paid() on 3 orders without evaluating until .count()
orders = [FakeOrder(1, True, 500), FakeOrder(2, False, 300), FakeOrder(3, True, 900)]
qs = LazyOrderQuery(orders).filter_paid()
hits_before = qs.sql_hits
total_paid = qs.count()
print({"hitsBeforeEval": hits_before, "hitsAfterCount": qs.sql_hits, "paidOrders": total_paid})
# Output: {'hitsBeforeEval': 0, 'hitsAfterCount': 1, 'paidOrders': 2}`,
    diagramImage: 'images/django-03-models-managers-migrations.svg',
    diagramCaption:
      'Meta DB Constraints & Custom Managers, Lazy QuerySet Evaluation Rules & RunPython Expand-Contract Migrations.',
    tags: ['Django', 'ORM', 'Models', 'QuerySet', 'Migrations'],
    updatedAt: '2026-11-29',
    createdAt: 1764213800000,
  },
  {
    id: 'blog-django-04-orm-optimization-nplus1',
    title: '04. ORM Performance Mastery: N+1 (select_related / prefetch_related), F() & Q()',
    course: 'Django',
    level: 'Advanced',
    status: 'Published',
    summary:
      'select_related SQL JOIN vs prefetch_related Prefetch() IN-batching, hidden .filter() N+1 reset trap, atomic F()/Q(), aggregate vs annotate & bulk_create caveat.',
    theoryDefinition:
      'Django eliminates N+1 ORM queries using select_related() (generating SQL JOINs in one query for ForeignKey and OneToOneField parents) and prefetch_related() (issuing two SQL queries linked via WHERE IN (...) in Python cleanly for ManyToManyField and reverse ForeignKey collections, customizable via Prefetch objects). High-concurrency updates remain atomic via database-side F() expressions and complex filters compose via Q() objects, while only()/defer(), values_list(), aggregate()/annotate(), and batched bulk_create()/bulk_update() maximize throughput cleanly.',
    hinglishContent: `Django REST APIs me jab page load par 200+ SQL queries jaati dikhein toh samajh jao **N+1 Query Problem** ho rahi hai! \`select_related\`, \`prefetch_related\`, aur \`F()\` expressions se aap millisecond performance paa sakte hain!

Diagram ke teeno optimization pillars ko samjhein:

1. **Eliminating N+1 Queries (\`select_related\` vs \`prefetch_related\`):**
- **\`select_related('customer', 'address')\` (SQL JOIN — 1 Query):** Sirf single-object **ForeignKey / OneToOneField** ke liye use hota hai! Ek hi SQL \`JOIN\` query me parent rows saath aati hain!
- **\`prefetch_related('tags', Prefetch('items', queryset=...))\` (2 Queries + Python Join):** **ManyToMany** ya reverse **ForeignKey** (\`order.items.all()\`) ke liye lagta hai! Pehle Orders laata hai, phir ek \`WHERE order_id IN (...)\` query se saare items batch load karta hai!
- **Hidden Trap Alert!** Agar aapne \`prefetch_related('items')\` ke baad Python template/code me **\`order.items.filter(active=True)\`** call kiya, toh cache bypass hokar dobara **N+1 queries** chal jayengi! Filtered prefetch ke liye hamesha **\`Prefetch('items', queryset=Item.objects.filter(active=True), to_attr='active_items')\`** lagayein!

2. **Atomic \`F()\`, Complex \`Q()\`, \`aggregate\` vs \`annotate\` & Projections:**
- **\`F('stock') - 1\` (Race-Condition Zero!):** \`product.stock -= 1; product.save()\` concurrent traffic me lost updates deta hai! \`Product.objects.filter(id=1, stock__gt=0).update(stock=F('stock') - 1)\` sidhe Postgres SQL me atomically update karta hai!
- **\`Q()\`:** Complex OR (\`|\`) aur NOT (\`~\`) SQL trees cleanly compose karta hai.
- **\`aggregate()\` vs \`annotate()\`:** \`aggregate\` poore table ka 1 summary dict deta hai; \`annotate\` har single row par computed column (\`Count('orders')\`, \`Sum('total')\`) jodta hai! Memory bachane ke liye \`only()\`, \`defer()\`, ya dict/tuple **\`values_list('id', flat=True)\`** use karein!

3. **\`bulk_create\`, Connection Persistence (\`CONN_MAX_AGE\`) & Profiling:**
1000 rows insert karne me \`bulk_create(objs, batch_size=1000)\` 5 seconds se ~40ms par le aata hai — par **Catch Yaad Rakho:** \`bulk_create\` aur \`qs.update()\` **\`Model.save()\` aur Signals (\`post_save\`) trigger NAHI karte!** Production me **\`CONN_MAX_AGE = 60\` + \`CONN_HEALTH_CHECKS = True\`** + **PgBouncer** aur \`django-debug-toolbar\` / \`assertNumQueries()\` se verify karein!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Eliminating N+1 SQL bottlenecks is the single biggest lever in Django ORM performance. I match eager-loading helpers strictly to relation cardinality: select_related() performs a single SQL JOIN cleanly for forward ForeignKey and OneToOne relations, whereas prefetch_related() executes two queries linked by WHERE IN (...) and stitches results in Python for ManyToMany and reverse ForeignKey sets. Crucially, invoking .filter() or .order_by() on an already prefetched relation later silently discards the cache and re-triggers N+1 queries — so I pass filtered subqueries upfront inside a Prefetch(..., to_attr=...) object instead.

For concurrent mutations, I never read-modify-save counters in Python; F() expressions push arithmetic directly into atomic SQL updates alongside conditional Q() expressions for OR/NOT trees. I use aggregate() for whole-queryset totals, annotate() for per-row summaries, and values_list() or only()/defer() when trimming heavyweight JSON or text columns from serialization lists.

For batch workloads, bulk_create(batch_size=1000) and bulk_update() reduce thousands of individual database round trips down to milliseconds, bearing in mind that bulk updates and QuerySet.update() bypass Model.save() overrides and Django ORM signals completely. Finally, I configure persistent connections cleanly via CONN_MAX_AGE=60 paired with CONN_HEALTH_CHECKS=True (or PgBouncer connection pooling at high worker counts) and audit SQL budgets routinely in staging using django-debug-toolbar, EXPLAIN ANALYZE plans, and strict assertNumQueries() test assertions on every paginated endpoint."`,
    codeExample: `// Example Input SQL Plan Comparison: N+1 Loop vs Eager ORM Optimization (Django 5)
# 1. BAD N+1 (1 + 50 queries):
# for order in Order.objects.all()[:50]: print(order.user.email, [t.name for t in order.tags.all()])

# 2. OPTIMAL (2 total queries: 1 JOIN via select_related + 1 IN batch via prefetch_related):
# qs = Order.objects.select_related("user").prefetch_related("tags")[:50]

# Atomic race-free decrement using SQL F() expression simulation:
stock_db = {"sku_1": 10}
def atomic_decrement(sku: str, qty: int) -> bool:
    if stock_db[sku] >= qty:
        stock_db[sku] -= qty  # Represents SQL: UPDATE stock SET count = count - qty WHERE count >= qty
        return True
    return False

# Input: Purchase 3 units safely via atomic F()-style check + verify query reduction math
ok = atomic_decrement("sku_1", 3)
print({"purchaseOk": ok, "remaining": stock_db["sku_1"], "queriesReduced": "51 -> 2"})
# Output: {'purchaseOk': True, 'remaining': 7, 'queriesReduced': '51 -> 2'}`,
    diagramImage: 'images/django-04-orm-optimization-nplus1.svg',
    diagramCaption:
      'select_related JOIN vs Prefetch() Batched IN, Atomic F()/Q() Updates & bulk_create / CONN_MAX_AGE Best Practices.',
    tags: ['Django', 'ORM', 'N+1 Queries', 'select_related', 'prefetch_related', 'F()'],
    updatedAt: '2026-11-29',
    createdAt: 1764213700000,
  },
  {
    id: 'blog-django-05-transactions-signals-oncommit',
    title: '05. Transactions (atomic / select_for_update), on_commit() & Django Signals Traps',
    course: 'Django',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Autocommit vs transaction.atomic() SAVEPOINT bug, select_for_update(skip_locked), Celery transaction.on_commit race fix, aur Signals sync pitfalls.',
    theoryDefinition:
      'While Django executes in autocommit mode by default, multi-step financial or inventory workflows require transaction.atomic() blocks (plus select_for_update(skip_locked=True) for pessimistic row locking). Catching DatabaseError inside an outer atomic block without an inner SAVEPOINT corrupts subsequent Postgres queries in that transaction. Asynchronous side effects like Celery tasks or webhooks must wrap inside transaction.on_commit() so background workers never race ahead of Postgres commits, whereas explicit domain services are preferred over synchronous Django Signals.',
    hinglishContent: `Banking, wallet transfer, aur e-commerce inventory systems me \`transaction.atomic()\` ke andar ek galti database ko **TransactionManagementError** ya Celery worker **\`DoesNotExist\` race condition** me daal sakti hai!

Diagram ke teeno critical blocks ko dhyan se samjhein:

1. **\`transaction.atomic()\`, SAVEPOINT Catch Bug & \`select_for_update()\`:**
By default Django **Autocommit** me chalta hai — har \`.save()\` turant commit hota hai! Multi-table writes ko **\`with transaction.atomic():\`** ke andar rakho taaki error aane par poora block atomically **ROLLBACK** ho!
- **Postgres Catch Bug:** Agar aapne \`with transaction.atomic():\` ke andar \`try: obj.save() except IntegrityError: pass\` likha aur aage ek aur SQL chalaya, toh Postgres *"current transaction is aborted"* error dega! Sahi rule: fallback SQL chalane ke liye andar **nested \`with transaction.atomic():\` SAVEPOINT** wrap karo!
- Concurrent double-spending rokne ke liye \`Order.objects.select_for_update(skip_locked=True)\` row-level pessimistic lock lagao!

2. **Celery Race Condition Fix (\`transaction.on_commit()\`):**
**Real Production Bug:** User ne Order pay kiya -> \`with transaction.atomic(): order.save(); send_invoice_task.delay(order.id)\` likh diya! Redis + Celery worker itna fast hota hai ki woh **Postgres COMMIT complete hone se PEHLE** DB query maarta hai — aur **\`Order.DoesNotExist\`** crash ho jaata hai!
**Exact Fix:** Hamesha **\`transaction.on_commit(lambda: send_invoice_task.delay(order.id))\`** use karo! Yeh hook sirf tab execute hota hai jab Postgres transaction **100% durably commit** ho jaye — aur rollback par bilkul trigger nahi hota!

3. **Django Signals (\`post_save\`) Traps & Service Layer Alternative:**
- **Myth Bust:** Log sochte hain Signals async hote hain — **GALAT!** \`post_save\` 100% **Synchronous** same request thread me run hota hai! Agar \`post_save\` ne slow email/HTTP bheja toh user ka response slow hoga!
- Signals codebase ko hidden side-effects se spaghetti bana dete hain aur \`bulk_create()\`/\`.update()\` par chalte bhi nahi! Jahan aap caller code own karte ho wahan explicit **\`orders/services.py\`** functions likho! Jab third-party hooks ke liye Signals lagane hi padein toh \`AppConfig.ready()\` me import karo aur duplicate registration rokne ke liye **\`dispatch_uid="..."\`** zaroor pass karo!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"While Django defaults to autocommit per query, multi-step mutations such as wallet transfers or order creation require 'with transaction.atomic():' blocks so failures roll back cleanly together. Under Postgres, catching an IntegrityError inside an atomic block leaves the outer SQL transaction marked broken unless the failing statement itself runs inside a nested 'with transaction.atomic():' SAVEPOINT. For contentious inventory or payment queues, I pair atomic blocks with pessimistic row locking via select_for_update(nowait=True or skip_locked=True).

A subtle production pitfall occurs when firing webhooks or enqueueing Celery jobs directly inside an atomic block: fast Celery workers execute before the outer database transaction commits, crashing on DoesNotExist or reading stale data. Wrapping side effects inside 'transaction.on_commit(lambda: task.delay(id))' guarantees execution occurs strictly after durable DB commit and skips safely on rollback.

Architecturally, I also avoid overusing Django Signals like post_save whenever I own the caller code, since Signals execute synchronously on the serving request thread, obscure control flow through invisible side effects, and are bypassed completely by bulk_create() and QuerySet.update(). Instead, I organize writes cleanly inside explicit domain service modules (services.py), reserving Signals selectively for decoupled third-party package hooks registered inside AppConfig.ready() with deterministic unique dispatch_uid identifiers to eliminate double-firing during reloads cleanly."`,
    codeExample: `// Simulated Django transaction.atomic() + transaction.on_commit() Queue Safety
committed = False
after_commit_callbacks: list = []
queued_jobs: list[str] = []

def on_commit(fn):
    if committed:
        fn()
    else:
        after_commit_callbacks.append(fn)

def atomic_create_order(should_fail: bool):
    global committed
    after_commit_callbacks.clear()
    try:
        # 1. Save Order + enqueue webhook ONLY via on_commit!
        on_commit(lambda: queued_jobs.append("EMAIL_ORDER_CONFIRMED"))
        if should_fail:
            raise ValueError("Payment declined!")
        committed = True
        for cb in after_commit_callbacks:
            cb()
    except ValueError:
        after_commit_callbacks.clear()  # Rollback drops uncommitted tasks cleanly!

# Input: Run 1 failed payment (rolled back) followed by 1 successful payment
atomic_create_order(should_fail=True)
after_rollback = list(queued_jobs)
atomic_create_order(should_fail=False)
print({"afterRollback": after_rollback, "afterCommit": queued_jobs})
# Output: {'afterRollback': [], 'afterCommit': ['EMAIL_ORDER_CONFIRMED']}`,
    diagramImage: 'images/django-05-transactions-signals-oncommit.svg',
    diagramCaption:
      'transaction.atomic() SAVEPOINT Rule, select_for_update, on_commit Celery Race Fix & Synchronous Signal Traps.',
    tags: ['Django', 'Transactions', 'on_commit', 'Signals', 'PostgreSQL'],
    updatedAt: '2026-11-29',
    createdAt: 1764213600000,
  },
];
