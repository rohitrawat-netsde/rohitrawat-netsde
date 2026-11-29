import type { BlogPost } from './blogsPortal';

export const DOTNET_LEGACY_BLOGS: BlogPost[] = [
  {
    id: 'blog-dotnet-01-framework48',
    title: '01. .NET Framework (4.6 to 4.8): CLR 4.0, AppDomains, GAC & Web.config',
    course: '.NET Core',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Windows-only .NET Framework 4.6, 4.7, 4.8 architecture, AppDomains process isolation, GAC DLL versioning, System.Web dependency, aur modern .NET migration roadmap.',
    theoryDefinition:
      '.NET Framework (versions 4.6 through 4.8.1) is a Windows-exclusive runtime stack built on CLR 4.0 that powers legacy WebForms, ASP.NET MVC 4/5, WCF, and WPF enterprise systems. Applications rely heavily on System.Web (HttpContext.Current), XML-based Web.config/App.config settings, machine-wide shared assemblies in the Global Assembly Cache (GAC), and AppDomains for logical isolation inside a single worker process — all of which were superseded by cross-platform, NuGet-isolated modern .NET.',
    hinglishContent: `Agar aap enterprise banking, automotive, ya healthcare projects par kaam kar rahe ho, toh aapka pala kabhi na kabhi **.NET Framework 4.6, 4.7, ya 4.8** legacy codebase se zaroor padega! Interviewer aksar poochta hai: ".NET Framework 4.8 aur .NET 8/10 me architectural farq kya hai?"

Diagram ke teeno sections ko step-by-step samjhein:

1. Windows Lock-In & 'System.Web' Architecture:
.NET Framework 4.x sirf **Windows OS** par chalta hai kyunki iski core libraries Windows Registry, COM interop, GDI+, aur IIS se tight coupled hain. Web apps me poora pipeline **'System.Web.dll'** par chalta hai, jahan static global **'HttpContext.Current'** kahin bhi access ho jaata tha (jo modern unit testing aur async thread switching me problems deta tha!).

2. 'AppDomain' & 'GAC' (Global Assembly Cache) Kya Hote Hain?
- **AppDomain (Logical Isolation):** Jab IIS ek 'w3wp.exe' process me 2 alag applications chalata tha ya koi third-party plugin unload karna hota tha, tab CLR AppDomains banata tha — bina naya OS process banaye memory crash isolation milti thi! (Modern .NET ne AppDomains hata kar light 'AssemblyLoadContext' diya).
- **GAC ('C:\Windows\Microsoft.NET\assembly'):** Machine-wide shared DLLs rakhne ki central jagah jiske liye Strong-Name signing ('.snk' key) chahiye hoti thi. Agar 2 apps ko ek hi DLL ke alag versions chahiye hon toh **"DLL Hell"** aur '<bindingRedirect>' headaches aate the! Modern .NET me har app apni NuGet DLLs 'bin/' folder me self-contained rakhti hai.

3. '.NET 4.6 -> 4.7 -> 4.8' Evolution & 'Web.config':
- **4.6 (2015):** 64-bit **RyuJIT** compiler aur 'AsyncLocal<T>' introduce hua taaki async calls me state safe rahe.
- **4.7 – 4.8 / 4.8.1:** Default **TLS 1.2/1.3** security, High-DPI WinForms/WPF scaling, ZLib compression improvements, aur security patches. **4.8.1 .NET Framework ka final major version hai** — naye features ab sirf modern .NET (.NET 8/10) me aate hain! Configuration XML 'Web.config' ('<appSettings>', '<connectionStrings>') me hoti hai aur migration ke liye Microsoft ka **YARP Strangler Fig** pattern use hota hai.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

".NET Framework 4.6 through 4.8 represents the mature, Windows-only generation running on CLR 4.0, powering enterprise WebForms, ASP.NET MVC 4/5, and WCF workloads, with 4.8.1 serving as its final major feature release.

Architecturally, .NET Framework installs system-wide on Windows rather than deploying side-by-side per application like modern .NET. Web applications depend directly on System.Web and static HttpContext.Current, configure behavior via XML Web.config files using bindingRedirects for NuGet version conflicts, and share strongly-named libraries machine-wide inside the Global Assembly Cache (GAC). Inside a worker process, CLR 4.0 used AppDomains to provide logical isolation and safe assembly unloading before AssemblyLoadContext replaced them in .NET Core.

Across 4.6 to 4.8, key platform upgrades included the 64-bit RyuJIT compiler, AsyncLocal<T>, mandatory TLS 1.2 security defaults, and High-DPI improvements. When modernizing a 4.6–4.8 solution today, I first upgrade projects to 4.8 for SDK-style csproj compatibility, isolate System.Web HttpContext.Current behind abstractions, replace legacy WCF/ASMX contracts with REST or CoreWCF, remove machine-wide GAC dependencies in favor of PackageReference NuGet assemblies, and adopt incremental YARP Strangler Fig reverse-proxy routing so controllers migrate endpoint-by-endpoint to .NET 8 or .NET 10 LTS cleanly without risky big-bang rewrites."`,
    codeExample: `<!-- 1. Classic Web.config Input (.NET Framework 4.6 - 4.8) -->
<configuration>
  <connectionStrings>
    <add name="MainDb" connectionString="Server=.;Database=PracticeShopDB;Trusted_Connection=True;" />
  </connectionStrings>
  <appSettings>
    <add key="EnableFeatureX" value="true" />
  </appSettings>
  <system.web>
    <compilation targetFramework="4.8" />
    <httpRuntime targetFramework="4.8" maxRequestLength="10240" />
  </system.web>
</configuration>

// 2. Reading Legacy Config & Checking Runtime Input -> Output
using System;
using System.Configuration;

// Input: Legacy Web.config / App.config key "EnableFeatureX" + Framework Target 4.8
string rawFlag = ConfigurationManager.AppSettings["EnableFeatureX"] ?? "false";
string connName = ConfigurationManager.ConnectionStrings["MainDb"]?.Name ?? "None";
bool enabled = bool.TryParse(rawFlag, out bool parsed) && parsed;

Console.WriteLine($"Target=.NET Framework 4.8 | Conn={connName} | FeatureX={enabled}");
// Output: Target=.NET Framework 4.8 | Conn=MainDb | FeatureX=True`,
    diagramImage: 'images/dotnet-01-framework48.svg',
    diagramCaption:
      '.NET Framework 4.6–4.8 stack: Windows System.Web coupling, AppDomains, GAC assembly sharing, Web.config, and version upgrades.',
    tags: ['.NET Framework', '4.8', 'AppDomain', 'GAC', 'Web.config'],
    updatedAt: '2026-11-28',
    createdAt: 1764207000000,
  },
  {
    id: 'blog-dotnet-02-iis-w3wp',
    title: '02. IIS Architecture & w3wp.exe: HTTP.sys, App Pools, Pipeline & ANCM',
    course: '.NET Core',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Windows IIS me request kaise travel karti hai: Kernel HTTP.sys -> WAS -> App Pool -> w3wp.exe Worker Process, Integrated vs Classic Pipeline, Recycling, aur InProcess hosting.',
    theoryDefinition:
      'Internet Information Services (IIS) handles incoming Windows HTTP/TLS traffic via kernel-mode HTTP.sys, which routes queued requests through WAS (Windows Process Activation Service) to isolated Application Pools backed by w3wp.exe worker processes. Modern Integrated Pipeline mode unifies native IIS stages with managed ASP.NET modules, whereas .NET Core apps plug into w3wp.exe via AspNetCoreModuleV2 (ANCM) using ultra-fast In-Process execution or Out-Of-Process reverse proxying to Kestrel.',
    hinglishContent: `Production Windows server par jab client API hit karta hai aur CPU 100% ho jata hai, toh Task Manager me aapko **'w3wp.exe'** process dikhta hai! Har senior .NET developer ko IIS ke andar 'HTTP.sys', **Application Pools**, aur 'w3wp.exe' ki life samajhni zaroori hai!

Diagram ke flow aur dono comparison cards ko step-by-step dekhein:

1. Request Journey: HTTP.sys -> WAS -> App Pool -> 'w3wp.exe':
- **HTTP.sys (Kernel Mode Driver):** Request seedhe Windows kernel me aati hai (TLS decrypt + kernel caching), user-mode me crash hone par bhi connection drop nahi hota!
- **WAS (Windows Process Activation Service):** Check karta hai ki us website ke **Application Pool** ka koi 'w3wp.exe' worker process chal raha hai ya nahi — agar nahi (ya idle shutdown tha) toh turant naya 'w3wp.exe' start karta hai!
- **Application Pool Isolation:** Har website ko alag App Pool milta hai — yani Site A ka 'w3wp.exe' crash ya memory leak kare toh Site B ka 'w3wp.exe' bilkul safe chalta rehta hai! (Ek server par multiple 'w3wp.exe' hone par Debugging Attach karte waqt Command Line column me AppPool name dekh kar sahi PID chunte hain).

2. Integrated vs Classic IIS Pipeline Mode:
- **Classic Mode (Legacy IIS 6):** Do alag pipelines — static HTML/CSS IIS serve karta tha aur '.aspx' ke liye 'aspnet_isapi.dll' alag load hoti thi (context switch slow + static files par ASP.NET Forms Auth nahi lagta tha).
- **Integrated Mode (Modern Default):** IIS aur ASP.NET mil kar EK unified pipeline banate hain — ab 'IHttpModule' authentication aur custom headers static PDFs/Images par bhi lag sakte hain!

3. App Pool Recycling & .NET Core Hosting ('InProcess' vs 'OutOfProcess'):
By default IIS App Pool har **29 hours** (ya high Private Bytes memory limit) par **Overlap Recycling** karta hai: naya 'w3wp.exe' spawn hota hai jab tak purana ongoing requests khatam kare. **Trap:** Recycle hote hi in-process 'Session' aur 'MemoryCache' clean ho jaate hain (multi-server ya recycle-safe caching ke liye **Redis** lagao!). Modern .NET Core/8 apps IIS me 'AspNetCoreModuleV2 (ANCM)' ke through **'InProcess'** ('IISHttpServer') chalti hain jo Kestrel proxy hop bachakar directly 'w3wp.exe' ke andar run hoti hain (OutOfProcess sirf fallback hai).`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"In IIS on Windows Server, incoming HTTP traffic is picked up first by kernel-mode HTTP.sys, which handles port sharing, TLS termination, and request queueing without touching user-mode processes. The Windows Process Activation Service (WAS) reads configuration and launches or routes requests into an Application Pool's dedicated worker process, w3wp.exe. Using separate Application Pools isolates memory spaces and AppPool identities so a crash or leak in one site never brings down another.

Inside w3wp.exe, IIS offers Classic and Integrated pipeline modes. Classic mode separates native IIS steps from the ASP.NET ISAPI pipeline, whereas modern Integrated mode merges them into a single unified pipeline so managed authentication, logging, and authorization modules run uniformly across dynamic endpoints and static assets alike.

For resilience, IIS schedules overlapped Application Pool recycling (every 29 hours by default or on private-memory thresholds), spinning up a fresh w3wp.exe cleanly while draining active requests; however, recycling wipes in-memory Session and MemoryCache, making external stores like Redis essential. When hosting ASP.NET Core on IIS via AspNetCoreModuleV2, I always use InProcess hosting inside w3wp.exe rather than OutOfProcess loopback proxying to Kestrel, eliminating an extra network hop and maximizing throughput."`,
    codeExample: `<!-- web.config for ASP.NET Core In-Process Hosting on IIS w3wp.exe -->
<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <location path="." inheritInChildApplications="false">
    <system.webServer>
      <handlers>
        <add name="aspNetCore" path="*" verb="*" modules="AspNetCoreModuleV2" resourceType="Unspecified" />
      </handlers>
      <aspNetCore processPath="dotnet" arguments=".\MyPortfolioApi.dll"
                  stdoutLogEnabled="false" hostingModel="inprocess" />
    </system.webServer>
  </location>
</configuration>

// C# Diagnostic Check: Inspect Current Worker Process & Hosting Model
using System.Diagnostics;

// Input: Running under IIS w3wp.exe (InProcess) vs Standalone Kestrel (dotnet.exe)
var proc = Process.GetCurrentProcess();
string hostingNote = proc.ProcessName.Equals("w3wp", StringComparison.OrdinalIgnoreCase)
    ? "IIS Integrated InProcess (ANCM inside w3wp.exe)"
    : $"Direct Process ({proc.ProcessName})";

Console.WriteLine($"PID={proc.Id} | Worker={proc.ProcessName} | Mode={hostingNote}");
// Sample Output under IIS: PID=14820 | Worker=w3wp | Mode=IIS Integrated InProcess (ANCM inside w3wp.exe)`,
    diagramImage: 'images/dotnet-02-iis-w3wp.svg',
    diagramCaption:
      'IIS request path through HTTP.sys -> WAS -> App Pool -> w3wp.exe, Integrated vs Classic pipeline, recycling, and InProcess ANCM.',
    tags: ['IIS', 'w3wp.exe', 'Application Pool', 'HTTP.sys', 'ANCM InProcess'],
    updatedAt: '2026-11-28',
    createdAt: 1764206900000,
  },
  {
    id: 'blog-dotnet-03-webforms',
    title: '03. ASP.NET WebForms: ViewState, PostBack & 8-Stage Page Lifecycle',
    course: '.NET Core',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Legacy .NET Framework WebForms apps me __VIEWSTATE kaise kaam karta hai, IsPostBack trap in Page_Load, dynamic controls ka timing, aur WebForms Page Lifecycle.',
    theoryDefinition:
      'ASP.NET WebForms (.aspx) simulates stateful desktop-like event-driven programming on top of stateless HTTP using ViewState hidden inputs and PostBacks. Every HTTP cycle executes a strict 8-stage Page Lifecycle — PreInit, Init, InitComplete, LoadViewState (postbacks only), LoadPostData, Load, Control Events (e.g., Button Click), PreRender, SaveState, Render, and Unload. Because ViewState restores serialized control properties between Init and Load, dynamic controls must be recreated in PreInit or Init, and database rebinding must be guarded by `if (!IsPostBack)`.',
    hinglishContent: `Agar aap purane banking ya government .NET 4.6–4.8 portals maintain kar rahe ho toh **ASP.NET WebForms ('.aspx')** interviews me **Page Lifecycle** aur **ViewState** ke sawaal hamesha aate hain!

Diagram ke 8 stages aur ViewState box ko dhyaan se yaad kar lein:

1. '__VIEWSTATE' & PostBack Kya Hai?
HTTP stateless hai (server bhool jata hai ki 2 second pehle kya click hua tha). WebForms ne desktop WinForms jaisa feel dene ke liye hidden HTML field '<input type="hidden" name="__VIEWSTATE" value="..." />' banaya! Server page bhejte waqt controls ka state Base64 serialize + MAC hash sign karke browser me bhej deta hai, aur jab user button dabata hai toh form wapas server par **PostBack** hota hai. **Caveat:** Heavy GridViews me ViewState MBs ka ho sakta hai aur page slow karta hai — read-only tables par 'EnableViewState="false"' lagao! (Note: ViewState default MAC-validated hai, encrypted nahi jab tak 'ViewStateEncryptionMode="Always"' na ho).

2. 8-Stage Page Lifecycle (Sequence Bilkul Ratna Nahi, Logic Samajhna!):
- **1 & 2. 'PreInit' & 'Init':** MasterPage/Theme set hota hai aur static controls initialize hote hain — **Yahin dynamic controls create karne chahiye** taaki next step me unhe ViewState mil sake!
- **3 & 4. 'LoadViewState' & 'LoadPostData' (Sirf PostBack par):** Hidden '__VIEWSTATE' decode hota hai aur user ne TextBox me jo naya text type kiya wo control properties me load hota hai.
- **5. 'Page_Load':** **Golden Bug Trap:** Agar aapne 'BindGrid()' bina **'if (!IsPostBack)'** likh diya, toh user ke Edit/Save click par bhi Grid dubara DB se reload hokar user ke changes uda dega!
- **6. Control Events ('btnSave_Click'):** 'Page_Load' ke BAAD hi button click ya dropdown change event chalta hai!
- **7. 'Page_PreRender':** Rendering aur ViewState save hone se pehle aakhri mauka kisi label/CSS ko update karne ka!
- **8. 'SaveState' -> 'Render' -> 'Page_Unload':** HTML emit hota hai aur database/file handles dispose kiye jaate hain.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"ASP.NET WebForms creates a stateful event-driven abstraction over stateless HTTP using server controls, PostBacks, and hidden __VIEWSTATE payloads. Because HTTP discards state after every response, WebForms serializes control property state into a Base64 MAC-signed hidden field on the page and restores it when the browser posts back.

Understanding the Page Lifecycle is essential for avoiding subtle bugs. The sequence begins with PreInit (ideal for switching MasterPages/Themes and instantiating dynamic controls) and Init (initializing the control tree before state restoration). On PostBacks only, LoadViewState restores saved state and LoadPostData applies submitted form inputs. Next runs Page_Load, where initial data loading must be wrapped in 'if (!IsPostBack)' so postbacks do not overwrite user inputs or erase GridView edits before control events run. Only after Page_Load do server events like btnSave_Click fire, followed by PreRender (the final safe hook before ViewState is frozen), SaveState, HTML Render, and Unload cleanup.

In large legacy apps, oversized ViewState on GridViews inflates payload sizes and hurts latency, so disabling EnableViewState on read-only controls, enabling MAC validation, and keeping dynamic control recreation inside PreInit/Init (matching control IDs consistently across postbacks) are key tuning practices before migrating incrementally toward Razor Pages, MVC, or Blazor."`,
    codeExample: `// Classic ASP.NET WebForms Code-Behind Simulation (OrderPage.aspx.cs)
using System;
using System.Collections.Generic;

public class SimulatedWebFormPage
{
    public List<string> Trace { get; } = new();
    public string StatusLabel { get; private set; } = "";

    public void RunLifecycle(bool isPostBack, string postedName)
    {
        Trace.Add("1. PreInit (Theme/Master)");
        Trace.Add("2. Init (Controls ready)");

        if (isPostBack)
        {
            Trace.Add("3. LoadViewState (__VIEWSTATE decoded)");
            Trace.Add($"4. LoadPostData (TextBox='{postedName}')");
        }

        // 5. Page_Load: Guard DB bind with !IsPostBack!
        if (!isPostBack)
            Trace.Add("5. Page_Load (!IsPostBack -> Bind Grid from DB)");
        else
            Trace.Add("5. Page_Load (PostBack -> Skip DB rebind!)");

        // 6. Control Event fires AFTER Page_Load
        if (isPostBack)
        {
            StatusLabel = $"Saved {postedName}";
            Trace.Add($"6. btnSave_Click ({StatusLabel})");
        }

        Trace.Add("7. PreRender -> 8. SaveState & Render -> Unload");
    }
}

// Input 1: Initial GET (!IsPostBack) | Input 2: Button Click PostBack with "Rohit"
var p1 = new SimulatedWebFormPage(); p1.RunLifecycle(false, "");
var p2 = new SimulatedWebFormPage(); p2.RunLifecycle(true, "Rohit");

Console.WriteLine("GET Steps: " + p1.Trace.Count + " | PostBack Label: " + p2.StatusLabel);
// Output: GET Steps: 4 | PostBack Label: Saved Rohit`,
    diagramImage: 'images/dotnet-03-webforms.svg',
    diagramCaption:
      'WebForms 8-Stage Page Lifecycle sequence highlighting !IsPostBack guard in Page_Load and __VIEWSTATE serialization.',
    tags: ['WebForms', 'ViewState', 'Page Lifecycle', 'PostBack', '.NET Framework'],
    updatedAt: '2026-11-28',
    createdAt: 1764206800000,
  },
  {
    id: 'blog-dotnet-04-mvc45',
    title: '04. ASP.NET MVC 4 / 5 (.NET 4.6–4.8): Routing, Filters, Razor & TempData',
    course: '.NET Core',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'MVC 4/5 clean separation vs WebForms, exact Filter pipeline order (Auth -> Action -> Result -> Exception), TempData vs ViewBag vs ViewData, aur OWIN Identity.',
    theoryDefinition:
      'ASP.NET MVC 4 and MVC 5 on .NET Framework 4.6–4.8 replace WebForms ViewState with clean Model-View-Controller separation, testable actions, Razor views, convention/attribute routing, and bundling. Incoming requests pass sequentially through four filter stages: Authorization, Action (before/after), Result (around Razor view rendering), and Exception filters. Controller-to-view state utilizes ViewData (string-keyed dictionary), ViewBag (dynamic wrapper over ViewData), and TempData (Session/Cookie-backed state surviving a single Redirect for PRG workflows).',
    hinglishContent: `WebForms ki heavy ViewState aur untestable code-behind problems khatam karne ke liye Microsoft **ASP.NET MVC** laya! Agar aapne .NET 4.6–4.8 par Enterprise MVC 4 ya MVC 5 projects par kaam kiya hai toh yeh 4 topics har interview me pooche jaate hain:

Diagram ke top pipeline aur bottom comparison panels ko samjhein:

1. MVC 4 / 5 Request & Filter Pipeline (Exact Sequence!):
Jab URL '/Orders/Details/5' aata hai, toh 'UrlRoutingModule' route match karke Controller factory se controller banata hai aur 4 Filters exact sequence me chalte hain:
- **1. Authorization Filter ('[Authorize]'):** Sabse pehle check karta hai user authenticated/authorized hai ya nahi ('ModelBinding' se bhi pehle!).
- **2. Action Filter ('OnActionExecuting' -> 'Action()' -> 'OnActionExecuted'):** Logging, audit tracking, ya validation run karta hai.
- **3. Result Filter ('OnResultExecuting' -> Razor View Render -> 'OnResultExecuted'):** View render hone se pehle headers/cache set karta hai.
- **4. Exception Filter ('[HandleError]'):** Kisi bhi step me error aaye toh catch karke clean Error view dikhata hai. (MVC 5 me **'AuthenticationFilter'** AuthZ se bhi pehle add hua plus **'[Route("api/v1/...")]'** Attribute Routing aayi!).

2. 'ViewData' vs 'ViewBag' vs 'TempData' (Classic Interview Trap!):
- **'ViewData["Msg"]'** ek dictionary hai (string keys, retrieval par type-cast chahiye); **'ViewBag.Msg'** usi same dictionary ke upar ek C# 'dynamic' wrapper hai (yani ek hi request me 'ViewData["X"] = 10' likh kar '@ViewBag.X' padh sakte ho! Dono 'RedirectToAction' par erase ho jaate hain).
- **'TempData["Alert"]'**: Session/Cookie me store hota hai aur **EK 'RedirectToAction' survive** karta hai! Form submit karke **PRG (Post-Redirect-Get)** pattern me '"Order Saved!"' flash message dikhane ke liye use hota hai (read hone ke baad clear ho jata hai jab tak '.Keep()' ya '.Peek()' na lagao!).
- Security & Frontend: CSRF attack rokne ke liye '@Html.AntiForgeryToken()' + '[ValidateAntiForgeryToken]', aur JS/CSS minify karne ke liye 'BundleConfig' lagate the (MVC 4 SimpleMembership se MVC 5 OWIN ASP.NET Identity par upgrade hua).`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"ASP.NET MVC 4 and 5 solved WebForms' ViewState bloat and tight IIS coupling by introducing clean Model-View-Controller separation, semantic Routing, HTML-encoded Razor views, and testable Controller actions without server-control PostBacks.

Every matched controller request flows through MVC's deterministic filter pipeline: Authorization Filters run first (preceded by Authentication Filters in MVC 5) before model binding; Action Filters wrap before and after the action method executes; Result Filters wrap Razor ViewResult execution; and Exception Filters intercept unhandled errors across the pipeline. Notice that unlike WebForms, model binding maps route segments, query strings, and form fields directly into typed C# ViewModel parameters validated cleanly via DataAnnotations and ModelState.IsValid.

For passing transient state, ViewData is a string-keyed dictionary and ViewBag is merely a dynamic wrapper over the same underlying ViewDataDictionary — both live for a single request and disappear on redirects, whereas strongly typed '@model ViewModels' are preferred for main views. TempData backs onto Session or cookies to survive a single RedirectToAction in Post-Redirect-Get (PRG) workflows, deleting itself once read unless preserved via Keep() or Peek(). Key differences between MVC 4 and MVC 5 include MVC 5's native Attribute Routing, OWIN middleware with ASP.NET Identity replacing SimpleMembership, and Authentication Filters."`,
    codeExample: `// ASP.NET MVC 4/5 Controller Simulation: ViewData/ViewBag/TempData + ModelState PRG Flow
using System;
using System.Collections.Generic;

public sealed class SimulatedMvcController
{
    public Dictionary<string, object> ViewData { get; } = new();
    public Dictionary<string, object> TempData { get; } = new();

    public string CreateOrderPost(decimal amount, bool modelStateIsValid)
    {
        ViewData["PageTitle"] = "Create Order"; // Lives ONLY for current view render
        if (!modelStateIsValid || amount <= 0)
        {
            return "View('Create', ErrorModel)";
        }

        // Post-Redirect-Get (PRG): TempData survives the Redirect!
        TempData["FlashSuccess"] = $"Order for {amount} created!";
        return "RedirectToAction('Index')";
    }

    public string IndexGetAfterRedirect()
    {
        string flash = TempData.TryGetValue("FlashSuccess", out var v) ? (string)v : "None";
        TempData.Remove("FlashSuccess"); // Cleared automatically after 1 read unless .Keep()
        return $"Rendered Index | Flash='{flash}' | RemainingTempData={TempData.Count}";
    }
}

// Input: Valid POST amount = 2500 -> Redirect -> Index GET
var ctrl = new SimulatedMvcController();
string postResult = ctrl.CreateOrderPost(2500m, modelStateIsValid: true);
string getResult = ctrl.IndexGetAfterRedirect();
Console.WriteLine($"POST: {postResult}\nGET:  {getResult}");
// Output:
// POST: RedirectToAction('Index')
// GET:  Rendered Index | Flash='Order for 2500 created!' | RemainingTempData=0`,
    diagramImage: 'images/dotnet-04-mvc45.svg',
    diagramCaption:
      'ASP.NET MVC 4/5 filter execution pipeline, ViewData/ViewBag vs PRG TempData behavior, and MVC 5 OWIN/Attribute Routing upgrades.',
    tags: ['ASP.NET MVC 4', 'MVC 5', 'Filters', 'TempData vs ViewBag', 'Razor'],
    updatedAt: '2026-11-28',
    createdAt: 1764206700000,
  },
  {
    id: 'blog-dotnet-05-evolution',
    title: '05. .NET Core 3.1 -> .NET 5, 6, 8, 9, 10 & 11 Evolution Roadmap',
    course: '.NET Core',
    level: 'Intermediate',
    status: 'Published',
    summary:
      '.NET Core 3.1 se .NET 5, 6 (Minimal APIs), 8 (LTS benchmark), 9 (HybridCache/OpenAPI), 10 (LTS) aur .NET 11 tak har release ke architectural changes aur migration flow.',
    theoryDefinition:
      'Modern .NET evolved from .NET Core 3.1 (cross-platform Generic Host with Startup.cs) through the unified .NET 5 release, .NET 6 LTS (unifying Program.cs and introducing Minimal APIs), .NET 8 LTS (IExceptionHandler, Keyed DI, SearchValues, Dynamic PGO, Native AOT maturity), .NET 9 STS (HybridCache, built-in OpenAPI, System.Threading.Lock), .NET 10 LTS (C# 14 field/extension members, SSE, endpoint validation), and into the .NET 11 STS wave focused on cloud-native AOT, AI abstractions, and runtime efficiency.',
    hinglishContent: `Interviews me yeh sawal ab har Senior .NET role me standard ho chuka hai: **"Aapne .NET Core 3.1 se .NET 6/8/10 par kya-kya naye changes dekhe aur legacy apps migrate kaise karte hain?"**

Diagram ko timeline order me samjhein — Microsoft ka release rule simple hai: **Even versions (6, 8, 10) = 3-Year LTS (Long Term Support)** aur **Odd versions (5, 7, 9, 11) = STS (Standard Term Support)**!

1. '.NET Core 3.1 (LTS)' & '.NET 5 (2020)':
- **Core 3.1:** 'System.Text.Json', Worker Services, aur Blazor Server laya; abhi bhi 'Program.cs' ('CreateHostBuilder') aur 'Startup.cs' ('ConfigureServices' + 'Configure') alag files me likhne padte the.
- **.NET 5:** Microsoft ne '"Core"' word drop kiya taaki .NET Framework 4.8 aur Core ek unified platform bane + **C# 9 'record'**, 'init', aur Windows ARM64 support mila.

2. '.NET 6 (LTS)' & '.NET 7':
- **Startup.cs GAYA!** 'WebApplication.CreateBuilder(args)' ne ek single 'Program.cs' me DI aur Middleware unified kar diya! Saath hi **Minimal APIs** ('app.MapGet()'), 'DateOnly'/'TimeOnly', Hot Reload, aur '.NET 7' me built-in Rate Limiting + Output Caching aaye.

3. '.NET 8 (LTS)' — Massive Enterprise Milestone:
Production standard: **Keyed DI Services** ('AddKeyedSingleton'), **'IExceptionHandler'** global middleware, **'FrozenDictionary'**, **Dynamic PGO** (bina code badle 15–20% faster JIT), **Primary Constructors**, aur mature **Native AOT** microservices!

4. '.NET 9 (STS)' -> '.NET 10 (LTS)' -> '.NET 11' Modernization:
- **.NET 9 (Nov 2024):** **'HybridCache'** (L1 Memory + L2 Redis stampede protection), built-in **'Microsoft.AspNetCore.OpenApi'** (Swagger/Swashbuckle replaced neatly with Scalar/OpenAPI), aur 'System.Threading.Lock'.
- **.NET 10 (LTS, Nov 2025):** 3-year enterprise LTS with **C# 14** ('field' keyword, extension properties/members), built-in Minimal API validation + Server-Sent Events ('Results.ServerSentEvents'), aur deep EF Core/JIT AVX boosts.
- **.NET 11 (Nov 2026 STS Wave):** Next innovation release pushing deeper Native AOT trimming, cloud container efficiency, aur unified 'Microsoft.Extensions.AI' ecosystem! Legacy upgrade ke liye 'Web.config -> appsettings.json' aur **YARP Strangler Fig** zero-downtime proxy best practice hai.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Microsoft follows a predictable yearly November cadence where even-numbered versions (.NET 6, .NET 8, .NET 10) carry three-year Long-Term Support (LTS) and odd versions (.NET 5, 7, 9, 11) ship shorter-term STS innovations.

Architecturally, .NET Core 3.1 established cross-platform Kestrel, System.Text.Json, and the Generic Host paired with Startup.cs. .NET 5 dropped the 'Core' label to unify the platform and added C# 9 records. Then .NET 6 LTS transformed hosting by removing Startup.cs in favor of 'WebApplication.CreateBuilder', Minimal APIs, DateOnly/TimeOnly, and global usings.

.NET 8 LTS introduced major enterprise wins: Dynamic PGO JIT optimization, Keyed DI services, 'IExceptionHandler' replacing boilerplate exception middleware, 'FrozenDictionary', Blazor Full-Stack SSR, and practical Native AOT APIs. Building on that, .NET 9 added 'HybridCache' with cache-stampede protection, built-in 'Microsoft.AspNetCore.OpenApi', and 'System.Threading.Lock'; .NET 10 LTS cemented long-term production features including C# 14 language ergonomics, native Minimal API validation, and Server-Sent Events; and the .NET 11 wave continues advancing AOT footprint reductions and unified 'Microsoft.Extensions.AI' tooling. When migrating legacy Framework or Core 3.1 apps, I move straight to the latest LTS (.NET 8 or .NET 10), convert Web.config to strongly-typed 'IOptions<T>', and use YARP for safe incremental traffic cutover."`,
    codeExample: `// Visual Code Evolution Input -> Modern Minimal Hosting Output (.NET 6 -> .NET 10/11)

// BEFORE (.NET Core 3.1): Required BOTH Program.cs CreateHostBuilder + Startup.cs
// public class Startup {
//     public void ConfigureServices(IServiceCollection services) { services.AddControllers(); }
//     public void Configure(IApplicationBuilder app) { app.UseRouting(); app.UseEndpoints(...); }
// }

// AFTER (.NET 6 -> .NET 8 / 10 / 11 Unified Minimal Hosting in Program.cs):
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddOpenApi();               // .NET 9+ built-in OpenAPI (replaces Swashbuckle)
builder.Services.AddKeyedSingleton<ITaxCalc, IndiaGstCalc>("IN"); // .NET 8+ Keyed DI

var app = builder.Build();
app.MapOpenApi();

// Input: GET /api/tax?amount=1000&region=IN
app.MapGet("/api/tax", (decimal amount, [FromKeyedServices("IN")] ITaxCalc calc) =>
    TypedResults.Ok(new { Amount = amount, TotalWithTax = calc.Apply(amount) }));

app.Run();
// Output JSON for Input (1000, IN @ 18%): { "amount": 1000, "totalWithTax": 1180.0 }`,
    diagramImage: 'images/dotnet-05-evolution.svg',
    diagramCaption:
      'Version evolution from .NET Core 3.1 through .NET 5, 6 LTS, 8 LTS, 9, 10 LTS & 11 plus YARP Strangler Fig migration steps.',
    tags: ['.NET Core 3.1', '.NET 6', '.NET 8 LTS', '.NET 9', '.NET 10', '.NET 11'],
    updatedAt: '2026-11-28',
    createdAt: 1764206600000,
  },
];
