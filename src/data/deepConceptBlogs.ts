import type { BlogPost } from './blogsPortal';

export const DEEP_CONCEPT_BLOGS: BlogPost[] = [
  {
    id: 'blog-cs-15-concurrency',
    title: '18. C# Thread Safety: lock, SemaphoreSlim & ConcurrentDictionary Deep Dive',
    course: 'C#',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Multi-threaded aur async .NET apps me race conditions rokne ke liye lock, SemaphoreSlim, aur ConcurrentDictionary kaise kaam karte hain — complete architecture aur practical examples ke saath.',
    theoryDefinition:
      'Thread synchronization in C# ensures that shared mutable state is accessed safely across concurrent threads or asynchronous tasks without race conditions, torn reads, or corrupted data structures. The lock statement wraps Monitor.Enter and Monitor.Exit inside a try/finally block for synchronous mutual exclusion on a single thread. SemaphoreSlim acts as an async-capable throttle using WaitAsync() and Release() so awaited I/O calls never block thread-pool threads. ConcurrentDictionary<TKey, TValue> uses fine-grained bucket locking and lock-free reads so multiple threads can safely read and update dictionary entries in parallel.',
    hinglishContent: `Real production C# backend apps me jab 500 users ek hi millisecond par API call karte hain, tab threads aur async Tasks parallel me same memory (jaise in-memory cache, wallet balance, counter, ya shared Dictionary) ko read aur write karne lagte hain. Agar synchronization nahi lagaya gaya toh Race Condition hoti hai — matlab do threads ek hi initial value padh kar alag-alag update write kar dete hain aur ek update silently lose ho jata hai. Plain Dictionary<K, V> par parallel writes karne se internal buckets corrupt ho jaati hain aur CPU 100% loop ya InvalidOperationException crash aa sakta hai.

Diagram ko dhyaan se dekho — C# me 3 alag tools 3 alag situations ke liye bane hain:

1. Synchronous Critical Section -> lock (syncObj):
Jab code 100% CPU-bound aur synchronous ho (koi DB call ya HTTP await na ho), tab hum ek private readonly object _gate = new(); banate hain aur lock (_gate) { ... } likhte hain. Compiler isko Monitor.Enter aur try-finally me Monitor.Exit me convert karta hai, taaki exception aane par bhi lock release ho jaye aur deadlock na ho. Important rule: lock(this), lock("string"), ya lock(typeof(...)) kabhi mat karo kyunki bahar ka code same reference lock karke deadlock bana sakta hai. Aur lock ke andar await keyword compile-time error deta hai kyunki continuation alag thread par resume ho sakta hai.

2. Asynchronous Throttling -> SemaphoreSlim:
Modern ASP.NET Core APIs me database, Redis, ya third-party payment API call karte waqt await lagta hai. Yahan lock kaam nahi karta. SemaphoreSlim(initialCount, maxCount) ek async gatekeeper ki tarah kaam karta hai. Agar SemaphoreSlim(1, 1) rakho toh ek baar me sirf ek async task andar ja sakta hai (async mutex). Agar SemaphoreSlim(5, 5) rakho toh ek saath max 5 parallel downstream calls allow hongi aur baaki tasks thread block kiye bina await WaitAsync(ct) par wait karenge. Hamesha finally block me Release() call karna zaroori hai.

3. Shared High-Concurrency Lookup -> ConcurrentDictionary<TKey, TValue>:
Har read-write ke liye poori dictionary par bada lock lagane se performance slow ho jaati hai. ConcurrentDictionary internal table ko chhote buckets (stripes) me baant deta hai, isliye alag keys par parallel writes ek dusre ko block nahi karte, aur reads mostly lock-free hote hain. Lekin dhyan rahe: GetOrAdd me agar valueFactory lambda pass kar rahe ho toh race case me lambda do baar chal sakta hai — isliye expensive DB calls ke liye Lazy<T> ya SemaphoreSlim per-key pattern better hota hai.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"In multi-threaded and asynchronous .NET applications, concurrent updates to shared state cause race conditions or corrupt non-thread-safe collections like Dictionary<K,V>. C# gives us three main synchronization primitives, and choosing the right one depends on whether the work is synchronous, asynchronous I/O, or a shared key-value store.

First, for short synchronous critical sections, I use the lock keyword on a private readonly object (or System.Threading.Lock in .NET 9). Under the hood, lock lowers to Monitor.Enter and Monitor.Exit inside try/finally, guaranteeing exclusive access for one thread at a time and automatic release on exceptions. I avoid locking on 'this', strings, or public objects to prevent external deadlocks, and C# explicitly forbids await inside a lock block because the continuation may resume on a different ThreadPool thread.

Second, when the guarded section contains async I/O operations such as database queries or external HTTP calls, I use SemaphoreSlim. Calling await semaphore.WaitAsync(cancellationToken) suspends the task asynchronously without blocking a ThreadPool thread, and placing semaphore.Release() inside a finally block ensures the slot is always freed. With a count of 1, SemaphoreSlim works as an async mutex; with a count of N, it limits concurrency and protects downstream services from overload.

Third, for thread-safe in-memory caching or counters, I prefer ConcurrentDictionary<TKey, TValue>. It uses striped per-bucket locking for writes and lock-free reads, giving much higher throughput than wrapping a regular Dictionary in a global lock. When calling GetOrAdd with an expensive initialization delegate, I either make the factory idempotent or wrap the value in Lazy<T> so initialization runs only once per key."`,
    codeExample: `using System.Collections.Concurrent;

public sealed class WalletAndCacheService
{
    private readonly object _balanceLock = new();
    private decimal _balance = 1000m;

    // Allow at most 2 concurrent payment gateway calls without blocking threads
    private readonly SemaphoreSlim _gatewayThrottle = new(2, 2);
    private readonly ConcurrentDictionary<string, Lazy<Task<string>>> _cache = new();

    // 1. Synchronous critical section -> lock
    public bool TryDebit(decimal amount)
    {
        lock (_balanceLock)
        {
            if (_balance < amount) return false;
            _balance -= amount;
            return true;
        }
    }

    // 2. Async I/O critical section -> SemaphoreSlim + finally Release
    public async Task<string> CallGatewaySafelyAsync(string txId, CancellationToken ct)
    {
        await _gatewayThrottle.WaitAsync(ct);
        try
        {
            await Task.Delay(120, ct); // Simulated external HTTP call
            return $"Processed-{txId}";
        }
        finally
        {
            _gatewayThrottle.Release();
        }
    }

    // 3. Thread-safe single-flight cache -> ConcurrentDictionary + Lazy<Task<T>>
    public Task<string> GetOrLoadProfileAsync(string userId)
    {
        var lazyTask = _cache.GetOrAdd(
            userId,
            key => new Lazy<Task<string>>(() => Task.FromResult($"Profile:{key}"))
        );
        return lazyTask.Value;
    }
}`,
    diagramImage: 'images/csharp-concurrency-lock-semaphore.svg',
    diagramCaption:
      'C# Concurrency Architecture: synchronous lock critical section vs async SemaphoreSlim gate vs striped ConcurrentDictionary buckets.',
    tags: ['C#', 'Concurrency', 'lock', 'SemaphoreSlim', 'ConcurrentDictionary'],
    updatedAt: '2026-11-28',
    createdAt: 1764202900000,
  },
  {
    id: 'blog-sql-3-indexes',
    title: 'SQL Architecture: Clustered vs Non-Clustered Index, B-Tree & Covering Index',
    course: 'SQL',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'SQL queries ko seconds se milliseconds me laane ke liye Clustered Index, Non-Clustered Index, Key Lookup penalty, aur Covering Index (INCLUDE) ka poora B-Tree mechanism samjhein.',
    theoryDefinition:
      'A database index is a balanced B-Tree structure that speeds up data retrieval by reducing full table scans to logarithmic O(log N) seeks. In SQL Server, a Clustered Index sorts and stores the actual table data rows physically in its leaf pages, allowing only one Clustered Index per table. A Non-Clustered Index builds a separate B-Tree whose leaf pages contain only indexed key columns plus a row locator pointing back to the Clustered Index key (or heap RID), while a Covering Index uses the INCLUDE clause to embed extra columns in the leaf level and eliminate costly Key Lookups.',
    hinglishContent: `Agar aapki Orders table me 50 lakh rows hain aur bina index ke WHERE CustomerId = 402 chala diya, toh SQL Server ko poori table ki ek-ek page scan karni padegi (Table Scan) — isme seconds lagte hain aur disk I/O spike hota hai. Index ek book ke front index page jaisa hai jo seedha exact page number par jump karwata hai.

Upar diye gaye B-Tree diagram me dono index types ka farq crystal clear dikhta hai:

1. Clustered Index (Har Table me Sirf 1):
Clustered Index table ke actual data ko hi primary key order me sort karke store karta hai. Iske B-Tree ke leaf nodes me koi alag pointer nahi hota — leaf node khud poori data row hoti hai! Jaise dictionary words alphabetically sorted hote hain, waise hi Clustered Index ke rows physically sorted hote hain. Isi wajah se ek table me ek hi Clustered Index ho sakta hai (kyunki ek hi data ko do alag physical orders me sort nahi kar sakte).

2. Non-Clustered Index (Ek Table me Multiple):
Non-Clustered Index table ke bahar ek alag chhota B-Tree banata hai. Iske leaf level par sirf index wala column (jaise Email ya OrderDate) aur saath me row dhoondhne ka pointer (Clustered Key ya RID) hota hai. Jab aap SELECT TotalAmount, Status FROM Orders WHERE CustomerId = 402 chalate ho aur index sirf CustomerId par ho, toh pehle Non-Clustered Index se CustomerId milta hai, phir TotalAmount aur Status lene ke liye SQL Server har row ke liye Clustered Index par jump karta hai. Is extra jump ko **Key Lookup** kehte hain! Agar 5,000 rows match hui toh 5,000 Key Lookups Query ko phir se slow kar dete hain.

3. Covering Index (INCLUDE Clause Magic):
Key Lookup ko 0 karne ke liye hum Covering Index banate hain: CREATE NONCLUSTERED INDEX IX_Orders_CustomerId ON Orders(CustomerId) INCLUDE (TotalAmount, Status). Ab leaf pages me CustomerId ke saath TotalAmount aur Status bhi stored hain, toh SQL Server bina table ko touch kiye 100% answer Non-Clustered Index se hi de deta hai. Yehi reason hai ki INSERT/UPDATE thoda heavy ho jata hai jab too many indexes ho, isliye sirf high-read query paths par selective Covering Indexes banate hain.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"In SQL Server, indexes use balanced B-Tree structures so queries locate matching records via an Index Seek in O(log N) time instead of scanning millions of data pages.

A Clustered Index defines the physical sort order of the actual table data. Its leaf nodes contain the complete data rows themselves, which is why a table can have only one Clustered Index — typically created automatically on the Primary Key. It is especially effective for range queries like ORDER BY Id or BETWEEN dates because matching rows reside sequentially on adjacent 8KB data pages.

A Non-Clustered Index is a separate B-Tree stored independently from the main table data, and a single table can have many of them. Its leaf nodes contain only the indexed key columns along with a row locator pointing back to the Clustered Index key (or a physical RID on a heap table). When a query filters by a non-clustered column but selects additional unindexed columns in the SELECT list, the query optimizer performs a Key Lookup against the Clustered Index for every matched row. At scale, thousands of random Key Lookups degrade performance severely.

To eliminate Key Lookups, I design a Covering Index using the INCLUDE keyword. The search columns stay in the index key for sorting and seeking, while frequently selected non-filter columns are stored at the leaf level via INCLUDE. This satisfies the entire query directly from the non-clustered index pages. Finally, because every extra index adds write overhead during INSERT, UPDATE, and DELETE, I inspect execution plans and missing-index DMVs rather than indexing every column blindly."`,
    codeExample: `-- 1. Table with Clustered Index automatically created on OrderId
CREATE TABLE dbo.Orders (
    OrderId     INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Orders PRIMARY KEY CLUSTERED,
    CustomerId  INT NOT NULL,
    OrderDate   DATETIME2 NOT NULL,
    Status      VARCHAR(20) NOT NULL,
    TotalAmount DECIMAL(12, 2) NOT NULL
);

-- 2. Basic Non-Clustered Index (Causes Key Lookup if selecting Status/TotalAmount)
CREATE NONCLUSTERED INDEX IX_Orders_CustomerId_Basic
ON dbo.Orders (CustomerId);

-- 3. Optimal Covering Index (Zero Key Lookups for dashboard read query)
CREATE NONCLUSTERED INDEX IX_Orders_CustomerId_Cover
ON dbo.Orders (CustomerId, OrderDate DESC)
INCLUDE (Status, TotalAmount);

-- Query satisfied completely from IX_Orders_CustomerId_Cover (Index Seek only):
SELECT OrderId, Status, TotalAmount, OrderDate
FROM dbo.Orders
WHERE CustomerId = 402
  AND OrderDate >= DATEADD(DAY, -30, SYSUTCDATETIME())
ORDER BY OrderDate DESC;`,
    diagramImage: 'images/sql-clustered-nonclustered-index.jpg',
    diagramCaption:
      'Clustered Index stores sorted data rows in leaf nodes; Non-Clustered Index uses pointers (Key Lookup) unless covered via INCLUDE columns.',
    tags: ['SQL Server', 'Clustered Index', 'Non-Clustered Index', 'Covering Index', 'B-Tree'],
    updatedAt: '2026-11-28',
    createdAt: 1764202800000,
  },
  {
    id: 'blog-sql-4-acid',
    title: 'SQL Transactions: ACID Properties, Locks & 4 Isolation Levels Deep Dive',
    course: 'SQL',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Banking aur inventory systems me data corruption rokne ke liye ACID properties, Dirty Read, Non-Repeatable Read, Phantom Read aur Isolation Levels ka exact mechanism samjhein.',
    theoryDefinition:
      'A database transaction groups multiple SQL operations into an atomic logical unit governed by ACID guarantees: Atomicity (all succeed or all roll back), Consistency (constraints and invariants remain valid), Isolation (concurrent transactions do not corrupt each other), and Durability (committed changes survive crashes via transaction logs). SQL isolation levels — Read Uncommitted, Read Committed, Repeatable Read, and Serializable — trade concurrency throughput against read anomalies such as dirty reads, non-repeatable reads, and phantom reads.',
    hinglishContent: `Socho ek bank transfer ho raha hai: User A ke account se Rs. 5,000 debit karna hai aur User B ke account me Rs. 5,000 credit karna hai. Agar debit hone ke baad server crash ho gaya aur credit nahi hua, toh Rs. 5,000 gayab ho jayega! Is problem ko solve karne ke liye hum Transactions aur ACID rules use karte hain.

Diagram ke top aur bottom sections ko step-by-step samjhein:

1. ACID Properties kya hoti hain?
- **Atomicity (All or Nothing):** Ya toh transaction ke saare queries COMMIT honge, ya koi ek fail hote hi poora transaction ROLLBACK ho jayega. Aadha-adhura kaam kabhi save nahi hoga.
- **Consistency:** Transaction ke pehle aur baad database saare rules (Foreign Keys, CHECK constraints, unique keys, valid total balance) satisfy karega.
- **Isolation:** Jab 100 users ek saath transactions chalayein, toh ek ka adhura badlaav dusre ko galat tarike se dikhai na de.
- **Durability:** Ek baar COMMIT success ho gaya toh chahe power cut ya crash ho jaye, Write-Ahead Transaction Log (WAL) ki wajah se data disk par permanently safe rahega.

2. 3 Concurrency Anomalies & 4 Isolation Levels:
- **Dirty Read:** Ek transaction uncommitted row padh le aur baad me wo transaction rollback ho jaye. (Isse bachne ke liye READ UNCOMMITTED ya WITH (NOLOCK) production financials me kabhi use mat karo).
- **Non-Repeatable Read:** Same transaction ke andar ek row do baar SELECT ki aur beech me kisi dusre user ne use UPDATE/COMMIT kar diya, toh dono baar alag values mili.
- **Phantom Read:** Same WHERE condition do baar chalayi aur beech me kisi ne nayi matching row INSERT kar di, toh dusri baar extra "phantom" rows dikh gayi.

SQL ke 4 main isolation levels yeh tradeoff handle karte hain:
- **READ UNCOMMITTED:** Sabse fast, koi read lock nahi, par teeno anomalies (Dirty, Non-Repeatable, Phantom) aa sakti hain.
- **READ COMMITTED (SQL Server default):** Dirty Read block karta hai kyunki sirf committed data padhta hai (or Snapshot Read Committed with row versioning). Non-Repeatable aur Phantom possible hain.
- **REPEATABLE READ:** Jo rows read hui hain un par shared lock end tak rakhta hai, isliye UPDATE blocked rehta hai — Dirty + Non-Repeatable dono ruk jaate hain, sirf naye INSERT (Phantom) ho sakte hain.
- **SERIALIZABLE:** Range locks lagata hai taaki koi naya matching row INSERT bhi na kar sake. Zero anomalies, par high lock contention aur deadlocks ka risk rehta hai. Inventory/seat-booking me often UPDLOCK/HOLDLOCK ya Optimistic RowVersion concurrency use karte hain.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"In relational databases like SQL Server, a transaction groups multiple dependent writes into one logical unit protected by ACID guarantees. Atomicity ensures an all-or-nothing execution via BEGIN TRANSACTION, COMMIT, and ROLLBACK inside TRY/CATCH. Consistency enforces schema invariants such as foreign keys and check constraints across state transitions. Isolation separates concurrent transactions from seeing intermediate broken states. Durability guarantees that once COMMIT succeeds, the transaction log persists the changes on disk even during power loss or server restarts.

The SQL standard defines four isolation levels to balance data correctness against concurrency throughput. At the lowest level, Read Uncommitted allows reading uncommitted rows, causing dirty reads, non-repeatable reads, and phantom reads — essentially what NOLOCK hints do, so I avoid it in financial or business-critical queries. Read Committed, which is SQL Server's default, prevents dirty reads by reading only committed data, though another transaction can still update or insert matching rows between two reads inside the same transaction.

Repeatable Read holds shared locks on every row read until the transaction finishes, eliminating both dirty reads and non-repeatable reads, though newly inserted rows can still trigger phantom reads. Finally, Serializable applies key-range locks so no other session can modify or insert rows in the queried range, eliminating phantom reads at the cost of lower concurrency and higher deadlock risk. In high-concurrency APIs, I also evaluate Read Committed Snapshot Isolation (RCSI) or optimistic concurrency tokens like ROWVERSION to minimize reader-writer blocking."`,
    codeExample: `SET XACT_ABORT ON;

BEGIN TRY
    SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;
    BEGIN TRANSACTION;

    DECLARE @Stock INT;
    SELECT @Stock = AvailableQty
    FROM dbo.Inventory WITH (UPDLOCK)
    WHERE ProductId = 101;

    IF @Stock IS NULL OR @Stock < 1
        THROW 50001, 'Insufficient inventory for order.', 1;

    UPDATE dbo.Inventory
    SET AvailableQty = AvailableQty - 1
    WHERE ProductId = 101;

    INSERT INTO dbo.OrderLedger (ProductId, Qty, CreatedAt)
    VALUES (101, 1, SYSUTCDATETIME());

    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0
        ROLLBACK TRANSACTION;
    THROW;
END CATCH;`,
    diagramImage: 'images/sql-acid-isolation-levels.svg',
    diagramCaption:
      'ACID guarantees paired with the 4 SQL isolation levels showing which read anomalies are blocked vs permitted at each tier.',
    tags: ['SQL Server', 'ACID', 'Transactions', 'Isolation Levels', 'Deadlocks'],
    updatedAt: '2026-11-28',
    createdAt: 1764202700000,
  },
  {
    id: 'blog-dotnet-3-lifecycle',
    title: 'ASP.NET Core Request Lifecycle: Kestrel, Middleware Pipeline & Custom Pipeline',
    course: '.NET Core',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Client HTTP request se lekar Kestrel server, bidirectional Middleware Russian-doll pipeline, Routing, Auth, aur Endpoint execution tak ASP.NET Core ka poora internal flow samjhein.',
    theoryDefinition:
      'The ASP.NET Core request pipeline processes every incoming HTTP request through Kestrel into a sequential chain of middleware delegates configured in Program.cs. Each middleware component runs logic before calling await next(context), passes control forward to downstream components and endpoint handlers, and then executes post-processing logic on the way back as the response bubbles up. Because execution flows bidirectionally like nested Russian dolls, middleware registration order directly determines security, exception handling, CORS, and short-circuit behavior.',
    hinglishContent: `Jab browser ya React frontend aapke .NET Core Web API par GET /api/orders hit karta hai, tab response wapas aane ke beech backend ke andar exactly kya-kya hota hai? Bahut saare developers Program.cs me app.UseAuthentication(), app.UseAuthorization(), app.UseExceptionHandler() bina order samjhe likh dete hain aur production me 401/CORS ya uncaught 500 bugs aa jaate hain.

Diagram ke bidirectional loop ko dhyaan se follow karein:

1. Kestrel Entry Point:
Sabse pehle Kestrel (ASP.NET Core ka lightweight, cross-platform high-speed web server) raw TCP/HTTP bytes receive karta hai aur ek HttpContext object banata hai jisme Request headers/body aur Response stream hote hain.

2. Middleware Russian-Doll Execution (Request -> Response):
Program.cs me jis order me aap middleware register karte ho, request usi order me aage jaati hai:
- Step 1: Exception Handler / Correlation ID -> Sabse upar hona chahiye taaki neeche kisi bhi layer me error aaye toh yahi catch kar le!
- Step 2: UseHttpsRedirection & UseStaticFiles -> Agar static file (CSS/Image) mil gayi toh pipeline yahin se **short-circuit** hokar wapas return kar degi, aage DB ya Controller tak request jayegi hi nahi!
- Step 3: UseRouting() -> URL match karta hai ki kaunsa Controller action ya Minimal API endpoint chalega.
- Step 4: UseCors(), UseAuthentication(), UseAuthorization() -> Dhyaan rakhein: CORS routing ke baad aur Auth se pehle aata hai; Authentication (kaun user hai) hamesha Authorization (kya permission hai) se pehle hona chahiye!
- Step 5: MapControllers() / MapGet() -> Yahan endpoint business logic chalta hai aur HttpResponse likha jata hai.

3. Return Path (After next(context)):
Endpoint khatam hote hi execution reverse order me wapas aata hai: har middleware ke await next(context) ke neeche likha code (jaise total latency measure karna ya audit log likhna) reverse order me execute hota hai aur Kestrel final JSON client ko bhej deta hai. Note: Response start hone ke baad (body write hone ke baad) response headers modify nahi kar sakte!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"In ASP.NET Core, every incoming request starts at the Kestrel web server, which parses raw HTTP traffic into an HttpContext and passes it into the middleware pipeline configured in Program.cs.

Middleware operates as a bidirectional Russian-doll chain built from RequestDelegate functions. On the incoming pass, each middleware runs pre-processing logic and calls await next(context) to forward control to the next component. Any middleware can also short-circuit the pipeline — for example, StaticFiles serving cached assets, RateLimiter rejecting excessive traffic, or Authentication returning 401 without ever invoking the controller. Once the matched endpoint executes and writes the response, execution unwinds in reverse order through every middleware's code after await next(context), which is ideal for timing latency or logging response status codes.

Registration order in Program.cs is critical. Global exception handling and logging middleware must be registered first so they wrap all downstream exceptions. Next come HTTPS redirection and static files, followed by UseRouting(), then UseCors(), UseAuthentication(), and UseAuthorization(), and finally MapControllers() or Minimal API endpoints. Authentication must precede Authorization so HttpContext.User is populated before policy checks evaluate it. For reusable or scoped middleware, I prefer implementing IMiddleware or convention-based classes with InvokeAsync rather than inline app.Use lambdas."`,
    codeExample: `var builder = WebApplication.CreateBuilder(args);
builder.Services.AddTransient<RequestTimingMiddleware>();

var app = builder.Build();

// Correct ASP.NET Core Middleware Order:
app.UseExceptionHandler("/error");        // 1. Outermost safety net
app.UseMiddleware<RequestTimingMiddleware>(); // 2. Measures full pipeline
app.UseHttpsRedirection();                // 3. Transport security
app.UseRouting();                         // 4. Endpoint selection
app.UseCors("AllowFrontend");             // 5. Between Routing & Auth
app.UseAuthentication();                  // 6. Who is the user?
app.UseAuthorization();                   // 7. Are they allowed?
app.MapControllers();                     // 8. Terminal endpoint
app.Run();

public sealed class RequestTimingMiddleware(ILogger<RequestTimingMiddleware> logger)
    : IMiddleware
{
    public async Task InvokeAsync(HttpContext context, RequestDelegate next)
    {
        var start = System.Diagnostics.Stopwatch.GetTimestamp();
        await next(context); // Request goes downstream, response bubbles back here
        var elapsed = System.Diagnostics.Stopwatch.GetElapsedTime(start);
        logger.LogInformation("{Method} {Path} -> {Status} in {Ms:F1}ms",
            context.Request.Method, context.Request.Path,
            context.Response.StatusCode, elapsed.TotalMilliseconds);
    }
}`,
    diagramImage: 'images/dotnet-middleware-pipeline.jpg',
    diagramCaption:
      'ASP.NET Core bidirectional pipeline: incoming Request Path executes top middleware down to endpoint, then unwinds back on the Response Path.',
    tags: ['.NET Core', 'Middleware', 'Kestrel', 'Request Lifecycle', 'Program.cs'],
    updatedAt: '2026-11-28',
    createdAt: 1764202600000,
  },
  {
    id: 'blog-dotnet-4-efcore-dapper',
    title: 'EF Core vs Dapper: N+1 Query Problem, AsNoTracking & AsSplitQuery',
    course: '.NET Core',
    level: 'Advanced',
    status: 'Published',
    summary:
      'ORM performance disasters jaise N+1 query loops, unnecessary ChangeTracker memory overhead, aur Cartesian explosion ko EF Core optimizations aur Dapper se kaise solve karein.',
    theoryDefinition:
      'Entity Framework Core is a full-featured ORM providing LINQ translation, Change Tracking, and migrations, whereas Dapper is a lightweight micro-ORM mapping raw SQL queries directly to POCOs with minimal overhead. Poorly tuned EF Core queries commonly suffer from the N+1 query problem when child navigation properties are lazy-loaded inside loops, excessive RAM consumption from tracked read-only entities, and Cartesian product explosion across multi-collection joins — issues resolved via Include, AsNoTracking, projections, AsSplitQuery, or selective Dapper read models.',
    hinglishContent: `Interview me har senior .NET developer se pucha jaata hai: "Aapne apne project me EF Core API ko fast kaise banaya, aur Dapper kab use karte ho?" Jab chhote test database me 10 orders hote hain tab code fast lagta hai, par production me 10,000 orders hote hi page 8 seconds lene lagta hai! Iska sabse bada villain hota hai **N+1 Query Problem**.

Diagram ke left aur right paths ko samjhein:

1. Left Side — N+1 Query Problem (Danger Zone):
Maan lo aapne 100 Orders fetch kiye: var orders = await db.Orders.Take(100).ToListAsync(); (yeh hui **1 query**). Uske baad foreach loop me har order ke order.Items access kiye aur Lazy Loading on tha — toh EF Core har ek order ke liye alag se DB par query bhejega: SELECT * FROM Items WHERE OrderId = 1, phir 2, ... 100! Total **1 + 100 = 101 database round trips**! Network latency ki wajah se API crawl karne lagti hai.

2. Right Side Path A — EF Core Tuned Queries:
- **Eager Loading (.Include) + Projection (.Select):** Loop se pehle .Include(o => o.Items) lagao, ya aur bhi better hai .Select(o => new OrderDto(...)) projection use karo taaki sirf chahiye wo 3 columns aayein, poori entity nahi!
- **AsNoTracking():** Read-only GET APIs me EF Core har entity ka snapshot ChangeTracker me rakhta hai jo RAM aur CPU khata hai. Read APIs me hamesha .AsNoTracking() lagao — speed aur memory dono improve hoti hai.
- **AsSplitQuery():** Agar ek query me 2-3 .Include() collection joins hain, toh single SQL JOIN se **Cartesian Explosion** hota hai (duplicate parent data multiply ho jata hai). .AsSplitQuery() usko clean 2-3 chhoti queries me split kar deta hai.

3. Right Side Path B — Dapper Hybrid CQRS Architecture:
Best real-world architecture me dono ek saath rehte hain: Writes, validations, aur migrations ke liye **EF Core**, aur complex analytics, reporting, stored procedures, ya super-high-throughput GET dashboards ke liye **Dapper** raw parameterized SQL! Dapper me zero ChangeTracker overhead hota hai aur exact SQL control milta hai.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"In production .NET systems, I treat Entity Framework Core and Dapper as complementary tools rather than mutually exclusive choices. EF Core excels at developer productivity, domain modeling, migrations, and transactional writes, while Dapper provides near-raw ADO.NET speed for complex read queries, reporting, and stored procedures.

The most common EF Core bottleneck I diagnose is the N+1 query problem. It occurs when 1 query fetches N parent records and a subsequent loop triggers N individual queries to load related child rows — often silently via lazy loading. I eliminate this by disabling lazy loading on APIs and either using eager loading with .Include() or, even better, projecting directly into lightweight DTOs using .Select(), which narrows the SQL columns fetched and skips ChangeTracker overhead automatically.

For read-only endpoints that return full entities, I always chain .AsNoTracking() so EF Core does not allocate snapshot copies in its ChangeTracker. Additionally, when loading multiple sibling collections on one parent, a single SQL join creates a Cartesian explosion that duplicates parent columns across thousands of rows; applying .AsSplitQuery() splits the load into separate clean queries.

When an endpoint demands complex window functions, dynamic SQL, or sub-millisecond read latency, I pair EF Core writes with Dapper QueryAsync<T> reads — a practical lightweight CQRS pattern."`,
    codeExample: `// Path A: Tuned EF Core Read Query (No N+1, No Tracking, DTO Projection)
public async Task<IReadOnlyList<OrderSummaryDto>> GetRecentOrdersEfAsync(
    AppDbContext db,
    CancellationToken ct)
{
    return await db.Orders
        .AsNoTracking()
        .AsSplitQuery()
        .OrderByDescending(o => o.CreatedAt)
        .Take(50)
        .Select(o => new OrderSummaryDto(
            o.Id,
            o.CustomerName,
            o.Items.Count,
            o.TotalAmount))
        .ToListAsync(ct);
}

// Path B: Dapper High-Throughput Parameterized Read
public async Task<IEnumerable<OrderSummaryDto>> GetRecentOrdersDapperAsync(
    IDbConnection conn,
    int customerId)
{
    const string sql = """
        SELECT o.Id, c.Name AS CustomerName, COUNT(i.Id) AS ItemCount, o.TotalAmount
        FROM dbo.Orders o
        INNER JOIN dbo.Customers c ON c.Id = o.CustomerId
        LEFT JOIN dbo.OrderItems i ON i.OrderId = o.Id
        WHERE o.CustomerId = @CustomerId
        GROUP BY o.Id, c.Name, o.TotalAmount;
        """;

    return await conn.QueryAsync<OrderSummaryDto>(sql, new { CustomerId = customerId });
}`,
    diagramImage: 'images/dotnet-efcore-nplus1-dapper.svg',
    diagramCaption:
      'Comparison of the EF Core N+1 round-trip bottleneck against tuned Include/AsNoTracking/AsSplitQuery and Dapper QueryAsync.',
    tags: ['.NET Core', 'EF Core', 'Dapper', 'N+1 Query', 'Performance'],
    updatedAt: '2026-11-28',
    createdAt: 1764202500000,
  },
  {
    id: 'blog-js-3-prototype-this',
    title: "JavaScript Prototypes, Inheritance Chain & 'this' Binding (call, apply, bind)",
    course: 'JavaScript',
    level: 'Intermediate',
    status: 'Published',
    summary:
      "JavaScript classes ke peeche asli Prototypal Inheritance kaise chalta hai aur har function call par 'this' ki value 4 rules se kaise decide hoti hai — Hinglish aur Interview script ke saath.",
    theoryDefinition:
      'Unlike class-based languages, JavaScript uses prototypal inheritance where every object has an internal [[Prototype]] link pointing to another object up to Object.prototype and null. Property lookups walk this prototype chain dynamically. Meanwhile, the value of the `this` keyword inside regular functions is determined dynamically at call time by four binding rules — constructor (`new`), explicit (`call`/`apply`/`bind`), implicit (left-of-dot object), and default (`undefined` in strict mode) — whereas arrow functions inherit `this` lexically from their enclosing scope.',
    hinglishContent: `JavaScript me do concepts aise hain jo interviews me 90% candidates ko confuse karte hain: pehla Prototype Chain, aur dusra 'this' keyword. Chahe aap ES6 class syntax likho, andar se JavaScript ab bhi 100% Prototypes par hi chalta hai!

Diagram ke dono halves ko step-by-step samjhein:

1. Left Side — Prototype Chain Lookup:
Socho aapne userObj = new User('Aman') banaya aur userObj.toString() call kiya, jabki User class me toString likha hi nahi tha! JavaScript engine sabse pehle userObj ke apne properties check karega -> wahan nahi mila -> phir internal [[Prototype]] link follow karke User.prototype me jayega (yahan greet() jaise methods milenge) -> wahan bhi nahi mila -> phir upar Object.prototype me jayega jahan toString() aur hasOwnProperty() milte hain -> aur agar property kahin bhi na ho toh Object.prototype ka [[Prototype]] null hota hai, aur engine undefined return karta hai. Benefit: greet() method har 1,000 user objects me copy nahi hota, sirf ek baar User.prototype par share hota hai (memory bachti hai!).

2. Right Side — 'this' Decide Karne Ke 4 Rules (Priority Order):
Regular function ke andar 'this' is baat par depend karta hai ki function ko call kaise kiya gaya (na ki kahan likha gaya):
- Rule 1 ('new' Binding): Agar new Person() chalaya, toh 'this' ek brand-new empty object ban jata hai.
- Rule 2 (Explicit Binding — call, apply, bind): Aap khud force kar sakte ho ki 'this' kya hoga! fn.call(user, a, b) turant chalata hai comma-separated args ke saath; fn.apply(user, [a, b]) turant chalata hai array args ke saath; aur const boundFn = fn.bind(user) turant run nahi karta, ek naya permanently bound function return karta hai (React handlers ya callbacks me super useful!).
- Rule 3 (Implicit Binding): Dot ke left side me jo object hai wahi 'this' hai! Jaise user.greet() me this === user. Par agar aap const g = user.greet; g(); likhoge toh dot chhoot gaya aur 'this' lost ho jayega!
- Rule 4 (Arrow Functions () => {}): Arrow function ka apna koi 'this' nahi hota! Wo apne outer lexical scope (surrounding function) ka 'this' capture kar leta hai — aur call/apply/bind se bhi arrow function ka 'this' change nahi hota. Isliye object methods ke liye regular function aur callbacks (setTimeout, .map) ke liye arrow function best rehta hai.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"JavaScript implements inheritance through a Prototype Chain rather than traditional class copying. Even ES6 'class' syntax is syntactic sugar over constructor functions and prototypes. Every object holds an internal [[Prototype]] reference accessible via Object.getPrototypeOf. When accessing a property or method on an instance, the JavaScript engine checks the object's own properties first, then walks up the prototype chain through Constructor.prototype and Object.prototype until it reaches null, returning undefined if absent. Putting shared methods on the prototype rather than inside the constructor saves memory across instances.

For regular functions, the value of 'this' is resolved dynamically at the call site according to four precedence rules:
First, constructor binding with the 'new' keyword creates a fresh object and binds 'this' to it. Second, explicit binding uses call, apply, or bind — call takes comma-separated arguments and executes immediately, apply accepts an array of arguments and executes immediately, and bind returns a new function permanently bound to the specified context. Third, implicit binding assigns 'this' to the object to the left of the dot at invocation time; detaching a method into a standalone variable loses that context. Fourth, default binding resolves 'this' to undefined in strict mode.

Arrow functions follow a different model entirely: they have no own 'this' binding and instead capture 'this' lexically from their enclosing scope, which prevents context loss inside async callbacks and event handlers."`,
    codeExample: `class User {
  constructor(name) {
    this.name = name;
  }
  greet(greeting, badge) {
    return \`\${greeting}, \${this.name} [\${badge}]\`;
  }
}

const aman = new User('Aman');
console.log(Object.getPrototypeOf(aman) === User.prototype); // true (Prototype link)

// Explicit Binding: call, apply, bind
const guest = { name: 'Riya' };
console.log(aman.greet.call(guest, 'Hello', 'Pro'));      // Hello, Riya [Pro]
console.log(aman.greet.apply(guest, ['Namaste', 'Dev'])); // Namaste, Riya [Dev]

const boundGreet = aman.greet.bind(guest, 'Welcome');
console.log(boundGreet('Admin'));                         // Welcome, Riya [Admin]

// Arrow vs Regular inside callbacks:
const timer = {
  label: 'Sprint',
  start() {
    setTimeout(() => console.log('Lexical this:', this.label), 10); // 'Sprint'
  },
};
timer.start();`,
    diagramImage: 'images/js-prototype-this-binding.svg',
    diagramCaption:
      "JavaScript Prototype Chain lookup path to null alongside the 4 call-site rules and lexical arrow binding for 'this'.",
    tags: ['JavaScript', 'Prototypes', 'this Keyword', 'call apply bind', 'Arrow Functions'],
    updatedAt: '2026-11-28',
    createdAt: 1764202400000,
  },
  {
    id: 'blog-react-3-vdom-perf',
    title: 'React Rendering Lifecycle, Virtual DOM Reconciliation, Keys & Performance',
    course: 'React JS',
    level: 'Advanced',
    status: 'Published',
    summary:
      'State update se lekar Render Phase, O(n) Fiber Reconciliation, stable key prop kyun zaroori hai, aur React.memo / useCallback / Lazy Loading optimization ka complete breakdown.',
    theoryDefinition:
      'React separates UI updates into a pure Render Phase — where React invokes components to build a lightweight Virtual DOM (Fiber tree) and diffs it against the previous tree in O(n) heuristic time — and a Commit Phase that applies only minimal mutations to the real browser DOM. Stable element `key` props allow reconciliation to match list items accurately without destroying component state. Performance optimizations such as React.memo, useCallback, useMemo, and React.lazy reduce wasted subtree renders and shrink initial JavaScript bundle size.',
    hinglishContent: `React ki sabse badi strength yeh hai ki har chhoti state change par poora HTML page reload ya rebuild nahi hota. Lekin jab list ke items jumble hone lagein ya input typing slow lagne lage, tab samajh aata hai ki React ka Render -> Diff -> Commit lifecycle aur 'key' prop kaise kaam karta hai!

Diagram ke 3 phases ko crystal clear tarike se samjhein:

1. Step 1 — Trigger & Render Phase (Pure JS Calculation):
Jab aap setState ya Redux dispatch karte ho, tab React seedha browser DOM ko touch nahi karta! Pehle Render Phase chalta hai jahan component functions call hote hain aur memory me ek naya lightweight Virtual DOM (Fiber Tree) banta hai. Render Phase pure aur interruptible hota hai (React 18+ concurrent mode me high-priority user typing ko beech me pause/resume bhi kar sakta hai).

2. Step 2 — Diffing Algorithm O(n) & Stable Keys:
Poora tree compare karna normally O(n^3) hota hai, par React 2 smart assumptions se isko O(n) me kar deta hai:
- Agar parent element ka type badal gaya (<div> se <span>), toh poora neeche ka subtree unmount aur remount ho jata hai.
- Lists me React 'key' prop dekh kar pehchanta hai ki kaunsa item same hai aur kaunsa naya hai! Agar aapne galti se key={index} lagaya aur list me aage naya item insert/delete ya sort kiya, toh indexes shift ho jaate hain — React galat row me purani input/checkbox state reuse kar leta hai aur performance bhi girti hai! Hamesha stable unique database ID (key={item.id}) use karein.

3. Step 3 — Commit Phase & Optimization Guards:
Diffing se jo chhote badlaav nikle (sirf 1 text node ya class change), React Commit Phase me sirf wahi patches Real DOM par apply karta hai. Aur agar parent bar-bar re-render ho raha hai aur heavy child component ke props change nahi hue, toh React.memo(Child) + useCallback (function reference stable rakhne ke liye) + useMemo (object/array reference stable rakhne ke liye) lagakar poora child subtree skip kar sakte hain. Initial load fast rakhne ke liye heavy Admin/Charts routes ko React.lazy + Suspense se code-split karein.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"React decouples state updates from expensive real DOM mutations through a two-stage lifecycle: the Render Phase and the Commit Phase.

When state, props, or context change, React executes component functions to produce an updated Virtual DOM / Fiber tree and reconciles it against the previous snapshot using an O(n) heuristic diffing algorithm. Two rules govern diffing: elements of different types tear down and rebuild the entire subtree, while list elements are matched by their 'key' prop. Using array indexes as keys in dynamic, filtered, or sortable lists breaks reconciliation because shifting indexes causes React to mismatch instances, corrupt local child state like form inputs, and perform unnecessary DOM writes — so I always use stable unique IDs as keys.

Once diffing computes the minimal changeset, the Commit Phase applies only those exact mutations synchronously to the real DOM and runs layout/passive effects.

To optimize large React applications, I profile unnecessary re-renders before optimizing prematurely. When a parent renders frequently, I wrap expensive pure children in React.memo and stabilize passed callbacks and derived objects with useCallback and useMemo so shallow prop comparisons succeed. I also lift localized state closer to where it is used, use virtualized lists for thousands of rows, and split heavy routes via React.lazy and Suspense to reduce initial bundle weight."`,
    codeExample: `import { memo, useCallback, useMemo, useState } from 'react';

interface RowItem {
  id: string;
  title: string;
  done: boolean;
}

// 1. Wrapped in React.memo -> skips re-render unless item or onToggle changes
const TaskRow = memo(function TaskRow({
  item,
  onToggle,
}: {
  item: RowItem;
  onToggle: (id: string) => void;
}) {
  return (
    <li>
      <button type="button" onClick={() => onToggle(item.id)}>
        {item.done ? '✓' : '○'} {item.title}
      </button>
    </li>
  );
});

export function OptimizedTaskList({ initial }: { initial: RowItem[] }) {
  const [items, setItems] = useState(initial);
  const [filter, setFilter] = useState('');

  // 2. Stable callback reference for memoized TaskRow children
  const handleToggle = useCallback((id: string) => {
    setItems((prev) =>
      prev.map((row) => (row.id === id ? { ...row, done: !row.done } : row))
    );
  }, []);

  // 3. Memoized derived list
  const visible = useMemo(() => {
    const q = filter.trim().toLowerCase();
    return q ? items.filter((r) => r.title.toLowerCase().includes(q)) : items;
  }, [items, filter]);

  return (
    <ul>
      {/* 4. Stable unique key={row.id}, NEVER array index on dynamic lists */}
      {visible.map((row) => (
        <TaskRow key={row.id} item={row} onToggle={handleToggle} />
      ))}
    </ul>
  );
}`,
    diagramImage: 'images/react-virtual-dom-reconciliation.jpg',
    diagramCaption:
      'React Render Phase -> O(n) Virtual DOM Diffing with stable keys -> Minimal Real DOM Commit Phase with memoization skips.',
    tags: ['React JS', 'Virtual DOM', 'Reconciliation', 'Keys', 'React.memo'],
    updatedAt: '2026-11-28',
    createdAt: 1764202300000,
  },
];
