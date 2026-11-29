import type { BlogPost } from './blogsPortal';

export const CSHARP_BASICS_BLOGS: BlogPost[] = [
  {
    id: 'blog-cs-01',
    title: '01. C# Program Structure, .NET CLR & How Code Runs',
    course: 'C#',
    level: 'Beginner',
    status: 'Published',
    summary:
      'C# code compile hokar IL (Intermediate Language) banta hai aur .NET CLR ka JIT compiler use native machine code me convert karke execute karta hai.',
    theoryDefinition:
      'C# is a strongly-typed, object-oriented language running on the .NET Common Language Runtime (CLR). When compiled via the Roslyn compiler, C# source code (.cs) is translated into Common Intermediate Language (IL/MSIL) paired with type metadata inside assemblies (.dll/.exe). At runtime, the CLR Just-In-Time (JIT) compiler translates hot IL methods into native CPU instructions while providing automatic Garbage Collection, type verification, ThreadPool scheduling, and exception handling.',
    hinglishContent: `Bilkul zero se samjhein: jab aap Visual Studio ya VS Code me 'Program.cs' likh kar 'dotnet run' chalate ho, toh aapka code directly CPU par run nahi hota! Uske peeche ek 2-step compilation architecture chalta hai jisse .NET cross-platform (Windows, Linux, macOS) ban paata hai.

Upar diagram ke charo boxes ko left se right step-by-step dekhein:

1. C# Source Code ('Program.cs'):
Sabse pehle aap human-readable C# likhte ho. Classic syntax me 'namespace', 'class Program', aur 'static void Main(string[] args)' entry point hota tha. Modern C# 9+ / .NET 8+ me Top-Level Statements aaye hain jisme compiler aapke liye hidden 'Program' aur 'Main' automatic generate kar deta hai — code clean aur beginner-friendly lagta hai!

2. Roslyn Compiler ('dotnet build' -> IL / MSIL):
Pehle step me Roslyn compiler aapke '.cs' files ki syntax aur types check karta hai aur unhe platform-independent **IL (Intermediate Language)** + metadata me badal kar '.dll' / '.exe' assembly banata hai. Dhyaan rakhein: IL abhi tak native machine code nahi hai — isliye yahi '.dll' Linux aur Windows dono par deploy ho sakti hai!

3. .NET CLR & JIT Compiler (Runtime Translation):
Jab app start hoti hai, tab **.NET CLR (Common Language Runtime)** load hota hai. CLR ke andar baitha **JIT (Just-In-Time)** compiler method ko pehli baar call hone par turant us OS ke CPU ke hisaab se native machine instructions (x64 ya ARM64) me compile karta hai aur cache kar leta hai — isi ke saath Tiered PGO runtime me hotspots ko aur optimize karta hai!

4. CLR Core Services Under the Hood:
Runtime par sirf code chalna hi nahi hota — CLR ke andar Garbage Collector (memory cleanup), Common Type System (CTS), structured exception handling, aur ThreadPool bhi lagatar kaam karte rehte hain. High-startup microservices ke liye .NET 8+ **Native AOT** option bhi deta hai jo build ke time hi seedha machine code bana deta hai aur memory footprint ko kaafi kam rakhta hai.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"C# uses a two-stage compilation model powered by the .NET Common Language Runtime (CLR), which enables both cross-platform portability and strong runtime safety.

In stage one, when we run dotnet build, the Roslyn compiler validates syntax and static types, then compiles .cs source files into platform-independent Intermediate Language (IL) along with assembly metadata packaged into .dll files. At this stage, the code is not yet tied to any specific CPU architecture.

In stage two, when the application runs, the CLR loads the assembly and its Just-In-Time (JIT) compiler translates IL methods on demand into native CPU instructions for the host OS (Windows, Linux, or macOS) and caches those compiled instructions in memory. In modern .NET, Tiered Compilation and Dynamic PGO further optimize frequently executed hot paths at runtime.

Beyond JIT compilation, the CLR manages critical infrastructure automatically: generational Garbage Collection, Common Type System verification, ThreadPool scheduling, and structured exception unwinding. For modern minimal APIs or containerized cloud services needing instant startup and minimal memory, .NET also supports Native AOT compilation directly to native binaries ahead of time."`,
    codeExample: `using System;

// Input: Command-line args ["api", "prod"] or top-level invocation
Console.WriteLine("1. CLR Architecture: C# -> IL -> JIT -> Native");
// Output: 1. CLR Architecture: C# -> IL -> JIT -> Native

var appInfo = AppRunner.Describe("MyPortfolio", new[] { "api", "prod" });
Console.WriteLine(appInfo);
// Output: App=MyPortfolio | Env=prod | ArgsCount=2 | OS=.NET

public static class AppRunner
{
    public static string Describe(string name, string[] args)
    {
        string env = args.Length > 1 ? args[1] : "dev";
        return $"App={name} | Env={env} | ArgsCount={args.Length} | OS=.NET";
    }
}`,
    diagramImage: 'images/cs-01-clr-pipeline.svg',
    diagramCaption:
      'Two-stage .NET execution flow: C# source -> Roslyn IL assembly -> CLR JIT native compilation with GC & ThreadPool services.',
    tags: ['C# Basics', 'CLR', 'JIT', 'IL', 'Program Structure'],
    updatedAt: '2026-11-28',
    createdAt: 1764202000000,
  },
  {
    id: 'blog-cs-02',
    title: '02. Variables, Data Types, Casting, var & Nullable Types',
    course: 'C#',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Finance me decimal vs double accuracy, var (compile-time) vs dynamic (runtime), safe TryParse parsing, aur null-safety operators (?, ?., ??, ??=).',
    theoryDefinition:
      'C# enforces strict static typing at compile time. Core primitive value types include integers (int, long), binary floating-point (double, float), base-10 financial precision (decimal), bool, and char, alongside reference types such as string. Implicit var determines the exact static type at compile time, whereas dynamic defers member resolution to the Dynamic Language Runtime at execution. Nullable annotations (string?, int?) combined with TryParse, ?., ??, and ??= eliminate NullReferenceException crashes safely.',
    hinglishContent: `Interviews me C# basics check karne ke liye sabse pehle teen questions pooche jaate hain: "Price store karne ke liye decimal kyun lagate hain?", "var aur dynamic me kya farq hai?", aur "NullReferenceException se kaise bachte ho?"

Diagram ke teeno cards ko step-by-step samjhein:

1. Numeric Precision — 'decimal' vs 'double':
Computer binary (base-2) me kaam karta hai, isliye 'double a = 0.1 + 0.2;' ka result exact 0.3 nahi balki '0.30000000000000004' aata hai! Banking, GST tax, invoice, ya wallet balance me yeh chhota sa rounding error audit fail karwa sakta hai! Isliye financial calculations me hamesha 128-bit **'decimal'** ('1499.95m') use karein jo exact base-10 precision deta hai. Explicit casting '(int)9.8' decimal part seedha kaat kar 9 deta hai, jabki 'Convert.ToInt32(9.8)' nearest integer 10 par round karta hai.

2. 'var' vs 'dynamic' (Compile-Time vs Runtime):
Beginners sochte hain ki C# ka 'var' JavaScript jaisa loose variable hai — yeh bilkul galat hai! 'var count = 5;' likhte hi compiler compile-time par uska type permanently 'System.Int32' lock kar deta hai, aur aapko poori IntelliSense milti hai. Baad me aap 'count = "hello"' nahi likh sakte. Iske opposite, **'dynamic'** compile-time checking bypass kar deta hai — spelling mistake hone par bhi compile pass ho jayega aur runtime par 'RuntimeBinderException' crash aayega, isliye clean APIs me dynamic avoid karein.

3. Safe Parsing ('TryParse') & Null-Safety Operators:
User input ya CSV text ko number me badalne ke liye 'int.Parse("abc")' application crash kar deta hai ('FormatException'), jabki 'int.Parse(null)' par 'ArgumentNullException' aur 'Convert.ToInt32(null)' par silently 0 milta hai! Isliye hamesha **'int.TryParse(raw, out int age)'** lagao jo bina kisi exception ke safely true/false batata hai. Null se bachne ke liye nullable annotation ('string?'), null-conditional ('user?.Name?.Trim()'), null-coalescing ('?? "Guest"'), aur null-assignment ('list ??= new()') lagayein aur '.csproj' me '<Nullable>enable</Nullable>' hamesha ON rakhein.

4. Casting Trap ('as' vs Direct Cast '(T)'):
'(Employee)obj' invalid cast par crash hota hai ('InvalidCastException'), jabki 'obj as Employee' safe null return karta hai — ya pattern matching 'if (obj is Employee emp)' sabse clean modern tarika hai!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"C# is strongly and statically typed, and choosing the right numeric and null-safety primitives prevents subtle financial and runtime bugs.

First, for monetary amounts, taxes, or billing totals, I always use decimal instead of double or float. Double uses base-2 binary floating point, so simple fractions like 0.1 + 0.2 introduce representation rounding errors, whereas decimal is a 128-bit base-10 type offering exact financial accuracy.

Second, var is strictly statically typed — the compiler infers the concrete type once at compile time, preserving full type safety and IntelliSense. By contrast, dynamic defers resolution to runtime via the DLR, risking RuntimeBinderException on typos and hurting performance, so I reserve it strictly for rare COM or untyped interop scenarios.

Third, when parsing external input, I prefer int.TryParse or decimal.TryParse over Parse to handle malformed data without exception overhead. Enabling Nullable Reference Types alongside the null-conditional (?.), null-coalescing (??), and compound null-assignment (??=) operators surfaces potential NullReferenceException paths cleanly at compile time, while pattern checks like 'obj is Employee emp' replace risky direct casts."`,
    codeExample: `using System;

// Input 1: Financial precision check
decimal moneySum = 0.1m + 0.2m;
double binarySum = 0.1 + 0.2;
Console.WriteLine($"Decimal: {moneySum} | Double: {binarySum}");
// Output: Decimal: 0.3 | Double: 0.30000000000000004

// Input 2: Nullable operators (?, ?., ??, ??=) & Safe TryParse
string? rawNickname = null;
string display = rawNickname?.Trim() ?? "Guest";
Console.WriteLine($"Display: {display}");
// Output: Display: Guest

string badInput = "28x";
string goodInput = "28";
bool okBad = int.TryParse(badInput, out int parsedBad);
bool okGood = int.TryParse(goodInput, out int parsedGood);
Console.WriteLine($"Bad={okBad}({parsedBad}), Good={okGood}({parsedGood})");
// Output: Bad=False(0), Good=True(28)`,
    diagramImage: 'images/cs-02-types-nullable.svg',
    diagramCaption:
      'Base-10 decimal vs binary double, compile-time var vs runtime dynamic, TryParse pattern, and nullable operators.',
    tags: ['Data Types', 'decimal', 'Nullable', 'TryParse', 'var vs dynamic'],
    updatedAt: '2026-11-28',
    createdAt: 1764201900000,
  },
  {
    id: 'blog-cs-03',
    title: '03. Operators, Control Flow (if-else, switch) & Loops',
    course: 'C#',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Pattern-matching switch expressions (relational & property patterns) aur for, foreach, while, do-while loops me sahi choice aur List mutation trap.',
    theoryDefinition:
      'C# control flow covers conditional branching (if/else, classic switch statements, and C# 8+ pattern-matching switch expressions) alongside iteration loops (for, foreach, while, do-while). Modern switch expressions return values cleanly, eliminate fall-through break boilerplate, and support relational (>), logical (and/or/not), and property patterns with compiler exhaustiveness warnings. Iteration loops range from index-driven for loops to read-only IEnumerable foreach loops and deferred yield-return iterators.',
    hinglishContent: `Chhote code readability details se senior developer aur beginner ka farq turant pata chalta hai! Purane C# me 30 lines ke 'if-else' ladders ya 'break;' bhoolne wale 'switch-case' blocks likhe jaate the, jabki modern C# switch expressions usko 6 clean lines me compile-time safety ke saath solve kar deta hai.

Diagram ke dono columns ko samjhein:

1. Modern Pattern-Matching Switch Expression:
Ab switch ek statement nahi balki value return karne wala expression ban chuka hai! Isme aap direct conditions likh sakte ho: '>= 90 => "A+"', range check '>= 75 and < 90 => "A"', null check 'null => "Missing"', ya object ke andar ki property check '{ IsVip: true, Total: >= 5000m } => "Gold"'! Sabse bada benefit: compiler khud warn karta hai agar aapne koi possible case chhod diya ('_' discard wildcard default handle karta hai) aur fall-through break lagane ki zaroorat hi nahi rehti!

2. Kaunsa Loop Kab Lagayein?
- **'for' loop:** Jab aapko element ka **index 'i'** chahiye (jaise array reverse swap karna, adjacent pair compare karna arr[i] vs arr[i+1], ya DSA two-pointer problems!).
- **'foreach' loop:** Jab sirf sequence ke har element ko read karna ho — yeh sabse safe hai kyunki off-by-one index error nahi hota aur 'IEnumerable<T>' collections par chalta hai. **Important Trap:** 'foreach' ke andar usi 'List<T>' ko Add ya Remove se modify karoge toh runtime par **'InvalidOperationException: Collection was modified'** aayega! Delete karne ke liye backward 'for' loop ya 'list.RemoveAll(...)' lagayein.
- **'while' vs 'do-while':** 'while' pehle condition check karta hai (0 baar bhi chal sakta hai); 'do-while' menu/retry prompts me kam se kam **1 baar** zaroor chalta hai.
- **Early Exit ('break' vs 'continue' vs 'return'):** 'break' poora loop turant khatam karta hai, 'continue' sirf current iteration skip karke next par jump karta hai, aur lazy infinite streams banane ke liye 'yield return' use hota hai jo poori List RAM me banaye bina ek-ek item emit karta hai! Modern C# 11+ me list patterns '[1, 2, ..]' bhi switch ke andar cleanly match kiye ja sakte hain.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"In modern C#, control flow has evolved well beyond nested if-else chains and verbose break-heavy switch statements.

For multi-branch mapping, I use C# 8+ switch expressions combined with relational, logical (and, or, not), and property pattern matching. Because switch expressions return a value directly without fall-through bugs and emit compiler warnings for non-exhaustive patterns, business-rule tiering becomes both shorter and safer.

For iteration, my choice depends on traversal needs. When only reading elements from a collection, I prefer foreach because it works uniformly on any IEnumerable<T> and eliminates index out-of-bounds errors. However, mutating a List<T> inside foreach throws InvalidOperationException due to version checks on the enumerator, so when filtering or removing elements in-place I use RemoveAll or iterate backward with a for loop. Standard for loops are ideal for index-based algorithms like two-pointer scans, while do-while guarantees at least one execution for retry prompts. Finally, for lazy sequences generated on demand, I yield values via yield return rather than allocating a temporary list."`,
    codeExample: `using System;

public record OrderInfo(bool IsVip, decimal Total);

// Input 1: VIP Order with Total = 6200, Normal Order with Total = 1500
Console.WriteLine("VIP Tier: " + GetTier(new OrderInfo(true, 6200m)));
// Output: VIP Tier: Gold
Console.WriteLine("Normal Tier: " + GetTier(new OrderInfo(false, 1500m)));
// Output: Normal Tier: Silver

// Input 2: Array loop skipping "SQL" cleanly with continue
string[] stack = ["C#", "SQL", ".NET"];
foreach (var tech in stack)
{
    if (tech == "SQL") continue;
    Console.Write(tech + " ");
}
// Output: C# .NET

static string GetTier(OrderInfo? order) => order switch
{
    { IsVip: true, Total: >= 5000m } => "Gold",
    { Total: >= 1000m and < 5000m } => "Silver",
    null => "None",
    _ => "Standard"
};`,
    diagramImage: 'images/cs-03-control-flow.svg',
    diagramCaption:
      'Pattern-matching switch expressions paired with for, foreach (InvalidOperationException trap), and while/do-while loops.',
    tags: ['Control Flow', 'Switch Expression', 'Loops', 'Pattern Matching'],
    updatedAt: '2026-11-28',
    createdAt: 1764201800000,
  },
  {
    id: 'blog-cs-04',
    title: '04. Methods, Parameters (ref, out, in, params) & Overloading',
    course: 'C#',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Method signatures me ref (two-way), out (guaranteed output), in (read-only struct ref), params (variable args) aur clean ValueTuple multiple return values.',
    theoryDefinition:
      'C# passes method arguments by value by default, copying primitive values or object references. Parameter modifiers alter passing semantics explicitly: ref aliases an already-initialized caller variable for two-way reads and writes; out passes a reference that the callee must assign before returning (powering Try* APIs); in passes a read-only reference avoiding large struct copy overhead; and params accepts variable-length comma-separated argument lists. Method overloading resolves distinct signatures at compile time.',
    hinglishContent: `C# me method ko variable bhejne ke 4 alag tarike hain aur interview me 'ref' vs 'out' vs 'in' almost pakka poocha jaata hai!

Diagram ke 4 quadrants ko compare karke yaad rakhein:

1. Default (By Value):
Normal parameter 'void Add(int x)' variable ki copy banata hai — method ke andar 'x = 100' karne par bahar caller ka original variable change nahi hota.

2. 'ref' Modifier (Two-Way Pass-By-Reference):
Caller ke paas variable **pehle se initialized** hona zaroori hai! Method us variable ko padh bhi sakta hai aur modify bhi kar sakta hai — jaise 'Swap(ref int a, ref int b)'. Jo badlaav method ke andar hoga wo seedha caller ke original variable par dikhega!

3. 'out' Modifier (Output Only — Uninitialized OK!):
'out' me caller bina value diye variable pass kar sakta hai (inline declaration: 'out double res'), lekin method ke andar compiler **force** karta hai ki return karne se pehle 'res' ko koi na koi value zaroor assign ho! Isi pattern par saare '.NET Try*' methods ('int.TryParse', 'dict.TryGetValue') bane hain.

4. 'in' Modifier (Read-Only Struct Reference):
Jab kisi game ya finance app me 64-byte ka bada 'struct' pass karna ho toh har call par copy banana mehanga padta hai. 'in LargeInvoiceStruct inv' lagane par copy zero hoti hai aur compiler guarantee deta hai ki method us struct ko modify nahi kar sakta!

5. 'params' & Modern ValueTuple Tip:
'int Sum(params int[] nums)' me aap 'Sum(1, 2, 3)' ya array dono pass kar sakte ho (aur '.NET 9' me 'params ReadOnlySpan<int>' se allocation-free variable args bhi support hote hain!). Aur agar aapko method se 2-3 values return karni hain, toh multiple 'out' parameters ke bajaye modern **ValueTuple '(int Min, int Max)'** return karna zyada clean aur async-compatible hota hai (async methods me 'ref'/'out'/'in' allowed nahi hote!). Method overloading me compiler argument count aur exact parameter types dekh kar compile time par call bind karta hai.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"By default, C# passes parameters by value, meaning modifications inside a method reassign only the local copy of a primitive or reference. When explicit reference semantics are needed, C# provides ref, out, and in modifiers.

With ref, the caller must initialize the variable beforehand, and the method can both read and mutate the caller's variable directly — useful for utilities like Swap. With out, the caller does not need to initialize the variable first, and the compiler guarantees the callee assigns a value along every return path; this powers the standard .NET Try* pattern such as int.TryParse and Dictionary.TryGetValue. With in, a struct is passed by read-only reference so large value types avoid copy overhead while remaining protected from mutation.

Two important practical notes: first, async methods cannot take ref, out, or in parameters, so when returning multiple outputs from modern or async methods, I prefer named ValueTuples like Task<(int Min, int Max)> instead of out parameters. Second, params lets callers pass variable-length comma-separated arguments cleanly, though overload resolution always favors exact fixed-parameter signatures before falling back to params, and named optional parameters improve call-site readability."`,
    codeExample: `using System;
using System.Linq;

// 1. Input ref: x = 10, y = 20 -> Swap
int x = 10, y = 20;
Swap(ref x, ref y);
Console.WriteLine($"After Swap ref: x={x}, y={y}");
// Output: After Swap ref: x=20, y=10

// 2. out (TryDivide pattern)
bool ok = TryDivide(15, 4, out double q);
Console.WriteLine($"TryDivide(15, 4): ok={ok}, result={q}");
// Output: TryDivide(15, 4): ok=True, result=3.75

// 3. params & ValueTuple return
Console.WriteLine("SumAll(2,4,6): " + SumAll(2, 4, 6));
// Output: SumAll(2,4,6): 12

var range = GetMinMax(new[] { 8, 3, 19, 1 });
Console.WriteLine($"Tuple Range: Min={range.Min}, Max={range.Max}");
// Output: Tuple Range: Min=1, Max=19

static void Swap(ref int a, ref int b) { (a, b) = (b, a); }
static bool TryDivide(int a, int b, out double res)
{
    if (b == 0) { res = 0; return false; }
    res = (double)a / b;
    return true;
}
static int SumAll(params int[] nums) => nums.Sum();
static (int Min, int Max) GetMinMax(int[] nums) => (nums.Min(), nums.Max());`,
    diagramImage: 'images/cs-04-methods-modifiers.svg',
    diagramCaption:
      'Side-by-side semantics of Value vs ref (two-way) vs out (must assign) vs in (read-only ref) plus params and ValueTuples.',
    tags: ['Methods', 'ref', 'out', 'in', 'params', 'Tuples'],
    updatedAt: '2026-11-28',
    createdAt: 1764201700000,
  },
  {
    id: 'blog-cs-05',
    title: '05. Strings, Immutability, StringBuilder & String Comparison',
    course: 'C#',
    level: 'Beginner',
    status: 'Published',
    summary:
      'C# strings heap par immutable hote hain: loops me O(n^2) copy problem ko StringBuilder se O(n) karne ka tarika aur Turkish-I safe OrdinalIgnoreCase equality.',
    theoryDefinition:
      'System.String is an immutable reference type stored on the managed heap: once created, its character buffer cannot be modified, so every concatenation allocates a brand-new string object. Repeated += concatenation inside loops causes O(n^2) memory churn and Gen 0 GC pressure. StringBuilder eliminates intermediate allocations by appending into mutable internal char chunks until ToString() emits one final string. Explicit StringComparison.OrdinalIgnoreCase ensures allocation-free, culture-invariant equality checks.',
    hinglishContent: `C# me 'string' reference type hone ke baad bhi value jaisa behave karta hai kyunki **System.String 100% Immutable** hai! Matlab ek baar heap par '"Hello"' ban gaya toh usko edit nahi kar sakte — har badlaav ek naya heap allocation banata hai.

Diagram me dono approaches ka memory difference clearly dikhta hai:

1. Loop Me '+=' Lagaane Ka Hidden Cost — O(n^2):
Socho aap loop me 1,000 rows ka CSV text 'csv += row + "\n";' likh kar bana rahe ho! Har iteration me pichli poori string + naya row dono copy hokar bilkul nayi heap memory me jaate hain — aur purani string kachra ban jaati hai (Gen 0 GC ko bar-bar cleanup karna padta hai!). 1,000 appends par lakhs of temporary characters waste hote hain.

2. 'StringBuilder' — O(n) Single Expandable Buffer:
'var sb = new StringBuilder();' memory me ek mutable 'char[]' buffer chunk banata hai. Jab aap 'sb.Append("Row-").Append(i)' chalate ho toh wo seedha usi existing buffer me likhta jata hai (bina purana discard kiye!). End me jab aap 'sb.ToString()' call karte ho, sirf **EK baar** final string banti hai! Rule of thumb: agar compile time par fixed 3-4 strings jodni hon toh '$"{a}-{b}"' best hai (compiler khud optimize karta hai); par loop me dynamic additions ke liye **hamesha StringBuilder** use karo!

3. String Comparison, Interning Pool & Null Guard:
Beginners likhte hain 'if (a.ToLower() == b.ToLower())' — isse comparison ke waqt 2 naye garbage strings bante hain aur Turkish culture jaise locales me 'i'.ToUpper() bug de sakta hai! Production standard: **'string.Equals(a, b, StringComparison.OrdinalIgnoreCase)'** (zero allocation, blazing fast!). Also C# compile-time literal strings CLR ke **Intern Pool** me share hote hain taaki duplicate '"Admin"' literals extra memory na lein, jabki 'new string(...)' se bana dynamic runtime string automatically intern nahi hota. Pre-sizing **'new StringBuilder(capacity: 256)'** lagane se internal array resize bhi kam ho jati hai aur multi-line JSON/SQL likhne ke liye C# 11+ raw string literals '"""..."""' escaping hassle khatam kar dete hain!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"In C#, System.String is an immutable reference type allocated on the managed heap. Immutability guarantees thread safety, hash-code stability when strings serve as Dictionary keys, and enables string interning where identical literals share a single heap instance.

However, immutability makes repeated loop concatenation with += an O(n^2) trap: each iteration copies every accumulated character into a brand-new string and discards the previous one, flooding Gen 0 Garbage Collection. Whenever building strings dynamically inside loops, I use StringBuilder, which maintains mutable internal character chunks and allocates the final string once on ToString() in O(n) amortized time. For fixed small interpolations outside loops, compiler-lowered $"..." handlers remain optimal.

For comparisons, calling a.ToLower() == b.ToLower() allocates two temporary strings and can fail under culture-specific casing rules like the Turkish-I problem. Instead, I use string.Equals(a, b, StringComparison.OrdinalIgnoreCase) or StringComparer.OrdinalIgnoreCase in Dictionaries and HashSets for allocation-free, deterministic matching. Additionally, pre-sizing StringBuilder with an estimated capacity cuts buffer reallocations in half, and C# 11 raw string literals eliminate fragile escape sequences inside JSON, regex, or SQL templates."`,
    codeExample: `using System;
using System.Text;

// Input: N = 4 rows, two role names "Admin" vs "admin"
var sb = new StringBuilder(capacity: 64);
for (int i = 1; i <= 4; i++)
{
    sb.Append("Row-").Append(i);
    if (i < 4) sb.Append(" | ");
}

Console.WriteLine("StringBuilder Result: " + sb.ToString());
// Output: StringBuilder Result: Row-1 | Row-2 | Row-3 | Row-4

// Case-insensitive zero-allocation equality
bool match = string.Equals("Admin", "admin", StringComparison.OrdinalIgnoreCase);
Console.WriteLine("OrdinalIgnoreCase Match: " + match);
// Output: OrdinalIgnoreCase Match: True

// C# 11+ Raw String Literal
string json = """
{ "role": "FullStack", "active": true }
""";
Console.WriteLine("JSON Payload: " + json.Trim());
// Output: JSON Payload: { "role": "FullStack", "active": true }`,
    diagramImage: 'images/cs-05-stringbuilder.svg',
    diagramCaption:
      'Loop += O(n^2) temporary heap copies vs StringBuilder O(n) chunked buffer and OrdinalIgnoreCase comparison.',
    tags: ['Strings', 'StringBuilder', 'Immutability', 'OrdinalIgnoreCase', 'Interning'],
    updatedAt: '2026-11-28',
    createdAt: 1764201600000,
  },
  {
    id: 'blog-cs-06-str-methods',
    title: '06. C# String All Methods Complete Guide (Trim, Substring, Replace, IndexOf)',
    course: 'C#',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Validation (IsNullOrWhiteSpace), Cleaning (Trim/PadLeft), Searching (Contains/StartsWith/IndexOf), aur Slicing (Substring, Ranges [..], zero-copy AsSpan).',
    theoryDefinition:
      'System.String provides non-mutating instance and static methods covering validation (IsNullOrWhiteSpace, IsNullOrEmpty), whitespace normalization (Trim, TrimStart, TrimEnd, PadLeft), ordinal substring searches (Contains, StartsWith, EndsWith, IndexOf, LastIndexOf), and text transformation (Substring, Replace, Insert, Remove). C# 8+ Index/Range syntax (text[..5]) and ReadOnlySpan<char> via text.AsSpan() enable expressive slicing and zero-allocation parsing on performance-critical hot paths.',
    hinglishContent: `Real-world C# backend me email cleaning, slug generation, file extensions check, ya ID formatting har API me aata hai — aur har string method naya string return karta hai!

Diagram ke 3 blocks me saare essential methods grouped hain:

1. Validation & Formatting ('IsNullOrWhiteSpace', 'Trim', 'PadLeft'):
Sabse pehle interview rule: 'IsNullOrEmpty("   ")' **false** return karta hai kyunki spaces empty nahi hain! Isliye validation ke liye hamesha **'string.IsNullOrWhiteSpace(input)'** use karo jo null, empty '""', aur '"   "' teeno ko true pakadta hai! Uske baad 'Trim()' dono sides ke spaces (ya specific characters jaise 'Trim('/')') hatata hai. Fixed-width invoice codes ("00042") ke liye ''42'.PadLeft(5, '0')' aur ''42'.PadRight(...)' lagate hain.

2. Searching & Matching ('Contains', 'StartsWith', 'IndexOf'):
'Contains(".net", StringComparison.OrdinalIgnoreCase)', 'StartsWith("Ro")', aur 'EndsWith(".pdf")' sab booleans dete hain. Position chahiye toh 'IndexOf('|')' pehli position aur 'LastIndexOf('/')' aakhri position deta hai (aur match na mile toh **-1** return karta hai!).

3. Slicing, Transforming & Zero-Copy 'AsSpan()':
- 'clean.Substring(startIndex, length)' ya modern C# range ''clean[..5]'' pehle 5 characters deta hai.
- 'Replace("Dev", "Arch")' saare occurrences replace karta hai (JS ke opposite — C# ka 'Replace' sabko replace karta hai!), 'Insert(idx, text)' beech me dalta hai, aur 'Remove(idx)' aage ka trim karta hai.
- Performance pro-tip: High-traffic API me 'Substring()' naya heap string banata hai, lekin **'clean.AsSpan(0, 5)'** ('ReadOnlySpan<char>') **ZERO memory allocate** kiye same memory window par read-only view de deta hai!

4. Real Project Tips ('Insert', 'ToUpperInvariant', 'Contains' vs 'IndexOf'):
- URL slugs ya API keys normalize karne ke liye '.ToLowerInvariant()' / '.ToUpperInvariant()' lagayein taaki machine culture locale bugs kabhi na aayein.
- 'Insert(index, value)' kisi string ke beech me naya text insert karke fresh string return karta hai (jaise '"123456".Insert(3, "-")' -> '"123-456"'), jabki 'Remove(startIndex, count)' specified range cut karta hai!
- Phone masking ya credit card masking ('"****-4242"') ke liye 'clean[^4..].PadLeft(9, '*')' jaise crisp combinations 1 line me solve ho jaate hain.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"C# System.String provides comprehensive non-mutating APIs across validation, searching, slicing, and formatting, and because strings are immutable every transforming call returns a fresh string instance without altering the original buffer.

For input validation, I always use string.IsNullOrWhiteSpace rather than IsNullOrEmpty so whitespace-only payloads are rejected cleanly, followed by Trim(), TrimStart(), or TrimEnd('/') to normalize boundaries and PadLeft/PadRight for fixed-width numeric codes or masking. For searching, I pass StringComparison.OrdinalIgnoreCase to Contains, StartsWith, EndsWith, and IndexOf — remembering IndexOf returns -1 when absent and that unlike JavaScript's single-match replace, C# String.Replace substitutes every matching occurrence cleanly.

For slicing, modern C# supports range syntax like clean[..5] alongside Substring(start, length), plus Insert and Remove for clean edits. On hot parsing paths such as log ingestion or CSV tokenizing where Substring allocates thousands of short-lived strings, I slice using ReadOnlySpan<char> via str.AsSpan(start, length) so parsing runs with zero heap allocations and minimal GC pressure. Notice also the difference between Culture-sensitive ToUpper() and invariant '.ToUpperInvariant()', which guarantees deterministic slug or API-key casing across any server locale. And when formatting values for APIs or logs, string.Join combined with Trim ensures clean normalized output without trailing delimiters, while 'IndexOfAny' efficiently searches multiple target delimiter characters simultaneously."`,
    codeExample: `using System;

// Input: raw = "  Rohit Rawat | .NET Developer  "
string raw = "  Rohit Rawat | .NET Developer  ";

// 1. Validation, Trim & PadLeft
bool isBlank = string.IsNullOrWhiteSpace("   "); // true (IsNullOrEmpty("   ") is false!)
string clean = raw.Trim();
string padded = "42".PadLeft(5, '0');
Console.WriteLine($"isBlank={isBlank} | clean='{clean}' | padded={padded}");
// Output: isBlank=True | clean='Rohit Rawat | .NET Developer' | padded=00042

// 2. Search & Range Slice
int pipeIdx = clean.IndexOf('|');
bool hasNet = clean.Contains(".net", StringComparison.OrdinalIgnoreCase);
string firstName = clean[..5];
string role = clean.Substring(pipeIdx + 2);
Console.WriteLine($"hasNet={hasNet} | first='{firstName}' | role='{role}'");
// Output: hasNet=True | first='Rohit' | role='.NET Developer'

// 3. Replace, Remove & Zero-Copy Span
string updated = clean.Replace("Developer", "Architect");
ReadOnlySpan<char> spanFirst = clean.AsSpan(0, 5);
Console.WriteLine($"updated='{updated}' | span='{spanFirst.ToString()}'");
// Output: updated='Rohit Rawat | .NET Architect' | span='Rohit'`,
    diagramImage: 'images/cs-06-string-methods.svg',
    diagramCaption:
      'Categorized System.String APIs: IsNullOrWhiteSpace validation, OrdinalIgnoreCase search, Replace/Remove, and zero-alloc AsSpan.',
    tags: ['C#', 'String Methods', 'Substring', 'Trim', 'AsSpan', 'IsNullOrWhiteSpace'],
    updatedAt: '2026-11-28',
    createdAt: 1764201580000,
  },
  {
    id: 'blog-cs-07-str-arr',
    title: '07. C# String to Array & Array to String (Split, ToCharArray, string.Join)',
    course: 'C#',
    level: 'Beginner',
    status: 'Published',
    summary:
      'String se string[] ya char[] conversion (Split + TrimEntries, ToCharArray) aur wapas String banana (string.Join, new string(char[]), ToString() trap).',
    theoryDefinition:
      'Converting between strings and arrays in C# handles two distinct granularities: word/token level and character level. String.Split with StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries parses delimited text into string[], while String.Join rejoins any array or IEnumerable<T> with a separator. At the character level, String.ToCharArray() copies characters into a mutable char[], and `new string(char[])` constructs a string from that buffer (unlike charArray.ToString(), which yields the type name).',
    hinglishContent: `Coding rounds aur CSV/Tag parsing me har developer ko String ko Array me aur Array ko wapas String me convert karna padta hai — aur ek chhoti si galti se ''System.Char[]'' output me aa jaata hai!

Diagram ke teeno conversions ko carefully dekhein:

1. String -> 'string[]' (Words / CSV Tokens):
Simple 'csv.Split(",")' karne par empty strings '""' aur extra spaces array me ghus jaate hain! .NET 5+ ka best one-liner hai:
'csv.Split(",", StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)'
Isse '" C#, , SQL , React "' seedha clean '["C#", "SQL", "React"]' ban jata hai!

2. 'string[]' ya 'int[]' -> String ('string.Join' vs 'string.Concat'):
Array ko comma ya pipe se jodne ke liye loop lagakar aakhri comma kaatne ki zaroorat nahi! Seedha **'string.Join(" | ", arr)'** chalao — yeh har type ('int[]', 'string[]', 'List<T>') par cleanly kaam karta hai bina trailing separator ke! Bina separator ke jodne ke liye 'string.Concat(arr)' lagate hain.

3. String <-> 'char[]' (Character Editing & Famous Trap):
Kyunki C# string immutable hai, kisi word ke characters swap/reverse/sort karne ke liye hum 'char[] chars = word.ToCharArray();' banate hain, phir 'Array.Reverse(chars)' ya 'Array.Sort(chars)' chalate hain. **Sabse Famous Bug:** wapas string banane ke liye agar aapne 'chars.ToString()' likha toh output **'"System.Char[]"'** milega!! Hamesha **'new string(chars)'** constructor use karein!

4. Real Interview Extensions (Substring Indexing, 'string.Create' & Anagram Check):
- Agar aapko poore string ke bajaye sirf beech ka part convert karna ho toh 'word.ToCharArray(startIndex, length)' bhi available hai!
- Two-word Anagram check karna ho toh dono strings par '.ToLowerInvariant().ToCharArray()' lagakar 'Array.Sort()' chalayein aur phir 'charsA.AsSpan().SequenceEqual(charsB)' se compare karein!
- Ultra-high-throughput code me .NET **'string.Create(length, state, (span, s) => ...)'** directly ek final string buffer par write karta hai bina temporary intermediate 'char[]' array banaye — yeh ASP.NET Core internals me tokens aur URLs generate karne ka golden optimization pattern hai.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"In C#, converting between strings and arrays depends on whether we need delimited tokens or individual mutable characters.

For delimited text into string[], I call String.Split combined with StringSplitOptions.RemoveEmptyEntries and TrimEntries (available since .NET 5), which handles double delimiters and surrounding whitespace cleanly in a single pass. You can also pass multiple delimiter characters or max-substring count limits when needed. To serialize any array, List<T>, or IEnumerable<T> back into a delimited string without trailing-separator edge cases, I use string.Join(separator, sequence), or string.Concat when concatenating items without separators.

When mutating individual characters — such as reversing a word, shifting ciphers, or checking anagrams via character sorting — I call word.ToCharArray() to obtain a mutable char[] buffer, apply operations like Array.Reverse(chars) or Array.Sort(chars), and build the resulting string with 'new string(chars)'. A classic mistake is calling chars.ToString(), which invokes Object.ToString() and returns 'System.Char[]' instead of text. For zero-intermediate-allocation formatting on hot paths, I rely on string.Create() writing straight into a Span<char> buffer, and stackalloc char[n] for short temporary scratch buffers without hitting the managed heap. Remember also that passing char separators directly to Split(',', StringSplitOptions.RemoveEmptyEntries) avoids allocating a temporary separator array cleanly, while string.Join avoids trailing separator edge cases across any IEnumerable<T> collection cleanly."`,
    codeExample: `using System;

// 1. Input String CSV -> string[] -> String
string tagsCsv = " C#, , SQL , .NET Core , React ";
string[] tagArray = tagsCsv.Split(
    ',',
    StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);

Console.WriteLine($"Split count={tagArray.Length} | Join='{string.Join(" | ", tagArray)}'");
// Output: Split count=4 | Join='C# | SQL | .NET Core | React'

// 2. Input String -> char[] -> Reverse -> String
string word = "DotNet";
char[] chars = word.ToCharArray();
Array.Reverse(chars);

string wrongWay = chars.ToString()!;     // Trap!
string rightWay = new string(chars);     // Correct constructor!
Console.WriteLine($"Wrong='{wrongWay}' | Right='{rightWay}'");
// Output: Wrong='System.Char[]' | Right='teNtoD'`,
    diagramImage: 'images/cs-07-string-array.svg',
    diagramCaption:
      'Bidirectional conversions: Split(RemoveEmptyEntries | TrimEntries) <-> string.Join and ToCharArray <-> new string(char[]).',
    tags: ['Split', 'ToCharArray', 'string.Join', 'String to Array', 'Array to String'],
    updatedAt: '2026-11-28',
    createdAt: 1764201560000,
  },
  {
    id: 'blog-cs-08-arr-methods',
    title: '08. C# Array All Methods Complete Guide (Sort, Reverse, Find, Copy, Resize)',
    course: 'C#',
    level: 'Beginner',
    status: 'Published',
    summary:
      'System.Array utility belt: Sort, Reverse, BinarySearch (bitwise result), Exists/Find/FindAll predicates, Copy/Fill/Clear, aur Range [1..4] vs AsSpan.',
    theoryDefinition:
      'System.Array provides fixed-size contiguous storage with O(1) random access and static utility helpers for sorting (Array.Sort using IntroSort), reversing (Array.Reverse), searching (IndexOf, O(log n) BinarySearch on sorted arrays), predicate matching (Exists, Find, FindAll, TrueForAll), bulk copying/initialization (Copy, Fill, Clear), and reallocation (Resize). C# 8+ Index (^1) and Range ([1..4]) operators slice arrays concisely, while AsSpan() avoids copy allocations.',
    hinglishContent: `Fixed-size data ke liye C# arrays memory-efficient aur blazing fast hote hain kyunki elements RAM me ek saath (contiguous) store hote hain! Is topic me 'System.Array' ke saare daily-use static methods aur tricks covered hain.

Diagram ke 3 blocks ko inputs/outputs ke saath samjhein:

1. Sorting, Reversing & BinarySearch:
- **'Array.Sort(nums)'**: In-place O(n log n) ascending sort karta hai (descending ke liye sort ke baad 'Array.Reverse(nums)' ya custom comparer pass karo).
- **'Array.BinarySearch(nums, 30)'**: Sorted array par O(log n) me index dhoondhta hai! **Important detail:** agar value na mile toh yeh '-1' nahi balki ek **negative bitwise complement** ('~insertionIndex') return karta hai taaki pata chale nayi value kahan insert hoti ('idx < 0' se check karein).

2. Predicate Search Helpers ('Exists', 'Find', 'FindAll', 'TrueForAll'):
Har filter ke liye LINQ ya manual loop likhna zaroori nahi: 'Array.Exists(nums, n => n >= 50)' bool deta hai, 'Array.Find(nums, n => n < 25)' pehla matching item deta hai, aur 'Array.FindAll(nums, n => n % 2 == 0)' naya filtered 'int[]' return karta hai!

3. Copy, Fill, Clear, Resize & Range Slicing ('^1', '[1..4]'):
'Array.Copy(src, dst, len)' fastest block copy hai; 'Array.Fill(arr, -1)' DP arrays initialize karne me super handy hai; 'nums[^1]' aakhri element deta hai; aur 'nums[1..4]' sub-array copy banata hai. Notice: 'Array.Resize(ref arr, newSize)' internally **naya array banakar purane elements copy** karta hai — agar size dynamic badalna hai toh 'List<T>' use karo, aur bina copy ke slice padhna hai toh 'nums.AsSpan(1, 3)' lagao!

4. Custom Comparers, Multidimensional vs Jagged Arrays & 'Clear()':
- Objects (jaise 'Employee[]') sort karne ke liye custom comparison lambda 'Array.Sort(emps, (a, b) => a.Salary.CompareTo(b.Salary))' pass karein — descending ke liye 'b' pehle rakhein!
- 'Array.Clear(arr)' array ko delete nahi karta, balki har slot ko default value ('0', 'false', ya reference types ke liye 'null') set kar deta hai.
- C# me 'int[,]' rectangular matrix 1 contiguous block hota hai, jabki 'int[][]' (Jagged Array — array of arrays) alag row lengths allow karta hai aur CPU cache friendly access deta hai!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"C# arrays store elements in contiguous memory, giving O(1) indexed access with minimal per-element overhead. The System.Array class provides rich built-in utilities: Array.Sort performs an in-place O(n log n) IntroSort (accepting custom Comparison<T> or IComparer<T> delegates for sorting objects), Array.Reverse flips elements in O(n), and Array.BinarySearch locates items in O(log n) on sorted arrays — returning the bitwise complement (~insertionIndex) when absent rather than strictly -1.

For condition checks without LINQ overhead, Array.Exists, Array.Find, Array.FindAll, and Array.TrueForAll accept delegates cleanly. For bulk initialization and memory operations, Array.Fill, Array.Clear (resetting slots to default(T)), and Array.Copy run efficiently using native block operations.

Two critical caveats come up in interviews: first, because arrays are fixed-size once allocated, Array.Resize(ref arr, n) secretly allocates a brand-new array and copies all elements — so dynamically growing collections should use List<T>. Second, C# 8+ range slicing like nums[1..4] allocates a new array copy, whereas nums.AsSpan(1, 3) provides a zero-allocation view over the original array. For temporary large worker arrays, renting buffers via ArrayPool<T>.Shared further avoids Gen 2 / LOH GC stalls."`,
    codeExample: `using System;

// Input Array:
int[] nums = [40, 10, 30, 20, 50];

// 1. Sort & BinarySearch
Array.Sort(nums);                         // [10, 20, 30, 40, 50]
int idx30 = Array.BinarySearch(nums, 30); // 2
int miss = Array.BinarySearch(nums, 35);  // < 0 (~3 = -4)
Console.WriteLine($"Sorted=[{string.Join(",", nums)}] | idx30={idx30} | miss={miss}");
// Output: Sorted=[10,20,30,40,50] | idx30=2 | miss=-4

// 2. Predicates, Slice & Fill
int[] evensOver20 = Array.FindAll(nums, n => n > 20 && n % 20 == 0);
int[] sliceCopy = nums[1..4];             // [20, 30, 40]
int lastVal = nums[^1];                   // 50
Array.Fill(sliceCopy, 0);                 // [0, 0, 0]

Console.WriteLine($"Over20Even=[{string.Join(",", evensOver20)}] | Last={lastVal} | Filled=[{string.Join(",", sliceCopy)}]");
// Output: Over20Even=[40] | Last=50 | Filled=[0,0,0]`,
    diagramImage: 'images/cs-08-array-methods.svg',
    diagramCaption:
      'System.Array methods grouped by Sorting/BinarySearch, Exists/FindAll predicates, Copy/Fill/Resize, and Index/Range slicing.',
    tags: ['Array Methods', 'Array.Sort', 'Array.FindAll', 'BinarySearch', 'AsSpan'],
    updatedAt: '2026-11-28',
    createdAt: 1764201540000,
  },
  {
    id: 'blog-cs-06',
    title: '09. Generic Collections: List<T>, Dictionary<K,V>, HashSet & Queue/Stack',
    course: 'C#',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Har problem ke liye sahi Generic Collection aur Big-O speed: List<T>, Dictionary<K,V> (TryGetValue), HashSet<T> deduplication, Queue/Stack aur legacy ArrayList pitfalls.',
    theoryDefinition:
      'System.Collections.Generic provides type-safe, zero-boxing collections tailored to distinct Big-O access patterns: List<T> (dynamic contiguous array with O(1) indexed lookup, O(1) amortized append, and O(n) linear search), Dictionary<TKey, TValue> (hash table with O(1) average key lookup via TryGetValue), HashSet<T> (unique unordered elements with O(1) Contains and set algebra), Queue<T> (FIFO), and Stack<T> (LIFO). Legacy non-generic collections like ArrayList box value types into System.Object and should be avoided.',
    hinglishContent: `Interviews aur system design me performance aksar sahi Data Structure / Collection choose karne par depend karti hai! Legacy .NET me ' + "'ArrayList'" + ' aur ' + "'Hashtable'" + ' hote the jo ' + "'object'" + ' store karke boxing penalty dete the — modern C# me hum hamesha type-safe **Generic Collections** use karte hain.

Diagram ke 4 collection boxes ka Big-O tradeoff samjhein:

1. 'List<T>' (Dynamic Array — Ordered Sequence):
Default collection jab ordered items store aur loop karne hon. Index ''list[i]'' **O(1)** hai aur ''Add()'' amortized O(1) hai (jab capacity full hoti hai toh internal array 2x size me reallocate hota hai; agar final size pata ho toh ''new List<string>(1000)'' capacity pehle dene se extra resize bach jaati hai!). Public API return type me ''List<T>'' ke bajaye ''IReadOnlyList<T>'' dena clean design hai taaki caller bahar se items delete na kar sake.

2. 'Dictionary<TKey, TValue>' (O(1) Key-Value Hash Lookup):
Jab 10,000 users me se ID '101' se user dhoondhna ho, toh 'users.FirstOrDefault(u => u.Id == 101)' **O(n)** loop chalata hai! Dictionary me lookup avg **O(1)** hota hai! **Zaroori Rule:** Seedha 'dict[key]' access mat karo — key missing hone par 'KeyNotFoundException' crash aata hai. Hamesha **'dict.TryGetValue(key, out var val)'** use karein!

3. 'HashSet<T>' (O(1) Uniqueness & Membership Check):
Duplicates hatane ya '"kya tag pehle se hai?"' check karne ke liye 'HashSet<string>(StringComparer.OrdinalIgnoreCase)' best hai ('UnionWith', 'IntersectWith' bhi milte hain).

4. 'Queue<T>' (FIFO), 'Stack<T>' (LIFO) & Thread-Safe Notes:
Email/order processing queue me 'Enqueue'/'Dequeue' (Queue), aur Undo history / bracket matching DSA me 'Push'/'Pop' (Stack). Empty queue/stack par crash se bachne ke liye hamesha 'TryDequeue(out var item)' / 'TryPop(out var item)' lagao! Note: Multi-threaded shared access me 'ConcurrentDictionary' ya 'ConcurrentQueue' lagayein kyunki generic 'Dictionary' aur 'List' concurrent writes par crash ho sakte hain. .NET 8+ me read-heavy config maps ke liye 'FrozenDictionary<K, V>' bhi hai jo runtime reads ko ultra-fast optimize kar deta hai!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"I choose C# generic collections based on algorithmic Big-O access patterns and memory behavior rather than defaulting to List<T> everywhere. Unlike legacy non-generic ArrayList or Hashtable, generics eliminate value-type boxing and provide compile-time type safety.

List<T> is backed by a contiguous resizing array, offering O(1) indexing and amortized O(1) Add operations, though linear Contains/Find scans run in O(n). When final size is known upfront, pre-sizing List<T>(capacity) prevents doubling reallocations, and exposing IReadOnlyList<T> preserves encapsulation.

For frequent lookups by ID or code, I use Dictionary<TKey, TValue> for O(1) average lookup and always access keys via TryGetValue(key, out value) rather than the indexer to avoid KeyNotFoundException. For deduplicating items or checking membership cleanly in O(1), I use HashSet<T> — passing StringComparer.OrdinalIgnoreCase for string keys. For ordered pipelines, Queue<T> provides FIFO ordering (with safe TryDequeue) and Stack<T> handles LIFO backtracking or undo stacks (with safe TryPop). For read-heavy configuration lookups, .NET 8+ FrozenDictionary<K, V> optimizes read throughput even further, while ConcurrentDictionary handles multi-threaded caches cleanly without race conditions since standard generic Dictionary is not safe for concurrent writes and throws on concurrent structural modification in busy APIs."`,
    codeExample: `using System;
using System.Collections.Generic;

// 1. Input Dictionary Lookup with TryGetValue
var users = new Dictionary<int, string>
{
    [101] = "Rohit",
    [102] = "Ananya"
};

bool found101 = users.TryGetValue(101, out var name101);
bool found999 = users.TryGetValue(999, out var name999);
Console.WriteLine($"101: {found101}({name101}) | 999: {found999}({name999 ?? "null"})");
// Output: 101: True(Rohit) | 999: False(null)

// 2. Input HashSet Case-Insensitive Deduplication
var tags = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
{
    "C#", "c#", "SQL", "sql", ".NET"
};
Console.WriteLine($"Unique Count={tags.Count} | Tags=[{string.Join(", ", tags)}]");
// Output: Unique Count=3 | Tags=[C#, SQL, .NET]

// 3. Queue (FIFO) vs Stack (LIFO)
var jobs = new Queue<string>();
jobs.Enqueue("Job-1"); jobs.Enqueue("Job-2");
var undo = new Stack<string>();
undo.Push("Edit-1"); undo.Push("Edit-2");
Console.WriteLine($"Queue Dequeue={jobs.Dequeue()} | Stack Pop={undo.Pop()}");
// Output: Queue Dequeue=Job-1 | Stack Pop=Edit-2`,
    diagramImage: 'images/cs-09-collections.svg',
    diagramCaption:
      'Big-O comparison across List<T>, Dictionary<K,V> TryGetValue, HashSet<T> uniqueness, Queue/Stack, and zero-boxing benefits.',
    tags: ['Collections', 'List', 'Dictionary', 'HashSet', 'Big-O', 'Queue Stack'],
    updatedAt: '2026-11-28',
    createdAt: 1764201500000,
  },
];
