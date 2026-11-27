import { DEEP_CONCEPT_BLOGS } from './deepConceptBlogs';
import { DSA_ARRAY_BLOGS } from './dsaArrayBlogs';
import { DSA_CORE_BLOGS } from './dsaCoreBlogs';
import { DSA_STRING_BLOGS } from './dsaStringBlogs';

export type BlogCourse =
  | 'C#'
  | 'SQL'
  | '.NET Core'
  | 'JavaScript'
  | 'React JS'
  | 'DSA';

export type BlogLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type BlogStatus = 'Published' | 'Draft';

export interface BlogApproach {
  name: 'Brute Force' | 'Intermediate' | 'Optimal';
  complexity: string;
  explanation: string;
  code: string;
}

export interface BlogPost {
  id: string;
  title: string;
  course: BlogCourse;
  level: BlogLevel;
  status: BlogStatus;
  summary: string;
  theoryDefinition: string;
  hinglishContent: string;
  englishInterview: string;
  codeExample: string;
  diagramImage?: string;
  diagramCaption?: string;
  approaches?: BlogApproach[];
  tags: string[];
  updatedAt: string;
  createdAt: number;
}

export function resolveBlogAssetUrl(assetPath?: string): string | undefined {
  if (!assetPath) return undefined;
  const trimmed = assetPath.trim();
  if (!trimmed) return undefined;
  if (/^(https?:|data:|blob:)/i.test(trimmed)) return trimmed;
  const clean = trimmed.replace(/^\/+/, '');
  return `${import.meta.env.BASE_URL}${clean}`;
}

export interface CourseMeta {
  course: BlogCourse;
  slug: string;
  badge: string;
  tagline: string;
}

export const COURSE_CATALOG: CourseMeta[] = [
  {
    course: 'C#',
    slug: 'c-sharp',
    badge: 'C#',
    tagline:
      'Complete 17-topic C# roadmap from basics: CLR, Types, String Methods, String <-> Array, Array Methods, Collections, OOP, Memory, LINQ & Async/Await.',
  },
  {
    course: 'SQL',
    slug: 'sql',
    badge: 'SQL',
    tagline:
      'Joins, Covering Indexes, CTEs, Window Functions, Query Plans & T-SQL performance tuning.',
  },
  {
    course: '.NET Core',
    slug: 'dotnet-core',
    badge: '.NET',
    tagline:
      'DI Lifetimes, Middleware, Global Exception Handling, Minimal APIs, EF Core & Dapper.',
  },
  {
    course: 'JavaScript',
    slug: 'javascript',
    badge: 'JS',
    tagline:
      'Closures, Event Loop, Microtasks vs Macrotasks, Promises & immutable ES6+ array patterns.',
  },
  {
    course: 'React JS',
    slug: 'react-js',
    badge: 'React',
    tagline:
      'Hooks, Memoization, Component Architecture, Redux Toolkit Slices & Selector optimization.',
  },
  {
    course: 'DSA',
    slug: 'dsa',
    badge: 'DSA',
    tagline:
      '38 Pure-Loop DSA problems (no built-in shortcuts): 15 Array, 15 String, Searching, Sorting, Bit Manipulation, HashMap & HashSet — Brute -> Optimal.',
  },
];

export const BLOG_COURSES: BlogCourse[] = COURSE_CATALOG.map((c) => c.course);

export const BLOG_LEVELS: BlogLevel[] = [
  'Beginner',
  'Intermediate',
  'Advanced',
];

export function getCourseSlug(course: BlogCourse): string {
  return (
    COURSE_CATALOG.find((c) => c.course === course)?.slug ??
    course.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  );
}

export function getCourseBySlug(slug: string): CourseMeta | null {
  const normalized = slug.trim().toLowerCase();
  return COURSE_CATALOG.find((c) => c.slug === normalized) ?? null;
}

export const DEFAULT_BLOGS: BlogPost[] = [
  {
    id: 'blog-cs-01',
    title: '01. C# Program Structure, .NET CLR & How Code Runs',
    course: 'C#',
    level: 'Beginner',
    status: 'Published',
    summary:
      'C# code compile hokar IL (Intermediate Language) banta hai aur .NET CLR ka JIT compiler use machine code me run karta hai.',
    theoryDefinition:
      'C# is a strongly-typed, object-oriented language running on the .NET Common Language Runtime (CLR). C# source code (.cs) is compiled by the Roslyn compiler into Common Intermediate Language (IL/MSIL) inside an assembly (.dll/.exe). At runtime, the CLR Just-In-Time (JIT) compiler translates IL into native CPU instructions while managing memory, type safety, and exceptions.',
    hinglishContent:
      'Bilkul basic se samjho: jab aap `Program.cs` me C# code likhte ho aur `dotnet run` chalate ho, toh 2 steps hote hain. Pehle Roslyn compiler aapke C# code ko **IL (Intermediate Language)** me convert karta hai. Phir jab app run hoti hai, **.NET CLR** ka **JIT (Just-In-Time)** compiler us IL ko aapke OS/CPU ke native machine code me convert karta hai. Modern .NET me top-level statements se `Main()` method likhe bina seedha code likh sakte ho.',
    englishInterview:
      'In an interview, explain: "C# compiles in two phases: Roslyn compiles .cs files into platform-independent Intermediate Language (IL) packaged into assemblies, and at runtime the CLR JIT compiler translates IL into native machine code while providing Garbage Collection, type safety, and exception handling."',
    codeExample: `// Modern Top-Level Statements (Program.cs)
using System;

Console.WriteLine("Hello from .NET CLR!");

// Classic Equivalent
namespace MyApp;

public class Program
{
    public static void Main(string[] args)
    {
        Console.WriteLine($"Args count: {args.Length}");
    }
}`,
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
      'Primitives (`int`, `decimal`, `bool`, `string`), safe parsing (`TryParse`), `var` vs `dynamic`, aur Null-safety operators (`?`, `??`, `?.`).',
    theoryDefinition:
      'C# enforces strict static typing at compile time. Core built-in types include integers (int, long), floating-point (double, float), high-precision financial (decimal), bool, char, and string. Implicit var infers the exact static type at compile time, whereas dynamic defers binding to runtime. Nullable value types (Nullable<T> / int?) and nullable reference annotations (string?) combined with ?., ??, and ??= prevent NullReferenceException.',
    hinglishContent:
      'Money ya price calculation me hamesha `decimal` use karo (`double` me floating precision error aa sakta hai). `var` ka matlab loosely-typed nahi hai — compile time par hi `var` apna exact type lock kar leta hai! User input parse karne ke liye `int.Parse()` ki jagah `int.TryParse()` use karo taaki invalid input par crash na ho. Null se bachne ke liye `?.` (null-conditional) aur `??` (fallback default value) use karo.',
    englishInterview:
      'In an interview, explain: "C# is statically typed: var infers a concrete compile-time type, whereas dynamic bypasses compile-time checks until runtime. I always use decimal instead of double for financial calculations to avoid binary rounding errors, prefer TryParse over Parse for untrusted inputs, and leverage nullable reference types with ?. and ?? to prevent NullReferenceException."',
    codeExample: `decimal price = 1499.95m; // exact base-10 precision for money
var count = 3;            // inferred as System.Int32 at compile time

string? nickname = null;
string display = nickname?.Trim() ?? "Guest"; // "Guest"

string rawAge = "28";
if (int.TryParse(rawAge, out int age))
{
    Console.WriteLine($"Valid age: {age}, Total: {price * count}");
}`,
    tags: ['Data Types', 'decimal', 'Nullable', 'TryParse', 'var'],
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
      'Conditional branching, modern pattern-matching `switch` expressions, aur `for`, `foreach`, `while`, `do-while` loops ka sahi use.',
    theoryDefinition:
      'Control flow statements determine execution paths using conditional branching (if/else, switch statements, and C# 8+ pattern-matching switch expressions) and iteration constructs (for for index-based loops, foreach over IEnumerable/GetEnumerator, while for pre-condition loops, and do-while for post-condition execution).',
    hinglishContent:
      'Simple rule: jab array/list ka index chahiye toh `for` loop, aur jab bas har item read karna ho toh `foreach` sabse clean aur bug-free hai. Purane lambe `switch-case` aur `break` ki jagah modern C# `switch` expression use karo jo direct value return karta hai aur relational patterns (`>= 90`) bhi support karta hai.',
    englishInterview:
      'In an interview, explain: "I prefer foreach when iterating collections because it avoids off-by-one index bugs, and use for when index manipulation is required. For multi-branch mapping, I use modern C# switch expressions with relational and property pattern matching because they are concise and compiler-checked for exhaustiveness."',
    codeExample: `int score = 88;
string grade = score switch
{
    >= 90 => "A+",
    >= 80 => "A",
    >= 70 => "B",
    _ => "C"
};

string[] stack = ["C#", ".NET", "SQL"];
foreach (var tech in stack)
{
    if (tech == "SQL") continue;
    Console.WriteLine($"{tech} -> Grade {grade}");
}`,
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
      'Methods me `ref`, `out`, `in`, `params`, optional/named arguments aur method overloading kaise kaam karte hain.',
    theoryDefinition:
      'Methods encapsulate reusable behavior. C# supports pass-by-value by default and pass-by-reference modifiers: ref (caller initializes, callee can read/modify), out (callee must assign before returning, enabling multiple return values alongside Tuples), in (read-only reference avoiding struct copies), and params (variable-length arguments). Method overloading allows multiple methods with the same name but distinct parameter signatures.',
    hinglishContent:
      '`ref` tab use hota hai jab caller variable already initialized ho aur method use modify kar sake. `out` tab use hota hai jab method ko value assign karke wapas bhejni ho (jaise `int.TryParse`). `in` bade structs ko copy kiye bina read-only pass karne ke kaam aata hai. Aur `params` se aap jitne marzi arguments comma se pass kar sakte ho!',
    englishInterview:
      'In an interview, explain: "ref passes an already-initialized variable by reference for two-way updates, out requires the method to assign the variable before returning (commonly used in Try* patterns), and in passes a read-only reference to avoid copying large structs. Today, for returning multiple values cleanly, I prefer C# ValueTuples over multiple out parameters."',
    codeExample: `bool TryDivide(int a, int b, out double result)
{
    if (b == 0) { result = 0; return false; }
    result = (double)a / b;
    return true;
}

int SumAll(params int[] numbers) => numbers.Sum();

// Tuple return alternative
(int Min, int Max) GetRange(int[] nums) => (nums.Min(), nums.Max());`,
    tags: ['Methods', 'ref', 'out', 'params', 'Tuples'],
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
      'C# me `string` immutable hoti hai; loop concatenation me `StringBuilder` aur comparisons me `StringComparison.OrdinalIgnoreCase` use karein.',
    theoryDefinition:
      'System.String is an immutable reference type allocated on the managed heap: every modification produces a new string instance. StringBuilder maintains a mutable character buffer to perform O(n) repeated appends cleanly. Explicit StringComparison modes (Ordinal, OrdinalIgnoreCase) avoid culture-dependent bugs and extra allocations compared to ToLower().',
    hinglishContent:
      'Sabse badi galti beginners karte hain: `if (a.ToLower() == b.ToLower())` — isse do naye temporary strings memory me bante hain! Best practice hai `string.Equals(a, b, StringComparison.OrdinalIgnoreCase)`. Aur agar loop me 1000 baar string jod rahe ho toh `+=` ki jagah `StringBuilder` use karo warna memory aur CPU dono waste honge.',
    englishInterview:
      'In an interview, explain: "Because C# strings are immutable, repeated concatenation inside loops creates O(n^2) temporary heap allocations; I use StringBuilder to mutate a single buffer instead. For case-insensitive checks, I use string.Equals with StringComparison.OrdinalIgnoreCase rather than ToLower(), avoiding both extra allocations and Turkish-I culture bugs."',
    codeExample: `using System.Text;

var sb = new StringBuilder();
for (int i = 1; i <= 5; i++)
{
    sb.Append("Row-").Append(i).AppendLine();
}

bool same = string.Equals("Admin", "admin", StringComparison.OrdinalIgnoreCase);

// Raw string literal (C# 11+)
string json = """
{ "role": "FullStack", "active": true }
""";`,
    tags: ['Strings', 'StringBuilder', 'Immutability', 'OrdinalIgnoreCase'],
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
      'C# ke saare essential string methods: `Trim`, `Substring` / Range `[..]`, `Replace`, `Contains`, `StartsWith`, `IndexOf`, `PadLeft`, `Insert`, `Remove`, aur `IsNullOrWhiteSpace`.',
    theoryDefinition:
      'System.String provides a rich set of non-mutating inspection, searching, slicing, padding, and transformation methods. Because strings are immutable, every transformation method (Trim, Replace, Substring, ToUpperInvariant, PadLeft, Remove) returns a new string instance rather than modifying the existing one.',
    hinglishContent:
      'Real projects me 90% string kaam inhi methods se hota hai: input clean karne ke liye `Trim()` (or `TrimStart`/`TrimEnd`), blank check ke liye `string.IsNullOrWhiteSpace(s)` (ye `null`, `""`, aur `"   "` teeno check karta hai!), search ke liye `Contains`, `StartsWith`, `EndsWith`, `IndexOf`, slice ke liye `Substring` ya modern `[start..end]`, aur format ke liye `PadLeft` / `Replace`. Yaad rakho har method naya string return karta hai, purana change nahi hota.',
    englishInterview:
      'In an interview, explain: "C# strings are immutable, so methods like Trim, Replace, Substring, and Insert always return a new string. For validation I prefer string.IsNullOrWhiteSpace over IsNullOrEmpty, use StringComparison.OrdinalIgnoreCase for case-insensitive matching, and leverage C# range syntax (text[0..5]) or ReadOnlySpan<char> via AsSpan() when slicing on hot paths to avoid heap allocations."',
    codeExample: `string raw = "  Rohit Rawat | .NET Developer  ";

// 1. Validation & Cleaning
bool empty = string.IsNullOrWhiteSpace(raw); // false
string clean = raw.Trim();                   // "Rohit Rawat | .NET Developer"

// 2. Search & Check (case-insensitive)
bool hasNet = clean.Contains(".net", StringComparison.OrdinalIgnoreCase); // true
bool starts = clean.StartsWith("Rohit");     // true
int pipeIdx = clean.IndexOf('|');            // 12

// 3. Slice, Replace, Insert, Remove & Pad
string firstName = clean[..5];               // "Rohit" (modern range)
string role = clean.Substring(pipeIdx + 2);  // ".NET Developer"
string updated = clean.Replace("Developer", "Architect");
string padded = "42".PadLeft(5, '0');        // "00042"
string removed = "Hello World".Remove(5);    // "Hello"`,
    tags: ['C#', 'String Methods', 'Substring', 'Trim', 'IsNullOrWhiteSpace'],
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
      'String ko `string[]` ya `char[]` me todna (`Split`, `ToCharArray`) aur Array ko wapas String banana (`string.Join`, `new string(char[])`, `string.Concat`).',
    theoryDefinition:
      'Converting between strings and arrays relies on String.Split (splitting by delimiters with StringSplitOptions.RemoveEmptyEntries and TrimEntries into string[]), String.ToCharArray (copying characters into char[]), String.Join (joining any IEnumerable<T> or string[] with a separator), and new string(char[]) (constructing a string directly from a character array).',
    hinglishContent:
      'Interview aur coding rounds me sabse zyada use hone wale conversions: 1) Comma-separated string se `string[]`: `csv.Split(\',\', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)` — isse extra spaces aur blank entries automatic hat jate hain! 2) Word ko characters me todna (jaise palindrome ya string reverse): `char[] chars = text.ToCharArray();` phir `Array.Reverse(chars);` aur wapas string banane ke liye `string reversed = new string(chars);` (ya `chars.ToString()` mat karna, woh type name dega!). 3) `string[]` ya `int[]` ko wapas string jodne ke liye `string.Join(", ", arr)`.',
    englishInterview:
      'In an interview, explain: "To convert a delimited string to string[], I use Split with StringSplitOptions.RemoveEmptyEntries and TrimEntries. To manipulate characters like reversing or sorting, I convert to char[] with ToCharArray() and reconstruct via `new string(charArray)`—never `charArray.ToString()`, which returns System.Char[]. To join any array or sequence back into a string with a delimiter, I use string.Join."',
    codeExample: `// 1. String -> string[] (clean CSV)
string tagsCsv = " C#, , SQL , .NET Core , React ";
string[] tagArray = tagsCsv.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);

// 2. string[] / int[] -> String
string joined = string.Join(" | ", tagArray); // "C# | SQL | .NET Core | React"
int[] nums = [1, 2, 3];
string numText = string.Join("-", nums);      // "1-2-3"

// 3. String -> char[] -> Reverse -> String
string word = "DotNet";
char[] chars = word.ToCharArray();
Array.Reverse(chars);
string reversed = new string(chars);          // "teNtoD"`,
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
      'System.Array ke saare key methods: `Array.Sort`, `Array.Reverse`, `IndexOf`, `BinarySearch`, `Exists`, `Find`, `FindAll`, `Copy`, `Resize`, `Fill`, `Clear`, aur range slicing.',
    theoryDefinition:
      'System.Array provides static utility methods and instance members for fixed-size contiguous arrays: in-place sorting (Array.Sort), reversal (Array.Reverse), linear/binary search (Array.IndexOf, Array.BinarySearch), predicate matching (Array.Exists, Array.Find, Array.FindAll, Array.TrueForAll), memory copying (Array.Copy, Clone), reallocation (Array.Resize), and initialization (Array.Fill, Array.Clear).',
    hinglishContent:
      'C# me array fixed size ka hota hai, par `System.Array` me almost har operation ke liye ready methods hain: `Array.Sort(arr)` ascending sort karta hai (descending ke liye `Array.Reverse(arr)` chalao), `Array.BinarySearch(arr, val)` sorted array me O(log n) search karta hai, `Array.FindAll(arr, x => x > 10)` matching elements nikalta hai, aur `Array.Exists(arr, x => x == 5)` true/false batata hai. `Array.Resize(ref arr, newSize)` internally naya array banake copy karta hai — agar size baar-baar badalna ho toh `List<T>` use karo!',
    englishInterview:
      'In an interview, explain: "Arrays offer fast O(1) indexed access with minimal memory overhead. System.Array gives built-in in-place Sort and Reverse, O(log n) BinarySearch on sorted arrays, predicate helpers like Exists/Find/FindAll, and Array.Fill/Clear. Note that Array.Resize allocates a brand-new array and copies elements, so for dynamic resizing I prefer List<T>, and for zero-copy slices I use Span<T>."',
    codeExample: `int[] nums = [40, 10, 30, 20, 50];

// 1. Sort, Reverse & Search
Array.Sort(nums);                         // [10, 20, 30, 40, 50]
int idx = Array.BinarySearch(nums, 30);   // 2 (requires sorted array)
Array.Reverse(nums);                      // [50, 40, 30, 20, 10]

// 2. Predicate Methods
bool hasHigh = Array.Exists(nums, n => n >= 50); // true
int firstLow = Array.Find(nums, n => n < 25);    // 20
int[] evens = Array.FindAll(nums, n => n % 20 == 0); // [40, 20]

// 3. Copy, Fill, Clear & Index/Range
int[] copy = new int[3];
Array.Copy(nums, 0, copy, 0, 3);          // [50, 40, 30]
int last = nums[^1];                      // 10 (from end)
int[] slice = nums[1..4];                 // [40, 30, 20]
Array.Fill(copy, 0);                      // [0, 0, 0]`,
    tags: ['Array Methods', 'Array.Sort', 'Array.FindAll', 'BinarySearch', 'Span'],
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
      'Har use-case ke liye sahi collection: fixed data (`T[]`), dynamic list (`List<T>`), O(1) key lookup (`Dictionary`), aur unique items (`HashSet`).',
    theoryDefinition:
      'System.Collections.Generic provides type-safe data structures: arrays (T[]) for fixed-length contiguous memory, List<T> for dynamically resizing arrays (O(1) amortized append, O(n) search), Dictionary<TKey,TValue> for O(1) average hash-based key lookups, HashSet<T> for unique set operations, Queue<T> (FIFO), and Stack<T> (LIFO).',
    hinglishContent:
      'Agar aapko ID se fast lookup chahiye toh `List.Find()` (O(n)) ki jagah `Dictionary<int, User>` (O(1)) use karo, aur hamesha `TryGetValue` lagao taaki `KeyNotFoundException` na aaye. Duplicates hatane ya fast `Contains` check ke liye `HashSet<string>` best hai. Background job processing me `Queue<T>` (FIFO) aur undo/history me `Stack<T>` (LIFO) use hota hai.',
    englishInterview:
      'In an interview, explain: "I choose collections based on Big-O access patterns: List<T> for ordered sequential access, Dictionary<TKey, TValue> with TryGetValue for O(1) key lookups, and HashSet<T> when uniqueness or O(1) membership checks matter. In .NET, I also prefer IReadOnlyList<T> in public return signatures to prevent callers from mutating internal collections."',
    codeExample: `var users = new Dictionary<int, string>
{
    [101] = "Rohit",
    [102] = "Ananya"
};

if (users.TryGetValue(101, out var name))
{
    Console.WriteLine(name);
}

var uniqueTags = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
{
    "C#", "c#", "SQL" // stores only "C#" and "SQL"
};`,
    tags: ['Collections', 'List', 'Dictionary', 'HashSet', 'Big-O'],
    updatedAt: '2026-11-28',
    createdAt: 1764201500000,
  },
  {
    id: 'blog-cs-07',
    title: '10. OOP Basics: Class, Object, Constructors, Encapsulation & Properties',
    course: 'C#',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Class blueprint hai aur Object uska instance; Encapsulation private state ko properties (`get`, `private set`, `init`, `required`) se protect karta hai.',
    theoryDefinition:
      'A class encapsulates state (fields/properties) and behavior (methods) into a reusable blueprint. Access modifiers (public, private, protected, internal) enforce encapsulation. Modern C# properties support auto-implemented getters/setters, private set for domain-controlled mutation, init for object-initializer immutability, and required (C# 11) for compile-time mandatory initialization.',
    hinglishContent:
      'Kabhi bhi class ke fields `public` mat rakho — hamesha properties use karo. Agar balance ya status sirf class ke method (jaise `Deposit()`) se badalna chahiye toh `public decimal Balance { get; private set; }` likho. Primary constructors aur `required` properties C# code ko bahut clean aur safe banati hain.',
    englishInterview:
      'In an interview, explain: "Encapsulation protects domain invariants by hiding mutable state behind controlled methods and properties. In modern C#, I use private set for entity properties modified only via domain methods, and init/required properties for immutable configuration or request models."',
    codeExample: `public class BankAccount
{
    public required string AccountNumber { get; init; }
    public decimal Balance { get; private set; }

    public void Deposit(decimal amount)
    {
        if (amount <= 0) throw new ArgumentOutOfRangeException(nameof(amount));
        Balance += amount;
    }
}

var acc = new BankAccount { AccountNumber = "AC-901" };
acc.Deposit(500m);`,
    tags: ['OOP', 'Encapsulation', 'Class', 'Properties', 'Constructors'],
    updatedAt: '2026-11-28',
    createdAt: 1764201400000,
  },
  {
    id: 'blog-cs-08',
    title: '11. Inheritance, Polymorphism (virtual/override/new) & Abstract Class',
    course: 'C#',
    level: 'Intermediate',
    status: 'Published',
    summary:
      '`virtual` + `override` runtime polymorphism deta hai jabki `new` method hiding karta hai; `abstract` class partial implementation aur base contract share karta hai.',
    theoryDefinition:
      'Inheritance allows a derived class to reuse and extend a single base class. Runtime polymorphism is achieved with virtual/abstract members overridden via override in derived types, dispatching based on the runtime object type. By contrast, the new modifier hides a base member and dispatches by compile-time variable type. Sealed prevents further inheritance or overriding.',
    hinglishContent:
      'Interview ka classic trap: `override` vs `new`! Agar base reference `Notification n = new EmailNotification();` hai, toh `override` wala method `EmailNotification` ka chalega (runtime polymorphism), jabki `new` keyword use karne par base class ka hi method chalega! Jab common fields + constructor share karne hon tab `abstract class` best hai.',
    englishInterview:
      'In an interview, explain: "C# supports single class inheritance and runtime polymorphism using virtual and override, where method dispatch follows the runtime instance type. Using the new keyword instead hides the base method and resolves based on the reference variable type. I use abstract classes when subclasses share state or base logic, and sealed classes to close inheritance hierarchies."',
    codeExample: `public abstract class Notification(string recipient)
{
    public string Recipient { get; } = recipient;
    public abstract void Send(string message);
    public virtual string Channel() => "Generic";
}

public sealed class EmailNotification(string recipient) : Notification(recipient)
{
    public override string Channel() => "Email";
    public override void Send(string message) =>
        Console.WriteLine($"[{Channel()}] To {Recipient}: {message}");
}`,
    tags: ['Inheritance', 'Polymorphism', 'Abstract Class', 'virtual', 'override'],
    updatedAt: '2026-11-28',
    createdAt: 1764201300000,
  },
  {
    id: 'blog-cs-09',
    title: '12. Interfaces, Multiple Implementation, Generics & Record Types',
    course: 'C#',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Interfaces loose coupling aur multiple capabilities dete hain; Generics `<T>` reusable type-safety aur `record` immutable DTOs ke liye best hai.',
    theoryDefinition:
      'An interface defines a behavioral contract that a class or struct can implement alongside multiple other interfaces. Generics parameterize classes and methods with type constraints (where T : class, new()) without boxing overhead. C# records (C# 9+) provide concise syntax for immutable reference/value types with built-in value-based equality and non-destructive `with` expressions.',
    hinglishContent:
      'Class sirf ek parent se inherit kar sakti hai, par interfaces multiple implement kar sakti hai (`IRepository, IDisposable`). Dependency Injection aur Unit Testing (Moq/NSubstitute) ke liye interfaces zaroori hain. Aur API DTOs ke liye `record` use karo kyunki do records same data hone par `==` true dete hain!',
    englishInterview:
      'In an interview, explain: "I program to interfaces so services remain decoupled, mockable in xUnit tests, and swappable via Dependency Injection. I use generics with type constraints to eliminate duplicated wrapper code like ApiResult<T>, and sealed records for DTOs because they give immutability and value-based equality out of the box."',
    codeExample: `public interface IResult<T>
{
    bool IsSuccess { get; }
    T? Data { get; }
}

public sealed record ApiResult<T>(bool IsSuccess, T? Data, string? Error = null)
    : IResult<T>;

var ok = new ApiResult<string>(true, "Saved");
var copy = ok with { Data = "Updated" };`,
    tags: ['Interface', 'Generics', 'Records', 'DI', 'Clean Code'],
    updatedAt: '2026-11-28',
    createdAt: 1764201200000,
  },
  {
    id: 'blog-cs-10',
    title: '13. Value vs Reference Types, Boxing, Garbage Collection & IDisposable',
    course: 'C#',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Value types (`struct`) vs Reference types (`class`), Boxing/Unboxing cost, GC Generations (0/1/2), aur `IDisposable` + `using` se unmanaged cleanup.',
    theoryDefinition:
      'Value types (primitives, structs, enums) store their payload directly and copy by value, while reference types (classes, arrays, strings) allocate on the managed heap and copy references. Boxing wraps a value type inside a heap object. The .NET generational Garbage Collector (Gen 0, Gen 1, Gen 2, LOH) reclaims unreachable managed memory automatically, whereas IDisposable with `using` deterministically releases unmanaged resources (streams, DB connections, sockets).',
    hinglishContent:
      'GC sirf managed memory free karta hai — file handles, SQL connections, ya HTTP streams ko khud `using` block ya `using var` se dispose karna padta hai (`IDisposable`). Boxing tab hoti hai jab `int` ko `object` me dalte ho (extra heap allocation). GC ke 3 generations hote hain: Gen 0 (short-lived objects), Gen 1 (buffer), Gen 2 (long-lived singletons/caches).',
    englishInterview:
      'In an interview, explain: "Value types copy data by value while reference types copy heap pointers; boxing allocates a value type onto the managed heap, increasing Gen 0 GC pressure. The CLR Garbage Collector handles managed memory across Generations 0, 1, and 2, while unmanaged resources like SQL connections or file streams require IDisposable and `using` declarations for deterministic cleanup."',
    codeExample: `public readonly record struct Point(int X, int Y); // stack-friendly value type

public void ReadReport(string path)
{
    // Automatically calls stream.Dispose() at scope exit, even on exception
    using var stream = File.OpenRead(path);
    using var reader = new StreamReader(stream);
    Console.WriteLine(reader.ReadLine());
}`,
    tags: ['Memory', 'Boxing', 'Garbage Collection', 'IDisposable', 'struct'],
    updatedAt: '2026-11-28',
    createdAt: 1764201100000,
  },
  {
    id: 'blog-cs-11',
    title: '14. Exception Handling: try-catch-finally, throw vs throw ex & Filters',
    course: 'C#',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Catch block me hamesha `throw;` use karo (`throw ex;` stack trace uda deta hai), `when` exception filters lagao, aur domain-specific custom exceptions banao.',
    theoryDefinition:
      'Structured exception handling uses try, specific catch blocks ordered from most-derived to base Exception, optional `when` exception filters, and a guaranteed `finally` block for cleanup. Rethrowing with bare `throw;` preserves the original stack trace, whereas `throw ex;` resets the stack trace to the current line.',
    hinglishContent:
      'Bahut zaroori rule: agar catch block me error log karke aage bhejna hai toh **hamesha `throw;` likho, `throw ex;` mat likho** — kyunki `throw ex;` original error line ka stack trace mita deta hai! Empty `catch { }` kabhi mat chhodo. Specific exceptions (`SqlException`, `ArgumentException`) ko `Exception` se upar catch karo.',
    englishInterview:
      'In an interview, explain: "Always catch specific exceptions ordered before base Exception, use `when` filters to avoid catching and rethrowing unnecessarily, and rethrow with bare `throw;` instead of `throw ex;` so the CLR preserves the original call stack trace for production debugging."',
    codeExample: `public sealed class InsufficientBalanceException(string message)
    : Exception(message);

try
{
    ProcessPayout(amount: -10);
}
catch (InsufficientBalanceException ex) when (ex.Message.Contains("limit"))
{
    Console.WriteLine($"Limit reached: {ex.Message}");
    throw; // preserves original stack trace!
}`,
    tags: ['Exceptions', 'throw vs throw ex', 'Custom Exception', 'Clean Code'],
    updatedAt: '2026-11-28',
    createdAt: 1764201050000,
  },
  {
    id: 'blog-cs-12',
    title: '15. Delegates, Func, Action, Predicate, Events & Lambdas',
    course: 'C#',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Delegates type-safe function pointers hain; built-in `Action` (void), `Func` (returns value), `Predicate` (bool), aur `event` loose-coupled callbacks banate hain.',
    theoryDefinition:
      'A delegate is a type-safe object-oriented function pointer. .NET provides standard generic delegates: Action<T> (returns void), Func<T, TResult> (returns a value), and Predicate<T> (returns bool). Lambda expressions provide concise inline delegates, and the `event` keyword restricts external callers to += and -= subscription, preventing outside invocation or overwrite.',
    hinglishContent:
      'Har baar naya `delegate` declare karne ki zaroorat nahi: agar method kuch return nahi karta toh `Action<T>`, agar return karta hai toh `Func<Input, Output>` (last type hamesha return type hota hai!). `event` keyword delegate ko wrap karta hai taaki bahar wale sirf subscribe (`+=`) ya unsubscribe (`-=`) kar sakein, poora delegate overwrite na kar sakein.',
    englishInterview:
      'In an interview, explain: "Delegates provide type-safe callbacks; I rely on built-in Func<T, TResult> for transformations, Action<T> for void callbacks, and lambda expressions for inline strategies. When implementing the observer pattern, I expose `event EventHandler<T>` rather than a raw public delegate so subscribers cannot clear or invoke other listeners."',
    codeExample: `Func<decimal, decimal, decimal> applyDiscount = (price, pct) => price * (1 - pct / 100m);
Action<string> log = msg => Console.WriteLine($"[LOG] {msg}");

public class OrderProcessor
{
    public event EventHandler<int>? OrderPlaced;
    public void Place(int orderId) => OrderPlaced?.Invoke(this, orderId);
}

log($"Final price: {applyDiscount(1000m, 10m)}");`,
    tags: ['Delegates', 'Func', 'Action', 'Events', 'Lambda'],
    updatedAt: '2026-11-28',
    createdAt: 1764201020000,
  },
  {
    id: 'blog-cs-13',
    title: '16. LINQ Deep Dive: IEnumerable vs IQueryable & Deferred Execution',
    course: 'C#',
    level: 'Intermediate',
    status: 'Published',
    summary:
      '`IEnumerable` memory me filter karta hai jabki `IQueryable` SQL query banakar DB par chalata hai; LINQ deferred execution tab tak run nahi hota jab tak `ToList()` ya loop na chale.',
    theoryDefinition:
      'LINQ queries on IEnumerable<T> execute in-memory using delegates, whereas IQueryable<T> builds an expression tree translated by providers like EF Core into SQL executed on the database server. LINQ uses deferred execution: operators like Where and Select do not run until materialized via foreach, ToList(), Count(), or FirstOrDefault().',
    hinglishContent:
      'Performance ki sabse badi galti: DB query par `.ToList()` pehle laga dena aur phir `.Where()` lagana — isse poori table memory me aa jati hai! Pehle `IQueryable` par `.Where()`, `.OrderBy()`, `.Select()` lagao taaki SQL Server par hi filter ho, aur end me `.ToListAsync()` chalao. Also `FirstOrDefault` (0 ya 1st item) vs `SingleOrDefault` (1 se zyada mile toh exception) ka difference interview me zaroor poochte hain.',
    englishInterview:
      'In an interview, explain: "IEnumerable executes delegates in-memory after loading data, while IQueryable builds an expression tree that EF Core translates into SQL on the server. Because LINQ uses deferred execution, calling Where multiple times builds one combined query until ToListAsync or FirstOrDefaultAsync materializes it—avoiding N+1 or full-table loads."',
    codeExample: `// Deferred IQueryable: translates into a single filtered SQL query
IQueryable<Order> query = _db.Orders.AsNoTracking()
    .Where(o => o.Status == "Paid");

if (minAmount.HasValue)
    query = query.Where(o => o.Total >= minAmount.Value);

var topFive = await query
    .OrderByDescending(o => o.CreatedAt)
    .Take(5)
    .Select(o => new { o.Id, o.Total })
    .ToListAsync(ct);`,
    tags: ['LINQ', 'IQueryable', 'IEnumerable', 'Deferred Execution', 'EF Core'],
    updatedAt: '2026-11-28',
    createdAt: 1764201000000,
  },
  {
    id: 'blog-cs-14',
    title: '17. Async/Await, Task.WhenAll, ValueTask & CancellationToken',
    course: 'C#',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Non-blocking I/O (`async/await`), parallel calls with `Task.WhenAll`, zero-allocation cache hits (`ValueTask`), aur `.Result`/`.Wait()` deadlock se bachav.',
    theoryDefinition:
      'async/await builds a compiler state machine over Task and Task<T> for non-blocking I/O concurrency. Task.WhenAll runs independent async operations concurrently. ValueTask<T> avoids heap Task allocation when results are frequently available synchronously (e.g., cache hits). Blocking on async code via .Result or .Wait() risks thread-pool starvation and synchronization-context deadlocks.',
    hinglishContent:
      'Rule 1: `async` method me kabhi bhi `.Result` ya `.Wait()` mat lagao — hamesha `async` all the way `await` karo! Rule 2: `async void` sirf UI event handlers me allowed hai, baaki har jagah `async Task` return karo warna exception catch nahi hogi. Rule 3: agar 2 independent API calls hain toh ek ke baad ek `await` karne ki jagah `await Task.WhenAll(t1, t2)` se parallel chalao!',
    englishInterview:
      'In an interview, explain: "async/await frees threads during I/O waits, boosting throughput under load. I avoid async void (except event handlers) and never block with .Result/.Wait() to prevent deadlocks and thread-pool starvation. For independent I/O calls I use Task.WhenAll, propagate CancellationToken through every layer, and use ValueTask<T> on hot paths that often complete synchronously from cache."',
    codeExample: `public async Task<DashboardDto> LoadDashboardAsync(int userId, CancellationToken ct)
{
    var profileTask = _userApi.GetProfileAsync(userId, ct);
    var ordersTask = _orderRepo.GetRecentAsync(userId, ct);

    await Task.WhenAll(profileTask, ordersTask);
    return new DashboardDto(await profileTask, await ordersTask);
}`,
    tags: ['Async/Await', 'Task.WhenAll', 'ValueTask', 'CancellationToken', 'Concurrency'],
    updatedAt: '2026-11-28',
    createdAt: 1764200950000,
  },
  {
    id: 'blog-sql-1',
    title: 'SQL Joins (INNER vs LEFT) & Non-Clustered Index Hinglish',
    course: 'SQL',
    level: 'Beginner',
    status: 'Published',
    summary:
      'INNER JOIN sirf matching rows deta hai jabki LEFT JOIN left table ki saari rows rakhta hai; Index query scan ko fast seek me badalta hai.',
    theoryDefinition:
      'An INNER JOIN returns only rows with matching join keys in both tables, while a LEFT OUTER JOIN preserves all rows from the left table and fills unmatched right columns with NULL. A Non-Clustered Index stores an ordered B-tree of key columns with pointers (and optional INCLUDE covering columns) so SQL Server can perform Index Seeks instead of full table scans.',
    hinglishContent:
      'Agar aapko customers ke saath unke orders chahiye aur un customers ko bhi dikhana hai jinke 0 orders hain, toh `LEFT JOIN` lagayein. `WHERE` filter lagate waqt dhyaan rakhein ki right table ki condition `ON` clause me dalein warna `LEFT JOIN` `INNER JOIN` ban jayega. Performance ke liye frequently searched columns par `INCLUDE` columns ke saath covering index banayein.',
    englishInterview:
      'In an interview, explain: "INNER JOIN keeps only matching records, whereas LEFT JOIN keeps every left-table row. A common bug is filtering the right table in the WHERE clause instead of the ON clause, which silently converts a LEFT JOIN into an INNER JOIN. For read performance, I design non-clustered covering indexes with INCLUDE columns to eliminate expensive Key Lookups."',
    codeExample: `-- Left Join with safe filter + Covering Index
SELECT c.CustomerId, c.FullName, COUNT(o.OrderId) AS TotalOrders
FROM dbo.Customers c
LEFT JOIN dbo.Orders o
  ON o.CustomerId = c.CustomerId
 AND o.Status = 'Completed'
GROUP BY c.CustomerId, c.FullName;

CREATE NONCLUSTERED INDEX IX_Orders_Customer_Status
ON dbo.Orders (CustomerId, Status)
INCLUDE (TotalAmount, CreatedAt);`,
    tags: ['SQL Server', 'JOIN', 'Indexing', 'Performance'],
    updatedAt: '2026-11-28',
    createdAt: 1764200800000,
  },
  {
    id: 'blog-sql-2',
    title: 'SQL CTE & ROW_NUMBER() Pagination aur Deduplication',
    course: 'SQL',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Common Table Expression (CTE) complex query ko readable banata hai aur `ROW_NUMBER()` duplicates hatane ya latest record nikalne ke kaam aata hai.',
    theoryDefinition:
      'A Common Table Expression (CTE) is a temporary named result set scoped to the execution of a single SELECT, INSERT, UPDATE, or DELETE statement. Window functions like ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ...) assign sequential numbers within partitions without collapsing rows like GROUP BY does.',
    hinglishContent:
      'Jab har customer ka sirf latest transaction chahiye ho, tab `ROW_NUMBER() OVER (PARTITION BY CustomerId ORDER BY CreatedAt DESC)` sabse clean solution hai. CTE ek temporary named result set hai jo sirf usi query ke liye exist karta hai.',
    englishInterview:
      'In an interview, explain: "A CTE improves readability and allows referencing window function results inside a WHERE clause. When deduplicating or fetching the latest record per entity, I use ROW_NUMBER() partitioned by the entity key and ordered descending by timestamp, then filter where rn = 1."',
    codeExample: `WITH RankedClaims AS (
    SELECT
        ClaimId,
        DealerId,
        Status,
        SubmittedAt,
        ROW_NUMBER() OVER (
            PARTITION BY DealerId
            ORDER BY SubmittedAt DESC
        ) AS rn
    FROM dbo.WarrantyClaims
)
SELECT ClaimId, DealerId, Status, SubmittedAt
FROM RankedClaims
WHERE rn = 1;`,
    tags: ['CTE', 'Window Functions', 'ROW_NUMBER', 'T-SQL'],
    updatedAt: '2026-11-26',
    createdAt: 1764200700000,
  },
  {
    id: 'blog-dotnet-1',
    title: 'ASP.NET Core DI Lifetimes (Transient, Scoped, Singleton)',
    course: '.NET Core',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Dependency Injection lifetimes decide karte hain ki service ka object har call, har HTTP request, ya poori app lifetime me kitni baar banega.',
    theoryDefinition:
      'ASP.NET Core built-in IoC container manages three service lifetimes: Transient (new instance every time it is requested), Scoped (one shared instance per HTTP request scope), and Singleton (a single instance shared across the entire application lifetime). Injecting a shorter-lived Scoped service into a Singleton causes a captive dependency bug.',
    hinglishContent:
      'Simple rule yaad rakho: `Transient` = har injection par naya object (lightweight stateless helpers). `Scoped` = ek HTTP request me ek hi instance (DbContext, UnitOfWork, CurrentUser). `Singleton` = poori application lifetime me sirf ek instance (Caching, Config). Kabhi bhi `Singleton` ke andar `Scoped` service inject mat karo (Captive Dependency error aayega).',
    englishInterview:
      'In an interview, explain: "Transient creates an instance per resolution, Scoped creates one per HTTP request, and Singleton lives for the app lifetime. EF Core DbContext must be Scoped so it is thread-safe per request, and we must never inject a Scoped service into a Singleton—if needed, resolve it through IServiceScopeFactory."',
    codeExample: `var builder = WebApplication.CreateBuilder(args);

builder.Services.AddSingleton<IClock, SystemClock>();
builder.Services.AddScoped<IOrderRepository, SqlOrderRepository>();
builder.Services.AddTransient<IEmailFormatter, EmailFormatter>();

var app = builder.Build();
app.MapGet("/api/orders/{id:int}", async (int id, IOrderRepository repo) =>
{
    var order = await repo.GetByIdAsync(id);
    return order is null ? Results.NotFound() : Results.Ok(order);
});
app.Run();`,
    tags: ['.NET Core', 'Dependency Injection', 'Minimal API'],
    updatedAt: '2026-11-28',
    createdAt: 1764200600000,
  },
  {
    id: 'blog-dotnet-2',
    title: '.NET Core Global Exception Middleware & ProblemDetails',
    course: '.NET Core',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Har controller me try-catch likhne ki jagah `IExceptionHandler` se centralized RFC 7807 `ProblemDetails` error response return karein.',
    theoryDefinition:
      'Middleware forms a sequential request/response pipeline in ASP.NET Core. Implementing IExceptionHandler (.NET 8+) centralizes unhandled exception interception, logs structured diagnostics, and writes standardized RFC 7807 ProblemDetails JSON payloads without cluttering endpoint handlers with repetitive try-catch blocks.',
    hinglishContent:
      '.NET 8+ me `IExceptionHandler` use karke aap saari unhandled exceptions ko ek jagah catch kar sakte ho, structured logging kar sakte ho, aur client ko clean JSON `ProblemDetails` bhej sakte ho bina stack trace leak kiye.',
    englishInterview:
      'In an interview, explain: "Instead of scattering try-catch blocks across controllers, I use ASP.NET Core IExceptionHandler (or custom exception middleware) to log structured errors with correlation context and return standardized RFC 7807 ProblemDetails responses without exposing internal stack traces in production."',
    codeExample: `public sealed class GlobalExceptionHandler(ILogger<GlobalExceptionHandler> logger)
    : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(
        HttpContext context,
        Exception exception,
        CancellationToken ct)
    {
        logger.LogError(exception, "Unhandled error on {Path}", context.Request.Path);
        context.Response.StatusCode = StatusCodes.Status500InternalServerError;
        await context.Response.WriteAsJsonAsync(new ProblemDetails
        {
            Title = "Server Error",
            Status = 500,
            Detail = "Something went wrong while processing your request."
        }, ct);
        return true;
    }
}`,
    tags: ['Middleware', 'IExceptionHandler', '.NET 8', 'Error Handling'],
    updatedAt: '2026-11-25',
    createdAt: 1764200500000,
  },
  {
    id: 'blog-js-1',
    title: 'JavaScript Closures, Event Loop & Promises (Hinglish)',
    course: 'JavaScript',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Closure matlab inner function ko outer scope yaad rehta hai; Event Loop pehle Call Stack, phir Microtasks (Promises), aur end me Macrotasks (setTimeout) chalata hai.',
    theoryDefinition:
      'A closure is formed when an inner function retains lexical access to variables from its enclosing scope even after the outer function has returned. The JavaScript Event Loop coordinates the Call Stack, draining the Microtask Queue (Promise callbacks, queueMicrotask) completely after each synchronous task before picking up the next Macrotask (setTimeout, DOM events).',
    hinglishContent:
      'Interview ka sabse famous question: `setTimeout(..., 0)` aur `Promise.resolve().then(...)` me pehle kaun chalega? Jawab hai `Promise` — kyunki Promises **Microtask Queue** me jaate hain jiski priority `setTimeout` (Macrotask Queue) se zyada hoti hai. Closure debounce/throttle aur private state ke liye use hota hai.',
    englishInterview:
      'In an interview, explain: "A closure lets an inner function preserve its outer lexical environment, which powers data encapsulation, currying, and debouncing. In the Event Loop, synchronous code finishes on the Call Stack first, then all pending Microtasks like Promise .then callbacks execute before the next Macrotask such as setTimeout."',
    codeExample: `function createCounter(start = 0) {
  let count = start; // captured by closure
  return {
    increment: () => ++count,
    value: () => count,
  };
}

console.log('1: Sync');
setTimeout(() => console.log('4: Macrotask (setTimeout)'), 0);
Promise.resolve().then(() => console.log('3: Microtask (Promise)'));
console.log('2: Sync end');`,
    tags: ['JavaScript', 'Closures', 'Event Loop', 'Promises'],
    updatedAt: '2026-11-27',
    createdAt: 1764200400000,
  },
  {
    id: 'blog-js-2',
    title: 'JavaScript Modern Array Methods (map, filter, reduce)',
    course: 'JavaScript',
    level: 'Beginner',
    status: 'Published',
    summary:
      '`map`, `filter`, aur `reduce` original array ko mutate kiye bina naya result return karte hain — React aur Redux me inka daily use hota hai.',
    theoryDefinition:
      'Array.prototype.map, filter, and reduce are higher-order pure transformation methods that produce derived arrays or aggregated values without mutating the source array, enabling predictable state updates in functional and reactive UI code.',
    hinglishContent:
      'React aur Redux me kabhi bhi state array ko direct `.push()` ya `.sort()` se mutate mat karo. `filter()` item hatane ke liye, `map()` item update ya UI list render karne ke liye, aur `reduce()` totals/grouping nikalne ke liye best hain.',
    englishInterview:
      'In an interview, explain: "map, filter, and reduce return new values instead of mutating the original array, which is essential in React and Redux for reference-equality change detection. filter selects subsets, map transforms elements 1-to-1, and reduce aggregates arrays into sums, lookups, or grouped objects."',
    codeExample: `const tasks = [
  { id: 1, title: 'API Setup', pts: 3, done: true },
  { id: 2, title: 'SQL Index', pts: 5, done: false },
  { id: 3, title: 'UI Polish', pts: 2, done: true },
];

const completedPoints = tasks
  .filter((t) => t.done)
  .map((t) => t.pts)
  .reduce((sum, pts) => sum + pts, 0);

console.log(completedPoints); // 5`,
    tags: ['ES6+', 'Array Methods', 'Immutability'],
    updatedAt: '2026-11-24',
    createdAt: 1764200300000,
  },
  {
    id: 'blog-react-1',
    title: 'React JS Hooks (useState, useEffect, useMemo) Hinglish',
    course: 'React JS',
    level: 'Beginner',
    status: 'Published',
    summary:
      '`useState` component memory deta hai, `useEffect` side-effects/subscriptions sync karta hai, aur `useMemo` expensive calculations cache karta hai.',
    theoryDefinition:
      'React Hooks allow function components to hold local state (useState), synchronize with external systems such as timers, DOM APIs, or subscriptions with deterministic cleanup (useEffect), and memoize derived computations between renders based on dependency arrays (useMemo).',
    hinglishContent:
      '`useEffect` me hamesha clean-up function return karo jab aap `setInterval`, `addEventListener`, ya Firebase `onValue` listener lagate ho — warna memory leak aur duplicate events honge. Aur jab bhi filter/pagination derived data nikalna ho toh extra `useState` mat banao, directly compute ya `useMemo` use karo.',
    englishInterview:
      'In an interview, explain: "useState triggers re-renders on local state updates, useEffect synchronizes side effects with external systems and returns a cleanup function to prevent leaks, and useMemo caches expensive derived calculations unless its dependencies change—avoiding redundant state synchronization via extra effects."',
    codeExample: `function SearchableList({ items }: { items: string[] }) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => item.toLowerCase().includes(q));
  }, [items, query]);

  return (
    <input
      value={query}
      onChange={(e) => setQuery(e.target.value)}
      placeholder={\`Search \${filtered.length} items...\`}
    />
  );
}`,
    tags: ['React JS', 'Hooks', 'useMemo', 'TypeScript'],
    updatedAt: '2026-11-28',
    createdAt: 1764200200000,
  },
  {
    id: 'blog-react-2',
    title: 'React + Redux Toolkit (createSlice & createSelector) Flow',
    course: 'React JS',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Redux Toolkit boilerplate kam karta hai: Immer se clean immutable updates aur `createSelector` se fast memoized filtering/pagination milti hai.',
    theoryDefinition:
      'Redux Toolkit standardizes Redux architecture via configureStore, createSlice (which uses Immer internally so mutating drafts produce safe immutable updates), createAsyncThunk for async side effects, and memoized Reselect selectors via createSelector to prevent unnecessary component re-renders.',
    hinglishContent:
      'Flow bilkul simple hai: UI button click par `dispatch(action())` hota hai -> Slice reducer state update karta hai (Immer ki wajah se `state.items.push(...)` safe hota hai) -> `useAppSelector` sirf tab re-render karta hai jab selected value badle. Paginated lists ke liye `createSelector` use karna best rehta hai.',
    englishInterview:
      'In an interview, explain: "Redux Toolkit eliminates boilerplate with configureStore and createSlice, using Immer under the hood for safe immutable updates. I handle async workflows with createAsyncThunk and derive filtered or paginated views with createSelector so components only re-render when inputs actually change."',
    codeExample: `const selectFilteredBlogs = createSelector(
  [selectBlogs, selectCourseFilter, selectBlogSearch],
  (blogs, course, search) => {
    const q = search.trim().toLowerCase();
    return blogs.filter((b) => {
      const okCourse = course === 'All' || b.course === course;
      return okCourse && (!q || b.title.toLowerCase().includes(q));
    });
  },
);`,
    tags: ['Redux Toolkit', 'createSlice', 'createSelector', 'React'],
    updatedAt: '2026-11-28',
    createdAt: 1764200100000,
  },
  ...DEEP_CONCEPT_BLOGS,
  ...DSA_ARRAY_BLOGS,
  ...DSA_STRING_BLOGS,
  ...DSA_CORE_BLOGS,
];
