import type { BlogPost } from './blogsPortal';

export const DOTNET_CORE_BLOGS: BlogPost[] = [
  {
    id: 'blog-dotnet-1',
    title: '06. ASP.NET Core DI Lifetimes (Transient, Scoped, Singleton) & Captive Dependency',
    course: '.NET Core',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'IoC Container lifetimes (Transient, Scoped, Singleton), Captive Dependency crash (Scoped inside Singleton), IServiceScopeFactory fix aur .NET 8 Keyed Services.',
    theoryDefinition:
      'ASP.NET Core features a built-in Inversion of Control (IoC) Dependency Injection container supporting three lifetimes: Transient (new instance per resolution), Scoped (one instance shared across a single HTTP request or manual scope), and Singleton (one instance for the entire application lifetime). Injecting a shorter-lived Scoped dependency into a Singleton creates a Captive Dependency bug causing stale state and EF Core threading failures, resolved safely via IServiceScopeFactory. Keyed Services (.NET 8+) support resolving distinct named implementations cleanly.',
    hinglishContent: `Dependency Injection ASP.NET Core ka dil hai — par lifetime choose karne me ek chhoti si galti production API me ' + "'InvalidOperationException'" + ' ya EF Core concurrency corruption la sakti hai!

Diagram ke 3 lifetime cards aur Captive Dependency box ko carefully samjhein:

1. 3 Service Lifetimes Ka Golden Rule:
- **' + "'AddTransient<T>()'" + ' (Har Call Par Naya Object):** Jab bhi kisi class ke constructor me inject hoga, container ek bilkul naya instance dega. Lightweight stateless helpers (EmailFormatter, PDF validator) ke liye best hai — kabhi expensive DB connections ya shared mutable state Transient me mat rakho!
- **' + "'AddScoped<T>()'" + ' (Ek HTTP Request Me Ek Instance):** Request aate hi ek scope banta hai — us pure request ke andar jitne bhi Controllers, Services, aur Repositories inject honge un sabko **wahi same Scoped instance** milega! Request khatam hote hi 'Dispose()' automatic chal jata hai. **EF Core 'DbContext' hamesha Scoped** hona chahiye taaki per-request unit-of-work safe rahe!
- **' + "'AddSingleton<T>()'" + ' (Poori App Me Sirf 1 Instance):** App start se shutdown tak sirf EK object banta hai ('IMemoryCache', 'IConfiguration', Telemetry). Dhyan rahe Singleton **100% Thread-Safe** hona chahiye!

2. Captive Dependency Trap & Fix ('IServiceScopeFactory'):
Agar aapne ek **'Singleton'** 'BackgroundJobWorker' ke constructor me **'Scoped'** 'AppDbContext' inject kar diya, toh 'AppDbContext' kabhi dispose hi nahi hoga — wo forever Singleton ke andar qaid (Captive) ho jayega! Development mode me ASP.NET Core ka 'ValidateScopes' startup par hi exception dekar aapko bacha leta hai. Sahi solution: Singleton me **'IServiceScopeFactory'** inject karo aur 'using var scope = _scopeFactory.CreateScope(); var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();' use karo! Plus .NET 8+ me multiple payment gateways ('"stripe"', '"razorpay"') ke liye **Keyed DI** lagate hain.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"ASP.NET Core ships a lightweight built-in IoC container managing three service lifetimes: Transient, Scoped, and Singleton. Transient creates a fresh instance every time a service is resolved — best for tiny stateless helpers. Scoped creates one shared instance per HTTP request scope and automatically disposes it when the request finishes, making it mandatory for EF Core DbContext, UnitOfWork, and per-request user context services. Singleton creates one shared instance for the entire process lifetime — ideal for caching, configuration, or thread-safe shared clients.

The biggest architectural pitfall is a Captive Dependency: injecting a Scoped (or Transient IDisposable) service directly into a Singleton constructor. Because the Singleton never dies, the trapped DbContext stays open across concurrent requests, causing memory leaks and non-thread-safe crashes. ASP.NET Core enables ValidateScopes automatically in Development to catch this at startup. Whenever a Singleton or IHostedService BackgroundService needs a Scoped dependency, I inject IServiceScopeFactory, create a 'using var scope = _factory.CreateScope()' per unit of work, and resolve DbContext inside that scope.

In .NET 8+, I also leverage Keyed Services ('AddKeyedScoped', '[FromKeyedServices]') whenever multiple strategy implementations like different payment or storage providers coexist cleanly, and use 'TryAddScoped' / 'TryAddSingleton' inside shared modular extension libraries so consumer overrides are never accidentally overwritten — keeping multi-project Clean Architecture DI registrations modular, predictable, and easy to swap in integration tests."`,
    codeExample: `using System;
using Microsoft.Extensions.DependencyInjection;

public interface IOperationId { Guid Id { get; } }
public sealed class OpId : IOperationId { public Guid Id { get; } = Guid.NewGuid(); }

// Input: Resolve Transient, Scoped, Singleton across 2 simulated HTTP Request Scopes
var services = new ServiceCollection();
services.AddKeyedSingleton<string>("gateway", "Stripe-Prod");
services.AddSingleton<OpId>();
services.AddScoped<Func<Guid>>(_ => { var g = Guid.NewGuid(); return () => g; });
services.AddTransient<IOperationId, OpId>();

using var root = services.BuildServiceProvider(validateScopes: true);
using var req1 = root.CreateScope();
using var req2 = root.CreateScope();

bool sameSingleton = ReferenceEquals(req1.ServiceProvider.GetRequiredService<OpId>(), req2.ServiceProvider.GetRequiredService<OpId>());
bool sameScopedInReq1 = req1.ServiceProvider.GetRequiredService<Func<Guid>>()() == req1.ServiceProvider.GetRequiredService<Func<Guid>>()();
bool diffTransientInReq1 = req1.ServiceProvider.GetRequiredService<IOperationId>().Id != req1.ServiceProvider.GetRequiredService<IOperationId>().Id;

Console.WriteLine($"SingletonSame={sameSingleton} | ScopedSameInReq={sameScopedInReq1} | TransientNewEachCall={diffTransientInReq1}");
// Output: SingletonSame=True | ScopedSameInReq=True | TransientNewEachCall=True`,
    diagramImage: 'images/dotnet-06-di-lifetimes.svg',
    diagramCaption:
      'Transient vs Scoped vs Singleton lifetimes, Keyed DI services, and solving Captive Dependency with IServiceScopeFactory.',
    tags: ['.NET Core', 'Dependency Injection', 'Captive Dependency', 'Keyed Services'],
    updatedAt: '2026-11-28',
    createdAt: 1764200600000,
  },
  {
    id: 'blog-dotnet-3-lifecycle',
    title: '07. ASP.NET Core Request Lifecycle: Kestrel, Middleware Pipeline & Endpoint Routing',
    course: '.NET Core',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Client HTTP request se lekar Kestrel server, bidirectional Middleware Russian-doll pipeline, Routing, Auth, aur Endpoint execution tak ASP.NET Core ka poora internal flow.',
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
Endpoint khatam hote hi execution reverse order me wapas aata hai: har middleware ke await next(context) ke neeche likha code (jaise total latency measure karna ya audit log likhna) reverse order me execute hota hai aur Kestrel final JSON client ko bhej deta hai. Note: Response start hone ke baad (body write hone ke baad) response headers modify nahi kar sakte! Custom scoped dependencies wale middleware ke liye 'IMiddleware' interface implement karna cleanest approach hota hai.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"In ASP.NET Core, every incoming request starts at the Kestrel web server, which parses raw HTTP traffic into an HttpContext and passes it into the middleware pipeline configured in Program.cs.

Middleware operates as a bidirectional Russian-doll chain built from RequestDelegate functions. On the incoming pass, each middleware runs pre-processing logic and calls await next(context) to forward control to the next component. Any middleware can also short-circuit the pipeline — for example, StaticFiles serving cached assets, RateLimiter rejecting excessive traffic, or Authentication returning 401 without ever invoking the controller. Once the matched endpoint executes and writes the response, execution unwinds in reverse order through every middleware's code after await next(context), which is ideal for timing latency or logging response status codes.

Registration order in Program.cs is critical. Global exception handling and logging middleware must be registered first so they wrap all downstream exceptions. Next come HTTPS redirection and static files, followed by UseRouting(), then UseCors(), UseAuthentication(), and UseAuthorization(), and finally MapControllers() or Minimal API endpoints. Authentication must precede Authorization so HttpContext.User is populated before policy checks evaluate it. For reusable or scoped middleware, I implement IMiddleware cleanly rather than inline app.Use lambdas."`,
    codeExample: `// Input Order Simulation: Middleware 1 -> Middleware 2 -> Endpoint -> Unwind
var logTrace = new System.Collections.Generic.List<string>();

// Program.cs Registration Order Best Practice:
// app.UseExceptionHandler();           // 1. Outermost safety net
// app.UseHttpsRedirection();           // 2. Transport security
// app.UseRouting();                    // 3. Route matching
// app.UseCors("AllowFrontend");        // 4. Must sit between Routing & Auth
// app.UseAuthentication();             // 5. Populate User identity
// app.UseAuthorization();              // 6. Enforce roles/policies
// app.MapControllers();                // 7. Endpoint execution

await RunMiddlewarePipeline(logTrace, async () => logTrace.Add("3. Endpoint Executed (200 OK)"));
Console.WriteLine(string.Join(" -> ", logTrace));
// Output: 1.MW-Before -> 2.Auth-Before -> 3. Endpoint Executed (200 OK) -> 4.Auth-After -> 5.MW-After

static async System.Threading.Tasks.Task RunMiddlewarePipeline(
    System.Collections.Generic.List<string> trace, Func<System.Threading.Tasks.Task> endpoint)
{
    trace.Add("1.MW-Before");
    trace.Add("2.Auth-Before");
    await endpoint();
    trace.Add("4.Auth-After");
    trace.Add("5.MW-After");
}`,
    diagramImage: 'images/dotnet-middleware-pipeline.jpg',
    diagramCaption:
      'ASP.NET Core bidirectional pipeline: incoming Request Path executes top middleware down to endpoint, then unwinds back on the Response Path.',
    tags: ['.NET Core', 'Middleware', 'Kestrel', 'Request Lifecycle', 'Program.cs'],
    updatedAt: '2026-11-28',
    createdAt: 1764202600000,
  },
  {
    id: 'blog-dotnet-2',
    title: '08. .NET 8+ Global Exception Handling: IExceptionHandler & ProblemDetails',
    course: '.NET Core',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Controllers me repetitive try-catch hatakar IExceptionHandler chain se centralized logging, traceId correlation, aur standardized RFC 7807 ProblemDetails JSON return karein.',
    theoryDefinition:
      'ASP.NET Core 8 introduced IExceptionHandler to centralize exception interception cleanly inside the standard exception-handling middleware without allocating per-request custom middleware lambdas. Multiple IExceptionHandler implementations register in DI and execute sequentially until one returns `true`, enabling targeted mapping of domain exceptions to HTTP 400/404 status codes and fallback mapping to sanitized RFC 7807 ProblemDetails JSON responses with trace identifiers and zero production stack-trace leaks.',
    hinglishContent: `Purane .NET projects me har controller action ke andar 15 lines ka 'try-catch' likha rehta tha — jisse code ganda hota tha aur alag-alag endpoints alag-alag error JSON formats bhej dete the! .NET 8+ ka **'IExceptionHandler'** aur **'AddProblemDetails()'** iska modern production standard hai.

Diagram ke teeno cards ko step-by-step samjhein:

1. Chain of Handlers (Ordered Execution):
Aap DI me multiple ordered 'IExceptionHandler' classes register kar sakte ho:
- Pehle 'ValidationExceptionHandler' register karo: agar incoming error 'ValidationException' hai toh yeh 400 BadRequest 'ProblemDetails' write karega aur **'return true;'** karega (chain yahin stop!). Agar error koi aur hai (jaise SQL Crash), toh **'return false;'** karke aage bhej dega!
- Phir 'GlobalFallbackHandler' register karo jo unknown 500 errors ko Serilog se log karega aur standardized error payload dega. Note: 'Program.cs' me 'builder.Services.AddProblemDetails();' aur **'app.UseExceptionHandler();'** lagana compulsory hai!

2. Standardized RFC 7807 'ProblemDetails' Format:
Har API error response ek uniform contract follow karta hai: 'type', 'title', 'status', aur sabse important **'traceId'**! Jab QA ya frontend user screenshot bhejta hai toh aap 'traceId' se Serilog/Application Insights me 2 seconds me exact stack trace dhoondh lete ho!

3. Production Security Rule & Common Pitfalls:
Kabhi bhi Production environment me 'exception.Message' ya 'exception.StackTrace' client JSON me mat bhejo (internal table names/SQL connection hints leak ho sakte hain!). 'IHostEnvironment.IsDevelopment()' check karke sirf local dev me full detail dikhayein.
- **Canceled Client Requests ('OperationCanceledException'):** Jab user tab band kare toh client disconnect error ko 500 Internal Server Error ki tarah error metrics me noise mat banao — use 499 / Debug log me cleanly handle karo!
- **Validation Errors (Minimal APIs vs MVC):** Field-level validation errors ke liye plain string ke bajaye **'ValidationProblemDetails'** ('errors: { email: [...] }') return karein taaki React forms direct field error highlight kar sakein!
- **UseStatusCodePages:** Sirf unhandled exceptions hi nahi, '404 NotFound' ya '405 MethodNotAllowed' responses ko bhi JSON 'ProblemDetails' format me normalize karne ke liye 'app.UseStatusCodePages()' zaroor lagayein.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Instead of scattering repetitive try-catch blocks across controllers or writing custom inline try-catch middleware, ASP.NET Core 8+ provides the clean IExceptionHandler abstraction paired with RFC 7807 ProblemDetails.

We register handlers via AddExceptionHandler<T>() and AddProblemDetails(), then call app.UseExceptionHandler() early in Program.cs right alongside UseStatusCodePages() so even bare 404 or 405 responses emit uniform JSON contracts. Handlers execute in registration order: a specialized handler inspects domain or validation exceptions, emits structured ValidationProblemDetails for field errors (400) or 404 NotFound, handles OperationCanceledException cleanly without polluting 500 error alerts when clients abort requests, and returns true to short-circuit. Returning false forwards unhandled exceptions down the chain to a global 500 fallback handler. Because handlers are singletons resolved from DI with HttpContext access, they cleanly consume ILogger and IProblemDetailsService without per-request closure allocations.

A critical production safeguard is environment-aware sanitization: we attach distributed OpenTelemetry Activity traceIds so support engineers can locate structured Serilog entries immediately, while exposing detailed messages or stack traces strictly in Development and masking internal database or filesystem details in Production so attackers cannot inspect schema hints, table structures, or server paths through error JSON."`,
    codeExample: `using System;

// Input Simulation: Testing Chained IExceptionHandler Behavior on Validation vs 500 Crash
static (bool Handled, int Status, string JsonTitle) RunHandlerChain(Exception ex, bool isDev)
{
    // Handler 1: Validation/Domain Exception -> 400
    if (ex is ArgumentException argEx)
        return (true, 400, $"Validation Error: {argEx.Message}");

    // Handler 2: Global Fallback -> 500 (Hide raw detail in Prod!)
    string detail = isDev ? ex.Message : "Unexpected server error. Share traceId with support.";
    return (true, 500, detail);
}

// Input 1: ArgumentException in Prod | Input 2: InvalidOperationException in Prod vs Dev
var r1 = RunHandlerChain(new ArgumentException("Quantity > 0 required"), isDev: false);
var r2Prod = RunHandlerChain(new InvalidOperationException("SQL timeout on dbo.Orders"), isDev: false);
var r2Dev = RunHandlerChain(new InvalidOperationException("SQL timeout on dbo.Orders"), isDev: true);

Console.WriteLine($"400 => Status={r1.Status}, Title='{r1.JsonTitle}'");
Console.WriteLine($"500 Prod => Status={r2Prod.Status}, SafeMsg='{r2Prod.JsonTitle}'");
Console.WriteLine($"500 Dev  => Status={r2Dev.Status}, Detail='{r2Dev.JsonTitle}'");
// Output:
// 400 => Status=400, Title='Validation Error: Quantity > 0 required'
// 500 Prod => Status=500, SafeMsg='Unexpected server error. Share traceId with support.'
// 500 Dev  => Status=500, Detail='SQL timeout on dbo.Orders'`,
    diagramImage: 'images/dotnet-08-exception-handler.svg',
    diagramCaption:
      'Ordered IExceptionHandler chain outputting sanitized RFC 7807 ProblemDetails JSON with traceId correlation.',
    tags: ['Middleware', 'IExceptionHandler', '.NET 8', 'ProblemDetails', 'Error Handling'],
    updatedAt: '2026-11-28',
    createdAt: 1764200500000,
  },
  {
    id: 'blog-dotnet-4-efcore-dapper',
    title: '09. EF Core vs Dapper: N+1 Query Problem, AsNoTracking & AsSplitQuery',
    course: '.NET Core',
    level: 'Advanced',
    status: 'Published',
    summary:
      'ORM performance disasters jaise N+1 query loops, ChangeTracker RAM overhead, aur Cartesian explosion ko EF Core optimizations aur Dapper CQRS read models se kaise solve karein.',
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
    codeExample: `// Input Comparison: 100 Orders x Items -> Naive N+1 (101 DB queries) vs Tuned EF Core / Dapper (1-2 queries)

// Path A: Tuned EF Core Read Query (0 N+1, 0 ChangeTracker RAM, DTO Projection)
// var orders = await db.Orders
//     .AsNoTracking()
//     .AsSplitQuery()
//     .OrderByDescending(o => o.CreatedAt)
//     .Take(50)
//     .Select(o => new OrderSummaryDto(o.Id, o.Customer.FullName, o.Items.Count, o.TotalAmount))
//     .ToListAsync(ct);

// Path B: Dapper High-Throughput Parameterized Read
// const string sql = @"SELECT o.Id, c.FullName, COUNT(i.Id) AS ItemCount, o.TotalAmount
//                      FROM dbo.Orders o INNER JOIN dbo.Customers c ON c.Id = o.CustomerId
//                      LEFT JOIN dbo.OrderItems i ON i.OrderId = o.Id
//                      WHERE o.CustomerId = @CustomerId GROUP BY o.Id, c.FullName, o.TotalAmount;";
// var rows = await conn.QueryAsync<OrderSummaryDto>(sql, new { CustomerId = 1 });

int orderCount = 100;
int naiveRoundTrips = 1 + orderCount;
int tunedQueries = 1;
Console.WriteLine($"Input={orderCount} orders | Naive N+1 Queries={naiveRoundTrips} | Tuned Projection/Dapper Queries={tunedQueries}");
// Output: Input=100 orders | Naive N+1 Queries=101 | Tuned Projection/Dapper Queries=1`,
    diagramImage: 'images/dotnet-efcore-nplus1-dapper.svg',
    diagramCaption:
      'Comparison of the EF Core N+1 round-trip bottleneck against tuned Include/AsNoTracking/AsSplitQuery and Dapper QueryAsync.',
    tags: ['.NET Core', 'EF Core', 'Dapper', 'N+1 Query', 'Performance'],
    updatedAt: '2026-11-28',
    createdAt: 1764202500000,
  },
  {
    id: 'blog-dotnet-10-modern-aot-cache',
    title: '10. Modern .NET 9/10/11 APIs: HybridCache, Minimal APIs, OpenAPI & Native AOT',
    course: '.NET Core',
    level: 'Advanced',
    status: 'Published',
    summary:
      '.NET 9, 10 LTS aur .NET 11 cloud-native features: HybridCache (Cache Stampede prevention), System.Text.Json Source Generators, OpenAPI, aur Native AOT microservices.',
    theoryDefinition:
      'Modern .NET (9, 10 LTS, and the .NET 11 wave) targets cloud-native density, zero-allocation throughput, and minimal cold starts. HybridCache combines fast L1 in-memory caching with L2 distributed stores (Redis) while coalescing concurrent cache misses to eliminate Cache Stampedes. Native AOT compiles Minimal APIs directly into self-contained machine binaries via compile-time Source Generators ([JsonSerializable]) replacing reflection-based serialization and Swashbuckle with Microsoft.AspNetCore.OpenApi.',
    hinglishContent: `Agar aap modern .NET 9, .NET 10 LTS, ya upcoming .NET 11 interviews ke liye prepare kar rahe ho, toh yeh 3 cloud-native architecture patterns aapko baaki candidates se 5 saal aage dikha dete hain!

Diagram ke teeno pillars ko real production problem ke saath samjhein:

1. 'HybridCache' (.NET 9+ — L1 RAM + L2 Redis + Stampede Protection):
Pehle jab developers 'IMemoryCache' ya 'IDistributedCache' (Redis) use karte the, tab ek bada production issue aata tha: **Cache Stampede**! Socho koi popular homepage cache key expire hui aur usi second 1,000 requests aa gayi — sabhi 1,000 requests ko cache MISS mila aur sabne ek saath SQL DB par 1,000 heavy queries chala di (DB down!). 'HybridCache' ka **'GetOrCreateAsync'** un 1,000 concurrent requests ko single-flight me merge karke sirf **1 DB query** chalata hai aur L1 (local fast RAM) + L2 (Redis) dono update karta hai! Plus **'RemoveByTagAsync("orders")'** se ek tag ke saare entries invalidate ho jaate hain!

2. Built-In OpenAPI, Validation & Server-Sent Events (.NET 9 / 10):
Swashbuckle Swagger ko replace karke Microsoft ne lightweight **'Microsoft.AspNetCore.OpenApi'** ('AddOpenApi()' + 'MapOpenApi()') diya hai jo Scalar UI aur Native AOT ke saath cleanly chalta hai. .NET 10 LTS ne Minimal APIs me built-in DataAnnotations Validation aur native 'Results.ServerSentEvents(...)' (AI token streaming ke liye awesome!) bhi add kar diya!

3. Native AOT & Compile-Time Source Generators (Cold Start < 20ms!):
Classic .NET reflection runtime par slow hoti hai aur containers me RAM zyada leti hai. **'CreateSlimBuilder(args)'** + **'[JsonSerializable(typeof(OrderDto))]'** + '<PublishAot>true</PublishAot>' lagakar .NET bina JIT compiler ke seedha native binary bana deta hai — Docker containers / Serverless functions me instant cold start aur half RAM usage! Note: AOT trimming me dynamic 'Newtonsoft.Json' ya reflection-based AutoMapper ke bajaye source-generated Mapperly aur '[LoggerMessage]' logging lagana best practice rehta hai, jabki .NET 10 / 11 me trimming warnings aur AOT diagnostics aur zyada clear ho chuke hain.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Modern .NET 9, .NET 10 LTS, and the .NET 11 wave focus heavily on high-density cloud-native services, compile-time code generation, and out-of-the-box resilience.

First, for caching at scale, I adopt .NET 9+ HybridCache instead of wiring IMemoryCache and IDistributedCache manually. HybridCache layers ultra-fast L1 in-process memory in front of L2 Redis, serializes safely, supports tag-based invalidation via RemoveByTagAsync, and — critically — prevents Cache Stampedes by coalescing thousands of simultaneous misses on an expired key down to a single database load.

Second, for API contracts and streaming, Microsoft.AspNetCore.OpenApi generates OpenAPI documents directly without heavy runtime reflection, pairing cleanly with Scalar UI, while .NET 10 LTS adds native DataAnnotations endpoint validation and first-class Server-Sent Events for real-time AI/event streaming.

Third, for latency-sensitive microservices or serverless containers, Native AOT paired with WebApplication.CreateSlimBuilder and System.Text.Json [JsonSerializable] source generators moves serialization, logging ('[LoggerMessage]'), configuration binding, and DI wiring from slow runtime reflection to compile time — cutting container image sizes, eliminating JIT warmup latency, and reducing RAM usage sharply, while remembering that heavy reflection-driven libraries such as legacy AutoMapper, Newtonsoft.Json, or dynamic EF queries must be replaced with compile-time source-generated or AOT-compatible alternatives like Mapperly or Dapper AOT."`,
    codeExample: `using System.Text.Json.Serialization;
using System.Threading;
using System.Threading.Tasks;

// 1. Source-Generated JSON Context for Zero-Reflection Native AOT Serialization
public sealed record ProductViewDto(int Id, string Title, decimal Price);

[JsonSerializable(typeof(ProductViewDto))]
public partial class AppJsonContext : JsonSerializerContext;

// 2. HybridCache Coalescing Demonstration (Stampede Protection Simulation)
// In Program.cs (.NET 9/10):
// builder.Services.AddHybridCache();
// await cache.GetOrCreateAsync($"prod:{id}", async ct => await repo.GetAsync(id, ct), tags: ["catalog"]);

// Input: Serialize DTO via AOT-ready AppJsonContext.Default
var dto = new ProductViewDto(101, "Mechanical Keyboard", 2499.00m);
string json = System.Text.Json.JsonSerializer.Serialize(dto, AppJsonContext.Default.ProductViewDto);
Console.WriteLine($"AOT Source-Gen JSON: {json}");
// Output: AOT Source-Gen JSON: {"Id":101,"Title":"Mechanical Keyboard","Price":2499.00}`,
    diagramImage: 'images/dotnet-10-modern-aot-cache.svg',
    diagramCaption:
      '.NET 9/10/11 stack: HybridCache L1+L2 stampede prevention, built-in OpenAPI/SSE, and Native AOT JSON source generators.',
    tags: ['.NET 9', '.NET 10 LTS', '.NET 11', 'HybridCache', 'Native AOT', 'OpenAPI'],
    updatedAt: '2026-11-28',
    createdAt: 1764206500000,
  },
];
