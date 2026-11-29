import type { BlogPost } from './blogsPortal';

export const DJANGO_ADVANCED_BLOGS: BlogPost[] = [
  {
    id: 'blog-django-06-auth-customuser-csrf',
    title: '06. Django Security: Custom User Model, Sessions, CSRF & Prod Hardening',
    course: 'Django',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'AUTH_USER_MODEL day-1 rule (AbstractUser vs AbstractBaseUser), Argon2id password hashers, Redis sessions, CSRF protection & SECURE_PROXY_SSL_HEADER check --deploy.',
    theoryDefinition:
      'Django security best practices begin on day one by configuring a custom User model (AbstractUser or AbstractBaseUser) via AUTH_USER_MODEL before running initial migrations, referenced lazily across apps with settings.AUTH_USER_MODEL and get_user_model(). Credentials hash via PBKDF2 or stronger Argon2id hashers while distributed Redis cached_db sessions scale horizontally. Django guards browser mutations natively via double-submit CSRF tokens and requires explicit HTTPS proxy settings (SECURE_SSL_REDIRECT, SECURE_PROXY_SSL_HEADER, CSRF_TRUSTED_ORIGINS) verified cleanly using manage.py check --deploy.',
    hinglishContent: `Django security ki sabse pehli shart day-1 par shuru hoti hai — agar aapne bina custom \`AUTH_USER_MODEL\` banaye pehle \`migrate\` chala diya toh baad me migration history refactor karna bohot painful ho jaata hai!

Diagram ke teeno security pillars ko carefully samjhein:

1. **Custom User Model (\`AUTH_USER_MODEL\` Day-1 Golden Rule!):**
Official Django docs strict warning dete hain: **Pehli migration chalane se PEHLE** apna custom User model \`accounts.User\` set karo (\`AUTH_USER_MODEL = 'accounts.User'\`)!
- **\`AbstractUser\`:** Built-in \`username\`, groups, aur permissions rakh kar extra fields (\`phone\`, \`avatar\`) add karne ke liye easiest!
- **\`AbstractBaseUser\`:** Jab email-only login chahiye (bina \`username\` field ke) tab full control deta hai!
- **ForeignKey Rule:** Har doosri app me kabhi directly \`User\` import mat karo — models me **\`settings.AUTH_USER_MODEL\`** aur runtime views/tests me **\`get_user_model()\`** lagao!

2. **Password Hashers, Redis Sessions & RBAC Permissions:**
- Django passwords by default salted \`PBKDF2\` se hash karta hai — aur production me \`argon2-cffi\` install karke \`PASSWORD_HASHERS\` me **\`Argon2PasswordHasher\`** top par rakhne se password cracking aur bhi mushkil ho jaati hai!
- Default DB sessions har request par Postgres query karti hain — high-scale APIs me **\`SESSION_ENGINE = "django.contrib.sessions.backends.cached_db"\`** Redis backend ke saath lagao!
- RBAC authorization ke liye Groups + \`@permission_required('orders.change_order')\` aur query-level ownership checks (\`Order.objects.filter(owner=request.user)\`) enforce karo!

3. **Built-In CSRF, Proxy TLS & \`check --deploy\` Checklist:**
Browser forms aur cookie-based AJAX mutations par Django \`{% csrf_token %}\` / \`X-CSRFToken\` double-submit validation chalata hai (Django 4/5+ me explicit **\`CSRF_TRUSTED_ORIGINS = ['https://...']\`** zaroori hai!).
Nginx/AWS Load Balancer TLS termination ke peeche **\`SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')\`**, \`SECURE_SSL_REDIRECT = True\`, \`SESSION_COOKIE_SECURE = True\`, \`CSRF_COOKIE_SECURE = True\`, aur HSTS on karo — aur har release se pehle **\`python manage.py check --deploy\`** zaroor chalayein!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Securing a Django codebase cleanly begins before running the very first database migration by defining a custom User model in settings.AUTH_USER_MODEL. I use AbstractUser when extending Django's default schema with profile fields, or AbstractBaseUser when implementing pure email-based login without usernames, while referencing settings.AUTH_USER_MODEL on foreign keys and get_user_model() inside code so migrations stay clean and decoupled. Switching mid-project once auth tables exist breaks migration graphs cleanly avoided upfront.

For credential and session integrity, I prepend Django's Argon2PasswordHasher to PASSWORD_HASHERS for stronger memory-hard hashing alongside salted storage, back sessions cleanly with Redis cached_db engines rather than hitting PostgreSQL on every request, enforce object-level ownership filtering on views alongside Django Group permissions, and implement SSO backends safely via ModelBackend subclasses.

Finally, on HTTP edge hardening, Django enforces double-submit CSRF cookie and header validation cleanly across browser form POSTs and credentialed fetch requests. Behind Nginx or AWS Application Load Balancers terminating TLS externally, I explicitly configure SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https'), strict ALLOWED_HOSTS, explicit CSRF_TRUSTED_ORIGINS for Django 4 and 5, SECURE_SSL_REDIRECT, HttpOnly and Secure cookie flags, SameSite Lax protection, X-Frame-Options clickjacking headers, strict referrer policies, and HSTS preload policies — running 'python manage.py check --deploy' inside automated CI pipelines to catch any missed security headers, weak secret keys, invalid reverse-proxy flags, or insecure cookie settings before shipping every single production release."`,
    codeExample: `// Django Production Security Configuration Verification (check --deploy essentials)
PROD_SECURITY_CONFIG = {
    "AUTH_USER_MODEL": "accounts.User",
    "DEBUG": False,
    "SESSION_COOKIE_HTTPONLY": True,
    "SESSION_COOKIE_SECURE": True,
    "CSRF_COOKIE_SECURE": True,
    "SECURE_PROXY_SSL_HEADER": ("HTTP_X_FORWARDED_PROTO", "https"),
}

def audit_deploy_settings(cfg: dict) -> list[str]:
    issues = []
    if cfg.get("DEBUG"):
        issues.append("CRITICAL: DEBUG must be False in production")
    if not cfg.get("SESSION_COOKIE_SECURE") or not cfg.get("CSRF_COOKIE_SECURE"):
        issues.append("WARN: Cookie secure flags missing")
    return issues

# Input: Validate production config dictionary simulating 'manage.py check --deploy'
print({"issuesFound": audit_deploy_settings(PROD_SECURITY_CONFIG), "userModel": PROD_SECURITY_CONFIG["AUTH_USER_MODEL"]})
# Output: {'issuesFound': [], 'userModel': 'accounts.User'}`,
    diagramImage: 'images/django-06-auth-customuser-csrf.svg',
    diagramCaption:
      'AUTH_USER_MODEL Day-1 Rule, Argon2id & Redis Sessions, CSRF Double-Submit & HTTPS Proxy Hardening Checklist.',
    tags: ['Django', 'Security', 'Custom User', 'CSRF', 'Sessions', 'Auth'],
    updatedAt: '2026-11-29',
    createdAt: 1764213500000,
  },
  {
    id: 'blog-django-07-forms-uploads-admin',
    title: '07. Django Forms Validation, S3 STORAGES Media & Scaling Django Admin',
    course: 'Django',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Form is_valid() pipeline & ModelForm fields="__all__" security bug, WhiteNoise vs S3 STORAGES, & fixing Admin 504 timeouts with list_select_related / autocomplete_fields.',
    theoryDefinition:
      'Django Forms and ModelForms enforce structured server-side sanitization through a deterministic is_valid() chain (to_python, field validators, clean_<field>(), and cross-field clean()), requiring strict field allow-lists rather than fields="__all__" to neutralize Over-Posting attacks. Production assets separate hashed static bundles (collectstatic + WhiteNoise/CDN) from user Media uploads backed by S3 STORAGES with magic-byte and size checks. High-volume Django Admin interfaces prevent 504 dropdown and N+1 timeouts cleanly using list_select_related, autocomplete_fields, and readonly fields.',
    hinglishContent: `Django Forms aur Django Admin fast MVP banane me kamaal hain — par **\`fields = '__all__'\`** lagana aur **Admin panel par 5 Lakh users load kar dena** production me instant security hole aur **504 Gateway Timeout** la deta hai!

Diagram ke 3 blocks ko carefully samjhein:

1. **Form Validation Pipeline & Over-Posting Defense:**
\`form.is_valid()\` exact 5 steps chalata hai: \`to_python()\` type conversion -> field \`validate()\` -> custom \`validators=[]\` -> \`clean_<fieldname>()\` -> cross-field \`form.clean()\` -> clean \`form.cleaned_data\`!
- **ModelForm Security Trap:** Kabhi \`Meta: fields = '__all__'\` mat likho! Agar User Profile form me \`is_staff\` ya \`wallet_balance\` field model me hai toh attacker HTTP POST payload me usey inject karke **Mass Assignment (Over-Posting)** exploit kar sakta hai! Hamesha explicit allow-list \`fields = ['name', 'bio']\` rakho, aur refresh duplicate submit rokne ke liye **POST-Redirect-GET** pattern lagao!

2. **Static Files vs Media Uploads (Django 5 \`STORAGES\` Setting):**
- **Static CSS/JS:** Production me Django views se CSS serve mat karo — \`collectstatic\` ke saath **\`WhiteNoise\`** (\`CompressedManifestStaticFilesStorage\`) ya Cloudflare/S3 CDN lagao!
- **Media User Uploads:** \`django.core.files\` ko local disk \`MEDIA_ROOT\` me rakhne par multi-container ECS/K8s pods me files gayab ho jaati hain! **Django 4.2/5 \`STORAGES\`** dict se \`django-storages\` **S3 / R2** attach karo + upload par size cap, \`FileExtensionValidator\`, Pillow image verification, aur random UUID key lagao!

3. **Fixing Django Admin 504 Timeouts (Real Prod Issue!):**
Default \`ModelAdmin\` me agar Order model ka ForeignKey 5,00,000 Users se juda hai toh Edit page kholte hi Django 5 lakh \`<option>\` rows ka HTML \`<select>\` dropdown banakar browser + server hang kar deta hai! Plus list table har row par N+1 query maarti hai!
**Instant Admin Speedups:**
- List N+1 fix: **\`list_select_related = ('user', 'category')\`** + **\`list_per_page = 50\`**!
- Dropdown timeout fix: **\`autocomplete_fields = ('user',)\`** (AJAX search box!) ya \`raw_id_fields\`!
- Admin URL ko \`/admin/\` se custom secret route par move karein + 2FA lagayein!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Django Forms and ModelForms normalize and validate untrusted HTTP payloads through a deterministic is_valid() pipeline: type coercion via to_python(), intrinsic validation, field validators, individual clean_<field>() hooks, and cross-field form.clean() populating cleaned_data, followed cleanly by POST-Redirect-GET patterns. Critically, I never declare 'fields = "__all__"' on ModelForms; explicit field allow-lists block Over-Posting attacks on privileged or financial columns.

For asset delivery, I separate immutable developer Static files — collected cleanly via collectstatic and served through WhiteNoise compression or a CDN — from untrusted user Media uploads configured through Django 5's STORAGES dictionary backed by S3 rather than ephemeral container disks, enforcing size limits, header inspection, and UUID paths alongside Nginx X-Accel-Redirect or signed private URLs.

In Django Admin at enterprise scale, rendering paginated tables triggers severe N+1 foreign-key lookups and 504 timeouts whenever change forms render HTML select dropdowns populated with hundreds of thousands of related user records. Configuring list_select_related, swapping giant dropdowns for AJAX-powered autocomplete_fields or raw_id_fields, capping page size via list_per_page, setting readonly_fields on immutable audit identifiers, relocating Admin off default '/admin/', and enforcing MFA or corporate VPN IP restrictions keeps backoffice operations both blazing fast and secure against credential stuffing attacks cleanly."`,
    codeExample: `// Django Forms Cleaning Pipeline + Admin Anti-504 Configuration Pattern
ALLOWED_PROFILE_FIELDS = ("display_name", "bio")  # Strict allow-list prevents over-posting 'is_staff'!

def clean_form_payload(raw_post: dict[str, object]) -> dict[str, object]:
    # Simulates ModelForm allow-listing + clean_<field>() whitespace normalization
    cleaned = {k: str(raw_post[k]).strip() for k in ALLOWED_PROFILE_FIELDS if k in raw_post}
    return cleaned

ADMIN_OPTIMIZED_CONFIG = {
    "list_select_related": ("user", "plan"),
    "autocomplete_fields": ("user",),  # Converts 500k <select> DOM hang into fast AJAX search!
    "list_per_page": 50,
}

# Input: Attacker injects 'is_staff': True alongside display_name into profile update POST
safe_data = clean_form_payload({"display_name": " Rohit ", "bio": "Backend Eng", "is_staff": True})
print({"cleaned": safe_data, "isStaffBlocked": "is_staff" not in safe_data, "adminCfg": ADMIN_OPTIMIZED_CONFIG["autocomplete_fields"]})
# Output: {'cleaned': {'display_name': 'Rohit', 'bio': 'Backend Eng'}, 'isStaffBlocked': True, 'adminCfg': ('user',)}`,
    diagramImage: 'images/django-07-forms-uploads-admin.svg',
    diagramCaption:
      'Form is_valid() Chain & Allow-List Security, Static vs S3 Media STORAGES & Scaling Admin With autocomplete_fields.',
    tags: ['Django', 'Forms', 'ModelForm', 'Django Admin', 'Media', 'WhiteNoise'],
    updatedAt: '2026-11-29',
    createdAt: 1764213400000,
  },
  {
    id: 'blog-django-08-drf-serializers-viewsets',
    title: '08. Django REST Framework (DRF): Serializers, ViewSets, Pagination & Permissions',
    course: 'Django',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'ModelSerializer validate pipeline & hidden SerializerMethodField N+1 trap, APIView vs ModelViewSet + @action, has_object_permission list pitfall, JWT & drf-spectacular.',
    theoryDefinition:
      'Django REST Framework (DRF) exposes structured REST APIs through Serializers (validation, write_only/read_only shaping, and cross-field validate() hooks) paired cleanly with Views spanning low-level APIView to router-mounted ModelViewSet classes and @action routes. Preventing N+1 serialization slowdowns requires ViewSet get_queryset() eager loading via select_related/prefetch_related and CursorPagination on feeds. Security enforces queryset scoping alongside explicit check_object_permissions(), Redis-backed throttling, SimpleJWT rotation, and drf-spectacular OpenAPI 3 schemas.',
    hinglishContent: `Python REST APIs me **Django REST Framework (DRF)** sabse zyada job descriptions me maanga jaata hai — lekin DRF ke **Serializer N+1 trap** aur **\`has_object_permission()\` silent bypass trap** har senior round me check kiye jaate hain!

Diagram ke 3 pillars ko depth me samjhein:

1. **\`ModelSerializer\` Validation & Hidden N+1 Slowdown:**
\`serializer.is_valid(raise_exception=True)\` pehle field-level \`validate_<field>()\`, phir cross-field \`validate(attrs)\` run karke \`save()\` chalata hai! Password par \`write_only=True\` aur \`id\`/\`created_at\` par \`read_only_fields\` lagayein.
- **Hidden N+1 Trap:** Agar aapne Serializer me \`items_count = SerializerMethodField()\` lagakar andar \`obj.items.count()\` likh diya toh 50 rows serialize karne par **50 extra SQL queries** fire hongi! Fix: ViewSet ke \`get_queryset()\` me **\`annotate()\` / \`select_related()\` / \`prefetch_related()\`** lagayein — aur nested create/read ke liye alag \`WriteSerializer\` vs \`ReadSerializer\` (\`get_serializer_class()\`) use karein!

2. **\`APIView\` vs \`GenericAPIView\` vs \`ModelViewSet\` & Pagination:**
- **\`APIView\`:** Custom webhooks, payment gateways, ya non-CRUD workflows jahan poora HTTP control chahiye!
- **\`ModelViewSet\` + \`DefaultRouter\`:** Standard resource CRUD (list/create/retrieve/patch/delete) lines me banata hai + custom sub-endpoints ke liye **\`@action(detail=True, methods=['post'])\`** lagta hai! Hamesha default \`PageNumberPagination\` ya large infinite feeds par fast **\`CursorPagination\`** set karein!

3. **\`has_object_permission()\` Trap, JWT & OpenAPI (\`drf-spectacular\`):**
**CRITICAL SECURITY TRAP:** Custom permission class ka **\`has_object_permission(self, req, view, obj)\`** method list views (\`GET /api/orders/\`) aur custom \`APIView\` par **KABHI AUTOMATIC NAHI CHALTA** — woh sirf \`GenericAPIView.get_object()\` call hone par run hota hai! Fix: List views ko hamesha \`get_queryset().filter(owner=req.user)\` se scope karo aur manual views me \`self.check_object_permissions(request, obj)\` explicitly call karo! JWT ke liye **\`djangorestframework-simplejwt\`**, rate-limiting ke liye Redis throttling, aur Swagger OpenAPI 3 ke liye **\`drf-spectacular\`** lagayein!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"In Django REST Framework, choosing between APIView and ModelViewSet depends on resource complexity. I select APIView for custom workflows like webhooks, payments, or multi-model aggregates, while ModelViewSet paired with DefaultRouter and @action endpoints handles standard resource CRUD concisely — overriding get_serializer_class() cleanly whenever read and write representations diverge.

Performance hinges on eliminating serialization N+1 traps inside nested serializers and SerializerMethodFields by pushing select_related(), prefetch_related(), and Count/Sum annotations upstream into get_queryset(), while enforcing global pagination via PageNumberPagination or index-backed CursorPagination on deep feeds so huge responses never overwhelm workers. Field integrity leverages write_only passwords, read_only audit columns, explicit validate_<field>() hooks, and cross-field validate() invariants cleanly without trusting unvalidated request payloads.

Critically, many subtle DRF security bugs stem from assuming has_object_permission() automatically protects every endpoint. Because DRF invokes it strictly inside get_object(), list views and custom APIViews skip it silently — so I always restrict list querysets by request.user inside get_queryset() and invoke self.check_object_permissions(request, obj) explicitly on custom detail handlers. Finally, I integrate SimpleJWT with short access lifetimes and rotated refresh tokens backed by token blacklisting, Redis-backed AnonRateThrottle and UserRateThrottle classes, django-filter search filtering, standardized custom exception handlers returning uniform JSON shapes, and drf-spectacular for automated live OpenAPI 3 schemas, Swagger UI docs, and typed frontend SDK codegen across environments — while carefully splitting write input serializers from read output serializers cleanly so complex nested API mutations stay maintainable, secure, idempotent, versioned, and well documented across growing full-stack engineering teams without breaking existing mobile consumers."`,
    codeExample: `// DRF ViewSet Query Optimization + Object Permission Scoping Simulation
orders_table = [
    {"id": 1, "owner_id": "u1", "total": 500, "customer_email": "a@dev.com"},
    {"id": 2, "owner_id": "u2", "total": 900, "customer_email": "b@dev.com"},
]

def get_scoped_queryset(request_user_id: str) -> list[dict]:
    # Simulates DRF get_queryset() scoping + select_related("customer") preventing IDOR & N+1!
    return [row for row in orders_table if row["owner_id"] == request_user_id]

def check_object_permission(request_user_id: str, obj: dict) -> int:
    return 200 if obj["owner_id"] == request_user_id else 403

# Input: User 'u1' lists orders (scoped) and attempts direct access to u2's order#2
u1_list = get_scoped_queryset("u1")
idor_attempt = check_object_permission("u1", orders_table[1])
print({"listIds": [o["id"] for o in u1_list], "accessOtherUserStatus": idor_attempt})
# Output: {'listIds': [1], 'accessOtherUserStatus': 403}`,
    diagramImage: 'images/django-08-drf-serializers-viewsets.svg',
    diagramCaption:
      'Serializer Validate & N+1 Prefetch Fix, APIView vs ModelViewSet & has_object_permission Scoping Security.',
    tags: ['Django', 'DRF', 'Serializers', 'ViewSets', 'JWT', 'Permissions'],
    updatedAt: '2026-11-29',
    createdAt: 1764213300000,
  },
  {
    id: 'blog-django-09-async-redis-celery',
    title: '09. Django 5 Async ORM, Redis Caching Tiers & Celery Background Tasks',
    course: 'Django',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Async views + native aget/afilter ORM, SynchronousOnlyOperation crash fix (sync_to_async), Django RedisCache vs LocMemCache pitfall, aur idempotent Celery retries.',
    theoryDefinition:
      'Modern Django 4.1 through 5.x provides native async views and async ORM query primitives (aget, acreate, asave, aiterator) executed cleanly under ASGI servers, guarding against SynchronousOnlyOperation errors caused by sync lazy attribute access via explicit eager loading or asgiref.sync.sync_to_async wrappers. Distributed caching uses Django native RedisCache across tiered granularities (site, view, template, low-level cache.get_or_set) rather than non-shared LocMemCache, while heavy workflows offload via transaction.on_commit into idempotent Celery tasks with exponential backoff.',
    hinglishContent: `Django ab sirf traditional sync framework nahi raha — **Django 4.1 se 5.x** me native **Async ORM + Built-in \`RedisCache\` + Celery + Channels** sab first-class citizens ban chuke hain!

Diagram ke 3 blocks ko carefully samjhein:

1. **Django 5 Async Views, Async ORM & \`SynchronousOnlyOperation\` Crash:**
ASGI (\`Uvicorn\` / \`Daphne\`) par ab aap seedha **\`async def dashboard(request):\`** likh kar native async ORM methods (**\`await User.objects.aget(pk=1)\`**, \`acreate\`, \`asave\`, \`async for row in qs:\`) run kar sakte ho!
- **Crash Alert (\`SynchronousOnlyOperation\`):** Agar aapne \`async def\` ke andar galti se purana sync \`.all()\` iterate kiya ya lazy foreign key \`order.user.email\` access ki, toh Django Event Loop protection ke liye **\`SynchronousOnlyOperation\`** exception throw karta hai! Fix: \`select_related()\` ke saath async ORM use karo ya legacy sync code ko **\`await sync_to_async(fn)()\`** me wrap karo!

2. **Django Cache Framework + Built-In \`RedisCache\`:**
Django caching me 4 layers milti hain: Per-Site -> View level (\`@cache_page(60)\` + API headers par \`@vary_on_headers('Authorization')\`) -> Template fragment \`{% cache %}\` -> Low-level **\`cache.get_or_set('stats', build_fn, timeout=300)\`**!
**Production Trap:** Kabhi production multi-worker Gunicorn me default \`LocMemCache\` mat chhodna — har worker ki alag memory hone se users ko purana stale cache dikhega! Django 4.0+ me built-in **\`django.core.cache.backends.redis.RedisCache\`** seedhe zero extra library ke use karein!

3. **Celery Distributed Queues, Exponential Backoff & Channels:**
Heavy emails, video encoding, aur payment webhooks ko Celery par bhejo:
- **Idempotency Golden Rule:** Task me kabhi poora ORM object serialize mat bhejo — sirf primitive ID (**\`task.delay(order.id)\`**) bhejo aur worker me fresh DB state load karo!
- Reliability ke liye **\`@shared_task(bind=True, autoretry_for=(TimeoutError,), retry_backoff=True, max_retries=5)\`**, cron jobs ke liye **Celery Beat**, \`transaction.on_commit()\` safety, aur real-time WebSockets ke liye **Django Channels + Redis** lagao!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Django 4.1 through 5.x supports true async views and async ORM execution (aget, acreate, asave, and async iteration) cleanly over ASGI runtimes like Uvicorn or Daphne. Calling synchronous ORM methods or triggering implicit lazy ForeignKey queries inside an async view raises SynchronousOnlyOperation to prevent stalling the event loop — fixed reliably by preloading relations with select_related() or wrapping unavoidable sync calls inside asgiref.sync.sync_to_async().

For caching across multi-worker Gunicorn servers, Django's default LocMemCache stays completely isolated per process and serves inconsistent data across workers, so I standardize on Django's built-in RedisCache across four caching tiers: full-site caching, per-view @cache_page paired safely with @vary_on_headers('Authorization') on authenticated APIs, template fragment caching, and explicit cache.get_or_set() with randomized TTL jitter.

To keep HTTP responses consistently sub-100ms under load, heavyweight PDF exports, webhook retries, billing syncs, and transactional emails offload cleanly to distributed Celery workers backed by Redis or RabbitMQ. Celery tasks strictly accept lightweight primitive database IDs rather than serialized model instances, fetch authoritative state fresh inside idempotent handlers guarded by exponential autoretry_for backoff limits, enqueue reliably inside transaction.on_commit() callbacks so workers never race ahead of durable Postgres commits, handle soft time limits and dead-letter alerting cleanly, run periodic pipelines via Celery Beat, and scale stateful WebSockets horizontally via Django Channels and channels-redis workers without losing messages during container restarts or multi-worker round-robin HTTP routing in production."`,
    codeExample: `// Simulated Cache.get_or_set + Idempotent Backoff Retry Strategy
redis_mock: dict[str, str] = {}
db_builds = 0

def cache_get_or_set(key: str, builder) -> str:
    if key not in redis_mock:
        redis_mock[key] = builder()
    return redis_mock[key]

def build_metrics():
    global db_builds
    db_builds += 1
    return "orders_today=42"

# Input: 3 concurrent API views request cached dashboard metrics; compute retry delays
hits = [cache_get_or_set("dash:metrics", build_metrics) for _ in range(3)]
backoff_delays_sec = [2 ** attempt for attempt in range(4)]  # Celery retry_backoff pattern
print({"dbBuilds": db_builds, "results": hits[0], "retryBackoffSec": backoff_delays_sec})
# Output: {'dbBuilds': 1, 'results': 'orders_today=42', 'retryBackoffSec': [1, 2, 4, 8]}`,
    diagramImage: 'images/django-09-async-redis-celery.svg',
    diagramCaption:
      'Django 5 Async ORM & sync_to_async, Built-In RedisCache Tiers & Idempotent Celery Exponential Backoff.',
    tags: ['Django', 'Async ORM', 'Redis', 'Celery', 'Caching', 'Channels'],
    updatedAt: '2026-11-29',
    createdAt: 1764213200000,
  },
  {
    id: 'blog-django-10-testing-deployment',
    title: '10. Django Testing (TestCase / APIClient / assertNumQueries) & Production Deployment',
    course: 'Django',
    level: 'Advanced',
    status: 'Published',
    summary:
      'TestCase rollback speed vs TransactionTestCase & captureOnCommitCallbacks, assertNumQueries N+1 CI guard, Gunicorn/Uvicorn prod setup, selectors/services & health probes.',
    theoryDefinition:
      'Django automated testing spans fast transaction-rolled-back TestCase suites (verifying on_commit side effects deterministically via captureOnCommitCallbacks(execute=True)) and full table-truncating TransactionTestCase tests, reinforced by Factory Boy, DRF APIClient, override_settings, and assertNumQueries() CI guards catching N+1 regressions early. Production deployments run behind Nginx + Gunicorn/Uvicorn with WhiteNoise/CDN static delivery and manage.py check --deploy verification, pairing /health/live and /health/ready probes, Sentry/OpenTelemetry telemetry, and clean selectors.py / services.py layering.',
    hinglishContent: `Django project ko confidence se Friday evening bhi deploy karne ke liye fast **Test Suite + N+1 Query Guard + Clean Service Boundaries + Prod Server Architecture** hona chahiye!

Diagram ke 3 engineering blocks ko step-by-step dekhein:

1. **\`TestCase\` vs \`TransactionTestCase\` & \`assertNumQueries\` N+1 Guard:**
- **\`TestCase\` (95% Cases — Super Fast!):** Har test method ko ek DB transaction me chalakar end me **ROLLBACK** karta hai — isliye 500 tests seconds me complete ho jaate hain!
- **\`on_commit\` Testing Catch:** \`TestCase\` kabhi real commit nahi karta, toh \`transaction.on_commit()\` callbacks run nahi hote! Purane time me log slow \`TransactionTestCase\` (jo poora DB truncate karta hai!) lagate the — ab seedha \`TestCase\` ke andar **\`with self.captureOnCommitCallbacks(execute=True):\`** lagao!
- **N+1 CI Lock:** Endpoints par **\`with self.assertNumQueries(2): client.get('/api/orders/')\`** lagao — agar kisi dev ne future me N+1 bug dala toh CI build turant fail ho jayegi! DRF tests me \`APIClient.force_authenticate()\`, **\`Factory Boy\`**, \`override_settings\`, aur \`pytest-django\` use karein.

2. **Production Server Architecture (Nginx -> Gunicorn / ASGI -> Static CDN):**
Kabhi production me \`python manage.py runserver\` mat chalao (single-threaded + security vulnerable)!
- Nginx reverse proxy -> **Gunicorn** (\`2 * cores + 1\` sync/gthread workers WSGI par, ya \`UvicornWorker\` ASGI par).
- Static CSS/JS assets WhiteNoise ya S3 + CloudFront CDN se serve karo, aur migrations zero-downtime order me deploy karo + \`manage.py check --deploy\` pass rakho!

3. **Observability, Health Probes & Preventing Circular Imports:**
- Health checks: \`/health/live\` (instant 200 OK) aur \`/health/ready\` (Postgres \`SELECT 1\` + Redis \`PING\`)! Logging ke liye \`LOGGING\` JSON \`dictConfig\` + Sentry \`DjangoIntegration\` + OpenTelemetry attach karein.
- **Anti-Spaghetti Tip:** Fat models/views ki jagah codebase ko **\`selectors.py\` (read queries)** aur **\`services.py\` (business writes)** me divide karo — circular imports khatam aur testing ultra clean!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"My Django testing architecture prioritizes both execution speed and database query discipline. I default to TestCase, which wraps every test in an atomic transaction rollback for rapid CI execution rather than slow table truncation in TransactionTestCase — using 'with self.captureOnCommitCallbacks(execute=True):' whenever verifying transaction.on_commit side effects. Alongside pytest-django, Factory Boy, override_settings, and DRF APIClient, I guard high-traffic list endpoints with 'with self.assertNumQueries(k):' so accidental N+1 query regressions fail CI immediately before reaching staging.

In production environments, Django never serves HTTP traffic via manage.py runserver; instead Nginx fronts Gunicorn workers (sync/gthread workers for classic WSGI, or UvicornWorker / Daphne processes for ASGI async workloads) sized predictably per core or pod alongside PgBouncer pooling, serving hashed static assets efficiently via WhiteNoise or CloudFront CDN and enforcing 'python manage.py check --deploy' in CI pipelines cleanly.

Operationally, I expose separate /health/live process checks and Postgres/Redis-verifying /health/ready endpoints for zero-downtime Kubernetes rollouts, configure structured JSON LOGGING dictConfig alongside Sentry DjangoIntegration and OpenTelemetry tracing spans, isolate temporary media file storage directories and override_settings cleanly per test suite, enable django-silk query profiling on staging bottlenecks, and partition large domain apps neatly into selectors.py for read optimization and services.py for business writes to eliminate circular imports and preserve fast, deterministic, isolated unit testability across automated pull-request CI pipelines and staging validation runs."`,
    codeExample: `// Simulated Django assertNumQueries Guard + selectors.py / services.py Boundary
class QueryBudgetGuard:
    def __init__(self, expected: int):
        self.expected, self.executed = expected, 0
    def run_sql(self, sql: str):
        self.executed += 1
    def verify(self) -> bool:
        if self.executed != self.expected:
            raise AssertionError(f"Query budget violated: {self.executed} != {self.expected}")
        return True

def list_orders_selector(guard: QueryBudgetGuard):  # Pure read layer cleanly separated
    guard.run_sql("SELECT orders JOIN users")
    guard.run_sql("SELECT tags WHERE order_id IN (1, 2)")
    return [{"id": 1}, {"id": 2}]

# Input: Assert '/api/orders/' executes strictly 2 SQL queries (N+1 regression CI check!)
guard = QueryBudgetGuard(expected=2)
rows = list_orders_selector(guard)
print({"rows": len(rows), "budgetPassed": guard.verify(), "queries": guard.executed})
# Output: {'rows': 2, 'budgetPassed': True, 'queries': 2}`,
    diagramImage: 'images/django-10-testing-deployment.svg',
    diagramCaption:
      'TestCase + captureOnCommitCallbacks + assertNumQueries Guard, Gunicorn/Nginx Deploy & Selectors/Services Architecture.',
    tags: ['Django', 'Testing', 'TestCase', 'Deployment', 'Gunicorn', 'Architecture'],
    updatedAt: '2026-11-29',
    createdAt: 1764213100000,
  },
];
