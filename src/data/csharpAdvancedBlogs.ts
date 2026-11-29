import type { BlogPost } from './blogsPortal';

export const CSHARP_ADVANCED_BLOGS: BlogPost[] = [
  {
    id: 'blog-cs-07',
    title: '10. OOP Basics: Class, Object, Constructors, Encapsulation & Properties',
    course: 'C#',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Class blueprint vs Object instance, Encapsulation via private set / init / required properties, access modifiers, aur C# 12 Primary Constructors.',
    theoryDefinition:
      'A class defines a reference-type blueprint bundling state (fields and properties) and behavior (methods and constructors), from which objects are instantiated on the managed heap. Encapsulation restricts direct external mutation of internal invariants via access modifiers (public, private, protected, internal) and C# property accessors: private set (mutation only inside domain methods), init (immutable after object-initializer construction), and C# 11 required members for compile-time mandatory initialization.',
    hinglishContent: `Object-Oriented Programming (OOP) me sabse pehla pillar hai **Encapsulation** — matlab data (state) ko protect karna aur sirf valid controlled methods ke through hi use badalna! Agar aapne 'public decimal Balance;' bana diya toh bahar ka koi bhi code 'acc.Balance = -50000;' set karke business rules tod dega.

Diagram ke dono panels ko step-by-step samjhein:

1. Class Blueprint vs Object & Access Modifiers:
Class sirf ek map/blueprint hai (koi heap memory nahi leta); jab aap 'new BankAccount()' likhte ho tab Heap par asli **Object instance** banta hai. Access modifiers visibility control karte hain: 'private' (sirf usi class ke andar), 'protected' (class + child subclasses), 'internal' (same project '.dll' assembly ke andar), aur 'public' (har jagah visible).

2. Modern C# Properties ('private set', 'init', 'required'):
- **'{ get; private set; }'**: Bahar se koi Balance padh sakta hai, lekin write sirf class ke andar ke methods (jaise 'Deposit(amount)') kar sakte hain jahan 'if (amount <= 0) throw' validation chalegi!
- **'{ get; init; }' (C# 9+)**: Object creation ke waqt '{ AccountNo = "AC-10" }' set karne deta hai, lekin construction khatam hone ke baad read-only (immutable) ban jata hai!
- **'required' Modifier (C# 11+)**: Compiler guarantee deta hai ki caller object banate waqt woh property zaroor pass kare, warna compile error aayega!

3. C# 12 Primary Constructors, Expression-Bodied Properties & Validation:
Modern ASP.NET Core Controllers aur Services me ab lambi private readonly fields aur constructors likhne ki jagah class header par hi 'public class OrderService(IOrderRepo repo)' likh kar boilerplate half kiya ja sakta hai!
- **Read-only computed property:** 'public bool IsEmpty => Balance == 0m;' har access par live calculation karta hai bina extra memory field banaye.
- **Property vs Public Field Rule:** Public field ke bajaye Property lagane ka ek bada architecture fayda hai: future me agar validation, logging, ya INotifyPropertyChanged add karna ho toh callers ka code recompile ya break kiye bina getter/setter ke andar logic jod sakte ho! Constructor chaining ke liye ': this(...)' aur base parent constructor call ke liye ': base(...)' use hota hai.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Encapsulation is the discipline of keeping domain state valid by hiding internal representations behind controlled properties and behavior methods rather than exposing public mutable fields.

In C#, properties provide clean syntax backed by getter and setter methods, preserving validation hooks and binary compatibility. For aggregate entities whose invariants must stay protected, I declare state like Balance with '{ get; private set; }' so external callers can read values while only domain methods such as Deposit or Debit can validate and update them. For configuration objects or DTOs that should never mutate after creation, I combine '{ get; init; }' with the C# 11 'required' modifier so the compiler enforces initialization during object construction without forcing verbose constructor overloads.

Access modifiers also define architectural boundaries: internal keeps helper utilities encapsulated inside a single assembly while exposing public service contracts cleanly. Finally, C# 12 primary constructors streamline dependency injection in controllers and services by capturing constructor dependencies directly in the class declaration."`,
    codeExample: `using System;

public sealed class BankAccount
{
    public required string AccountNumber { get; init; }
    public decimal Balance { get; private set; }

    public void Deposit(decimal amount)
    {
        if (amount <= 0m) throw new ArgumentOutOfRangeException(nameof(amount));
        Balance += amount;
    }

    public bool Withdraw(decimal amount)
    {
        if (amount <= 0m || amount > Balance) return false;
        Balance -= amount;
        return true;
    }
}

// Input: New account AC-901, Deposit 500, Withdraw 200, Withdraw 900
var acc = new BankAccount { AccountNumber = "AC-901" };
acc.Deposit(500m);
bool w1 = acc.Withdraw(200m);
bool w2 = acc.Withdraw(900m);

Console.WriteLine($"Acc={acc.AccountNumber} | W200={w1} | W900={w2} | Balance={acc.Balance}");
// Output: Acc=AC-901 | W200=True | W900=False | Balance=300`,
    diagramImage: 'images/cs-10-oop-encapsulation.svg',
    diagramCaption:
      'Encapsulation using required + init + private set properties, access modifiers, and C# 12 primary constructors.',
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
      'Runtime polymorphism (virtual/override) vs method hiding (new modifier) ka output difference, abstract class vs sealed class devirtualization boost.',
    theoryDefinition:
      'C# supports single class inheritance enabling code reuse and polymorphism. Marking base members virtual or abstract permits derived classes to provide runtime-dispatched implementations via override (resolved via virtual method table lookup on the actual runtime instance). Conversely, the new modifier hides a base member by resolving calls statically from the compile-time variable type. Sealed classes and methods prevent further derivation and enable JIT devirtualization optimizations.',
    hinglishContent: `C# interview me agar interviewer ek 6-line ka code dekar exact output pooche, toh 80% chances hote hain ki woh **'override' vs 'new' (Method Hiding)** par hoga!

Diagram ke left vs right blocks ka difference ratna nahi, bilkul samajh lena hai:

1. Runtime Polymorphism ('virtual' + 'override'):
Jab base class me method 'public virtual string Notify()' ho aur child class me 'public override string Notify()' likho, tab object chahe base variable 'Notification n = new EmailNotification();' me rakha ho — runtime par CLR dekhta hai ki Heap me asli object kis type ka hai ('EmailNotification') aur **derived child ka override method** chalata hai! Ise V-Table dynamic dispatch kehte hain.

2. Method Hiding Trap ('new' Keyword):
Agar child class me 'override' ki jagah **'new'** modifier lagaya ('public new string Notify()'), toh inheritance chain toot jaati hai — ab yeh method hiding ban gaya! Jab aap 'Notification n = new EmailNotification();' likh kar 'n.Notify()' call karoge toh variable ke compile-time type ('Notification') ki wajah se **Base class ka purana method** chalega, Email wala nahi! Production code me 'new' lagana almost hamesha avoid karte hain.

3. 'abstract class' vs 'sealed class' & Base Constructor Rule:
Jab multiple related classes me shared state/fields/constructor + kuch compulsory unimplemented contracts ('abstract void Send()') rakhne hon, tab 'abstract class' lagate hain (iska direct 'new' object nahi ban sakta). Child class me base fields initialize karne ke liye ': base(recipient)' likhte hain, aur override ke andar parent logic reuse karne ke liye 'base.Method()' call hota hai. Aur jis class ko aage inherit hone ki zaroorat na ho us par **'sealed'** lagao — domain security ke saath .NET JIT compiler usko devirtualize karke faster machine code banata hai! Note: C# me deep multi-level inheritance (5-6 levels) avoid karke **Composition ("has-a") + Interfaces** prefer karte hain.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"C# supports single class inheritance and achieves true runtime polymorphism through virtual and abstract members paired with override. When a base-typed reference holds a derived instance, calling an overridden method performs a virtual method table dispatch to invoke the runtime instance's implementation.

A classic interview distinction is override versus method hiding with the new modifier. While override participates in polymorphism and executes the derived method even through a base variable, the new modifier merely shadows the base signature and binds statically to the compile-time variable type — so invoking through a base reference executes the base method instead. Because method hiding introduces surprising behavior, I avoid new in domain hierarchies.

For architecture design, I choose an abstract class when subclasses share common state, base constructors invoked via ': base(...)', or default template logic, whereas I choose interfaces for pure capability contracts and multiple implementation. I also mark leaf domain classes and middleware sealed because it communicates design intent clearly, stops fragile overrides, and enables JIT devirtualization performance optimizations — while favoring clean composition over deep fragile multi-level inheritance chains in real enterprise backend codebases so unit testing, Dependency Injection, and service mocking stay clean and maintainable across independent modules, while keeping public contracts stable over time."`,
    codeExample: `using System;

public class Notifier
{
    public virtual string Channel() => "Generic-OverrideBase";
    public string ShadowedTag() => "Base-NewTag";
}

public sealed class EmailNotifier : Notifier
{
    public override string Channel() => "Email-DerivedOverride";
    public new string ShadowedTag() => "Email-DerivedNew";
}

// Input: Base variable holding Derived instance
Notifier n = new EmailNotifier();
EmailNotifier concrete = new EmailNotifier();

Console.WriteLine($"Base ref override: {n.Channel()}");
// Output: Base ref override: Email-DerivedOverride

Console.WriteLine($"Base ref new-hide: {n.ShadowedTag()} | Concrete: {concrete.ShadowedTag()}");
// Output: Base ref new-hide: Base-NewTag | Concrete: Email-DerivedNew`,
    diagramImage: 'images/cs-11-polymorphism.svg',
    diagramCaption:
      'Runtime V-Table dispatch via virtual/override vs compile-time shadowing via new, plus abstract & sealed design rules.',
    tags: ['Inheritance', 'Polymorphism', 'Abstract Class', 'virtual override', 'Method Hiding'],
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
      'Loose coupling with Interfaces, Generic <T> type constraints (zero boxing), aur C# Records me built-in value equality + non-destructive with expressions.',
    theoryDefinition:
      'Interfaces define pure capability contracts enabling multiple implementation, Dependency Injection, and unit-test mocking without inheritance coupling. Generics (<T>) parameterize classes and methods with compile-time type safety and constraints (where T : class, IEntity, new()) while avoiding boxing allocations on value types. C# records (C# 9+) offer concise immutable models featuring structural value-based equality, Deconstruct support, and non-destructive `with` cloning.',
    hinglishContent: `Modern Clean Architecture .NET projects inhi teen building blocks par khade hote hain: **Interfaces**, **Generics '<T>'**, aur **Records**!

Diagram ke teeno cards ko clearly samjhein:

1. Interfaces & Multiple Implementation:
Ek class sirf 1 parent class inherit kar sakti hai, par interfaces chahe jitne implement kar sakti hai ('SqlOrderRepo : IOrderRepo, IDisposable'). Jab service 'IOrderRepo' par depend karti hai (concrete 'SqlOrderRepo' par nahi), toh Dependency Injection se implementation swap karna aur xUnit + Moq me unit testing karna effortless ho jata hai! Agar 2 interfaces me same method name clash ho toh Explicit Interface Implementation ('void IFirst.Save()') lagate hain.

2. Generics '<T>' & Type Constraints:
Socho har API response ke liye alag wrapper 'UserResult', 'OrderResult' banana pade — yeh code duplication hai! Generic **'ApiResult<T>'** ek hi blueprint me har type ke liye 100% type-safety deta hai (bina 'object' boxing ke!). Constraints jaise 'where T : class, new()' ya 'where T : struct' compiler ko batate hain ki '<T>' par kaunse operations allowed hain.

3. 'record' vs 'class' vs 'record struct' (Sabse Important C# 9+ Feature):
- Classic 'class' reference equality check karta hai: 'new UserClass("A") == new UserClass("A")' **false** deta hai kyunki memory addresses alag hain!
- **'record'** automatic **value-based equality** banata hai: 'new UserRecord("A") == new UserRecord("A")' **true** return karta hai agar saari property values match karein!
- Plus ''with'' expression ('var copy = user with { Role = "Admin" };') bina purane object ko mutate kiye naya immutable copy de deta hai!
- C# 10 me **'readonly record struct'** bhi aaya hai jo tiny 2-3 field value objects (Point, MoneyRange) ke liye heap allocation bhi bacha leta hai! Also C# 8+ interfaces default method implementations support karte hain taaki existing callers tode bina naya helper method add ho sake. Rule: API DTOs, Commands, Value Objects = 'record'; EF Core mutable DB entities = 'class'.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Interfaces, generics, and records form the foundation of maintainable, testable C# architectures.

I program against interfaces so high-level business services stay decoupled from infrastructure implementations like SQL repositories or payment gateways, enabling clean Dependency Injection and straightforward unit testing with mocks. Unlike classes, a type can implement multiple interfaces and resolve method collisions via explicit interface implementation.

Generics allow reusable wrappers such as Repository<T> or ApiResult<T> with full compile-time type safety and zero value-type boxing, since the JIT generates specialized native code for value-type instantiations. Adding generic constraints like where T : class, IEntity lets generic utilities safely invoke required contracts.

Finally, C# 9+ records solve boilerplate for immutable DTOs, CQRS commands, and value objects. Unlike classes — which use reference equality by default — records synthesize structural value-based equality, readable ToString formatting, pattern deconstruction, and non-destructive mutation via the 'with' expression. For compact small value objects, 'readonly record struct' avoids heap allocations altogether, while Entity Framework database entities with mutable identity tracking remain standard classes rather than records. Furthermore, default interface methods allow extending published contracts safely without breaking existing implementing services, ensuring clean backward compatibility as microservice boundaries evolve."`,
    codeExample: `using System;

public interface IAuditable { string CreatedBy { get; } }

public sealed record ApiResult<T>(bool Success, T? Data, string? CreatedBy = "System")
    : IAuditable;

public sealed class UserClass(string Name) { public string Name { get; } = Name; }

// Input 1: Record Value Equality vs Class Reference Equality
var r1 = new ApiResult<string>(true, "Saved");
var r2 = new ApiResult<string>(true, "Saved");
var r3 = r1 with { Data = "Updated" };

var c1 = new UserClass("Rohit");
var c2 = new UserClass("Rohit");

Console.WriteLine($"Record == Record: {r1 == r2} | Record with: {r3.Data}");
// Output: Record == Record: True | Record with: Updated
Console.WriteLine($"Class == Class: {c1 == c2}");
// Output: Class == Class: False`,
    diagramImage: 'images/cs-12-interfaces-records.svg',
    diagramCaption:
      'Multiple interface contracts, zero-boxing Generics <T> constraints, and Record value equality vs Class reference equality.',
    tags: ['Interface', 'Generics', 'Records', 'DI', 'Value Equality'],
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
      'Value types (struct) vs Reference types (class), Boxing allocation cost, CLR Generational Garbage Collector (Gen 0/1/2/LOH), aur IDisposable + using deterministic cleanup.',
    theoryDefinition:
      'Value types (primitives, structs, enums) store payloads inline and copy by value, while reference types (classes, arrays, strings) allocate on the managed heap and copy object pointers. Boxing wraps a value type inside a heap object wrapper when cast to object or an unspecialized interface, adding Gen 0 GC pressure. The CLR generational Garbage Collector automatically reclaims unreachable managed memory across Generations 0, 1, 2, and the Large Object Heap (>=85KB), whereas unmanaged OS resources require IDisposable and `using` declarations for deterministic cleanup.',
    hinglishContent: `Senior .NET interviews me memory aur performance par depth check karne ke liye yeh 4 concepts ek saath pooche jaate hain: Value vs Reference, Boxing, GC Generations, aur Dispose vs Finalize!

Diagram ke teeno blocks ko step-by-step samjhein:

1. Value Types vs Reference Types & Boxing Cost:
'int', 'bool', 'decimal', aur 'struct' **Value Types** hain — yeh inline store hote hain aur assign karne par data copy hota hai ('b = a' me dono independent). 'class', 'string', aur arrays **Reference Types** hain jo Managed Heap par bante hain aur variable unka pointer copy karta hai. Jab aap ek 'int' (4 bytes) ko 'object box = 42;' ya non-generic 'ArrayList' me dalte ho, tab CLR ko Heap par ek naya wrapper object allocate karna padta hai — isse **Boxing** kehte hain! Wapas nikalne ko **Unboxing** kehte hain. Generics ('List<int>') lagane se Boxing 0 ho jati hai!

2. .NET Generational Garbage Collector (Gen 0 / 1 / 2 / LOH):
GC sirf **Managed Heap memory** ko clean karta hai:
- **Gen 0:** Naye short-lived objects (jaise HTTP request ke DTOs) — sabse fast aur frequent collect hota hai.
- **Gen 1:** Gen 0 survive karne walon ke liye buffer generation.
- **Gen 2 + LOH (>= 85,000 bytes arrays):** Long-lived singletons aur caches — iska Full GC mehanga hota hai, isliye LOH fragmentation se bachna chahiye!

3. Unmanaged Resources & 'IDisposable' vs Finalizer (~Destructor):
GC ko SQL connections, File handles, ya Network sockets band karna nahi aata! Unhe turant close karne ke liye class 'IDisposable' (ya async ke liye 'IAsyncDisposable' + 'await using') implement karti hai aur caller **'using var conn = new SqlConnection(...)'** lagata hai. Compiler ise 'try { ... } finally { conn?.Dispose(); }' me convert karta hai taaki exception aane par bhi connection leak na ho! Jabki Finalizer ('~ClassName()') non-deterministic hota hai aur GC Finalizer Queue par extra cycle leta hai — sirf raw unmanaged P/Invoke handles wrap karte waqt safety net ('GC.SuppressFinalize(this)' ke saath Dispose pattern) lagate hain.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"In .NET, value types such as primitives, enums, and structs store their data inline and use copy-by-value semantics, whereas reference types such as classes, arrays, and strings live on the managed heap and copy pointers. When a value type is assigned to System.Object or a non-generic interface, the CLR performs boxing — wrapping it inside a new heap object — which adds allocation and GC overhead that generics eliminate.

The CLR Garbage Collector automatically reclaims unreachable managed heap objects using three generations (Gen 0 for short-lived allocations, Gen 1 as a promotion buffer, and Gen 2 for long-lived objects) plus the Large Object Heap for objects 85KB and larger. Reducing Gen 0 churn through pooling (ArrayPool<T>) and Span<T> improves p99 latency under load.

Crucially, GC manages only managed memory — not unmanaged OS handles like SQL connections, file streams, or sockets. Those types implement IDisposable (or IAsyncDisposable), and wrapping them in a 'using' statement lowers to try/finally so Dispose runs deterministically even if an exception occurs, preventing connection-pool exhaustion."`,
    codeExample: `using System;
using System.IO;

public readonly record struct GridPoint(int X, int Y); // Value type

// Input: Two copied structs p1=(10, 20), p2 modified to X=99
var p1 = new GridPoint(10, 20);
var p2 = p1 with { X = 99 };
Console.WriteLine($"Value Copy: p1=({p1.X},{p1.Y}) | p2=({p2.X},{p2.Y})");
// Output: Value Copy: p1=(10,20) | p2=(99,20)

// Input: IDisposable deterministic resource tracking
using (var tracker = new DisposableResource("SqlStream-1"))
{
    Console.WriteLine($"Using {tracker.Name}");
}
Console.WriteLine("After using block finished.");
// Output:
// Using SqlStream-1
// Disposed SqlStream-1 cleanly!
// After using block finished.

public sealed class DisposableResource(string name) : IDisposable
{
    public string Name { get; } = name;
    public void Dispose() => Console.WriteLine($"Disposed {Name} cleanly!");
}`,
    diagramImage: 'images/cs-13-memory-gc-dispose.svg',
    diagramCaption:
      'Value vs Reference types, Boxing heap penalty, Gen 0/1/2 + LOH Garbage Collector, and IDisposable using cleanup.',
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
      'Production debugging ke liye throw; vs throw ex; stack-trace rule, when exception filters, specific catch ordering, aur ASP.NET Core IExceptionHandler.',
    theoryDefinition:
      'C# structured exception handling combines try blocks, ordered catch handlers (most specific derived exception before base Exception), C# 6+ `when` exception filters evaluated prior to stack unwinding, and deterministic `finally` cleanup blocks. Rethrowing a caught exception with bare `throw;` preserves the original CLR call-stack frame trace, whereas `throw ex;` overwrites the stack trace starting from the rethrow statement.',
    hinglishContent: `Production bug debug karte waqt agar log me asli line number hi gayab mile, toh iska culprit 99% cases me ek galat ''throw ex;'' line hoti hai!

Diagram ke teeno sections ko step-by-step samjhein:

1. Sabse Zaroori Rule — 'throw;' vs 'throw ex;':
Jab aap catch block ke andar error log karke aage bhejna chahte ho:
- **Sahi ('throw;'):** Bare 'throw;' likhne par CLR original stack trace (exact repo file aur method line jahan error aaya tha) poora preserve rakhta hai!
- **Galat ('throw ex;'):** 'throw ex;' likhte hi CLR stack trace ko reset kar deta hai aur aisa dikhata hai ki error catch block ki line par paida hua tha — jisse root cause dhoondhna impossible ho jata hai!

2. 'when' Exception Filters & Catch Order:
Catch blocks hamesha **most-specific se base Exception** order me likho ('ArgumentNullException' -> 'SqlException' -> 'Exception'). Aur C# me **'when (condition)'** filter lagane ka bada fayda hai: filter stack unwind kiye bina pehle check karta hai ki catch chalna chahiye ya nahi! Agar condition false hui toh stack bilkul intact rehta hai (jaise 'catch (SqlException ex) when (ex.Number == 1205)' sirf SQL Deadlock par retry karega).

3. Anti-Patterns, 'finally' Guarantee & Global Handling:
- Empty 'catch { }' kabhi mat likho (bugs silently chhup jaate hain).
- Normal validation control flow ke liye exceptions throw mat karo ('TryParse' ya 'Result<T>' use karo kyunki exception throwing + stack capture expensive hota hai).
- **'finally' block guarantee:** Chahe try block me return chal jaye ya catch me error aa jaye, 'finally' ALWAYS run hota hai (lock release / cleanup ke liye best, except extreme 'Environment.FailFast').
- Custom domain exceptions jaise 'InsufficientBalanceException' create karte waqt clear context message aur 'innerException' pass karna na bhoolein! Web APIs me har controller me try-catch bharne ki jagah centralized 'IExceptionHandler' middleware lagao taaki client ko uniform ProblemDetails JSON mile bina internal stack traces leak kiye.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"In C#, structured exception handling exists for truly exceptional runtime failures — not routine validation flow, where Result patterns or Try* APIs avoid stack-unwinding overhead.

The most critical detail in catch blocks is 'throw;' versus 'throw ex;'. Using bare 'throw;' preserves the complete original call stack trace in the exception object so telemetry and logs pinpoint the exact failing line. Using 'throw ex;' overwrites the stack trace to originate at the catch statement itself, masking the root cause in production diagnostics.

I order catch clauses from most-specific exception types down to base Exception, ensure deterministic resource cleanup runs inside finally or using blocks even when exceptions occur, avoid empty catch blocks that swallow errors silently, and leverage C# exception filters ('when') when conditional recovery is needed — such as retrying transient SQL error codes — because filters evaluate before the stack unwinds. In ASP.NET Core APIs, rather than duplicating try-catch blocks across every controller action, I centralize handling in 'IExceptionHandler' middleware to log correlation context and emit consistent RFC 7807 ProblemDetails responses without exposing internal sensitive stack traces or raw SQL errors to API consumers."`,
    codeExample: `using System;

public sealed class InsufficientBalanceException(string message) : Exception(message);

static void DebitAccount(decimal amount)
{
    if (amount <= 0) throw new ArgumentException("Amount must be positive", nameof(amount));
    if (amount > 5000m) throw new InsufficientBalanceException("Daily limit exceeded");
}

// Input 1: amount = 8000 (triggers InsufficientBalanceException caught by filter)
try
{
    try
    {
        DebitAccount(8000m);
    }
    catch (InsufficientBalanceException ex) when (ex.Message.Contains("limit"))
    {
        Console.WriteLine("Inner Catch Log: " + ex.Message);
        throw; // Preserves original DebitAccount line in StackTrace!
    }
}
catch (Exception topEx)
{
    Console.WriteLine($"Top Catch Preserved Method: {topEx.TargetSite?.Name}");
}
finally
{
    Console.WriteLine("Finally always runs!");
}
// Output:
// Inner Catch Log: Daily limit exceeded
// Top Catch Preserved Method: DebitAccount
// Finally always runs!`,
    diagramImage: 'images/cs-14-exceptions.svg',
    diagramCaption:
      'Preserving CLR stack traces with bare throw; and when filters vs stack-resetting throw ex; anti-pattern.',
    tags: ['Exceptions', 'throw vs throw ex', 'when Filter', 'Custom Exception', 'finally'],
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
      'Type-safe function pointers (Delegates), built-in Action (void), Func (returns value), Predicate (bool), aur raw Delegate vs encapsulated event safety.',
    theoryDefinition:
      'A delegate is a type-safe, object-oriented function pointer capable of referencing static or instance methods and chaining multicast subscribers. .NET supplies built-in generic delegates: Action<...> (returns void), Func<..., TResult> (last type parameter specifies return value), and Predicate<T> (returns bool), typically populated via concise lambda expressions. Adding the `event` modifier wraps a multicast delegate so external subscribers can only attach (+=) or detach (-=) handlers without clearing or directly invoking the publisher.',
    hinglishContent: `C# me callback pass karna, LINQ ke '.Where(x => x > 10)' likhna, ya Observer pattern events banana — yeh sab **Delegates** ke upar hi chalta hai!

Diagram ke 3 cards + bottom event box ko step-by-step samjhein:

1. Custom Delegate Ki Jagah 3 Built-In Generic Delegates:
Pehle har signature ke liye 'public delegate int MathOp(int a, int b);' likhna padta tha. Ab .NET built-in generics deta hai:
- **'Action<T1, T2>'**: Jab method kuch return na kare (**void**). Isme 0 se 16 input parameters ho sakte hain (jaise 'Action<string> log = m => ...').
- **'Func<T1, ..., TResult>'**: Jab method koi value return kare! Golden rule yaad rakho: **aakhri (last) type parameter hamesha Return Type hota hai!** Jaise 'Func<decimal, decimal, decimal>' matlab 2 decimal inputs aur 1 decimal return! LINQ 'Where' aur 'Select' isi par chalte hain.
- **'Predicate<T>'**: Special delegate jo hamesha **bool** return karta hai ('Array.FindAll' aur 'List.RemoveAll' me lagta hai).

2. Multicast Delegate vs 'event' Keyword (Interview Trap!):
Ek delegate variable me aap '+=' se multiple methods jod sakte ho (Multicast). Note: Agar kisi multicast 'Func' ke 3 subscribers hain toh return value sirf **last subscriber** ki milti hai, jabki 'Action' me sab sequentially execute hote hain (ek error aaye toh aage wale ruk jaate hain jab tak 'GetInvocationList()' par iterate na karein!). Intervewer poochta hai: "Jab delegate khud '+=' support karta hai toh 'event' keyword ki kya zaroorat hai?"
Jawab: Agar 'public Action<int>? OnPlaced;' raw delegate exposed ho, toh bahar wala koi bhi code galti se **'processor.OnPlaced = null;'** likh kar baaki saare subscribers ko delete kar sakta hai ya khud 'Invoke()' call kar kar fake event trigger kar sakta hai! **'event'** keyword strict encapsulation wrapper laga deta hai taaki bahar wale sirf '+=' (subscribe) aur '-=' (unsubscribe) kar sakein — aur publisher memory leak se bachne ke liye long-lived listeners ko '-=' karna na bhoolein!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"In C#, a delegate is a strongly-typed, multicast-capable reference to one or more methods. Rather than declaring custom delegate types repeatedly, I rely on .NET's built-in generic delegates: Action for void callbacks (up to 16 parameters), Func where the final generic type argument defines the return type (powering LINQ operators like Select and Where), and Predicate<T> for boolean checks in List<T> or Array helpers. Lambda expressions compile cleanly into delegates or Expression Trees depending on context.

A frequent interview question asks why the 'event' keyword exists when multicast delegates already allow += and -=. Exposing a raw public delegate breaks encapsulation because external code can assign '= null', wiping out all other subscribers, or directly invoke the delegate from outside the owning class. Adding 'event' restricts external callers strictly to += subscription and -= unsubscription while keeping invocation private to the publisher. Note also that if an invocation subscriber throws or returns a value, iterating 'GetInvocationList()' isolates failures cleanly across listeners, and unsubscribing (-=) from long-lived publishers prevents subscriber memory leaks — or using WeakEvent patterns where automatic garbage collection cleanup matters during complex desktop or server lifetimes."`,
    codeExample: `using System;

// 1. Input: Built-in Func, Action, Predicate
Func<decimal, decimal, decimal> applyDiscount = (price, pct) => price * (1m - pct / 100m);
Predicate<decimal> isHighValue = total => total >= 500m;
Action<string> logger = msg => Console.WriteLine($"[EVENT] {msg}");

decimal finalAmt = applyDiscount(1000m, 15m);
Console.WriteLine($"Discounted={finalAmt} | HighValue={isHighValue(finalAmt)}");
// Output: Discounted=850.00 | HighValue=True

// 2. Encapsulated Event Publisher (only += / -= externally)
var processor = new OrderProcessor();
processor.OrderPlaced += (_, orderId) => logger($"Email sent for Order #{orderId}");
processor.OrderPlaced += (_, orderId) => logger($"Audit logged for Order #{orderId}");
processor.Place(105);
// Output:
// [EVENT] Email sent for Order #105
// [EVENT] Audit logged for Order #105

public sealed class OrderProcessor
{
    public event EventHandler<int>? OrderPlaced;
    public void Place(int orderId) => OrderPlaced?.Invoke(this, orderId);
}`,
    diagramImage: 'images/cs-15-delegates-events.svg',
    diagramCaption:
      'Built-in Action<>, Func<>, and Predicate<> delegates compared with encapsulated multicast event publishers.',
    tags: ['Delegates', 'Func', 'Action', 'Predicate', 'Events', 'Lambda'],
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
      'IEnumerable (in-memory Func) vs IQueryable (SQL Expression Tree), Deferred Execution traps (multiple enumeration), FirstOrDefault vs SingleOrDefault, aur Any vs Count.',
    theoryDefinition:
      'Language Integrated Query (LINQ) exposes two distinct query interfaces: IEnumerable<T> executes compiled Func delegates in-memory over loaded objects, whereas IQueryable<T> builds an Expression Tree translated by providers like EF Core into SQL executed on the database server. LINQ uses Deferred Execution — chaining Where, OrderBy, and Select builds a query definition without running until materialized via ToList, foreach, Count, Any, or FirstOrDefault.',
    hinglishContent: `Agar aap .NET backend interview de rahe ho toh **'IEnumerable vs IQueryable'** aur **Deferred Execution** almost 100% guarantee ke saath pooche jaate hain!

Diagram ke dono panels ko database latency ke hisaab se samjhein:

1. 'IEnumerable<T>' vs 'IQueryable<T>' (Sabse Bada Performance Farq):
- **'IEnumerable<T>'** delegates ('Func<T, bool>') leta hai aur **C# application memory (RAM)** me filter karta hai. Agar aapne '_db.Orders.ToList()' ya 'IEnumerable<Order> list = _db.Orders;' karke '.Where(o => o.Total > 100)' lagaya, toh SQL Server par 'SELECT * FROM Orders' chalega aur poori 5 lakh rows network se aakar RAM me filter hongi!
- **'IQueryable<T>'** **'Expression<Func<T, bool>>'** expression tree banata hai! EF Core us pure tree ko SQL me convert karke **seedha SQL Server** par 'SELECT TOP(5) ... WHERE Total > 100' chalata hai aur sirf 5 filtered rows wapas lata hai!

2. Deferred Execution & Multiple Enumeration Trap:
Jab tak aap '.Where()', '.OrderBy()', '.Select()' chain karte rehte ho, tab tak **1 bhi SQL query execute nahi hoti**! Execution tab trigger hota hai jab aap **Materializer** call karte ho ('ToListAsync()', 'FirstOrDefaultAsync()', 'CountAsync()', ya 'foreach'). **Trap:** Agar ek 'IQueryable' ya 'yield' IEnumerable ko do baar loop/Count aur phir ToList karoge toh DB par 2 baar query chalegi! Ek baar 'ToList()' karke reuse karo.

3. 'FirstOrDefault' vs 'SingleOrDefault', 'Any()' vs 'Count()' & 'SelectMany':
- Duplicate matches aane par **'FirstOrDefault()'** pehla item de deta hai, jabki **'SingleOrDefault()'** check karta hai ki max 1 row ho (2 milte hi crash/exception throw karta hai — unique PK lookup me useful par DB me 2 rows check karne ka extra scan cost hota hai!).
- Existence check ke liye '.Count() > 0' ke bajaye **'.Any()'** lagao kyunki 'Any()' SQL me pehli matching row milte hi ('IF EXISTS') ruk jata hai!
- Nested collections (jaise Order ke andar OrderItems) ko ek flat list me todne ke liye **'SelectMany()'** aur grouping reports ke liye **'GroupBy()'** use karein, plus EF Core read-only queries me **'.AsNoTracking()'** lagakar RAM & CPU speed boost karein!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"IEnumerable<T> and IQueryable<T> differ fundamentally in where query logic executes. IEnumerable<T> accepts compiled Func delegates and filters objects in application memory. Calling ToList() early or assigning a DbSet to IEnumerable forces EF Core to pull entire tables across the network before filtering in C#. By contrast, IQueryable<T> accepts Expression trees, allowing EF Core to translate chained Where, OrderBy, Take, and Select projections into a single targeted SQL query executed on the database server.

LINQ operators use Deferred Execution: composing query operators builds a pipeline without hitting the database until materialized by foreach, ToListAsync, AnyAsync, or FirstOrDefaultAsync. Two pitfalls I guard against are multiple enumeration — materializing once into a list if a query is inspected multiple times — and choosing .Any() over .Count() > 0 so SQL Server executes an IF EXISTS check and short-circuits immediately on the first matched row. Finally, I use SelectMany to flatten child collections, GroupBy for SQL aggregations, add AsNoTracking() on read-only queries, and reserve SingleOrDefaultAsync strictly for invariants where duplicate rows must fail loudly during domain validation checks."`,
    codeExample: `using System;
using System.Collections.Generic;
using System.Linq;

public record OrderRecord(int Id, string Status, decimal Total);

// Input List simulating queried rows:
var orders = new List<OrderRecord>
{
    new(1, "Paid", 450m),
    new(2, "Pending", 900m),
    new(3, "Paid", 1200m),
    new(4, "Paid", 250m),
};

// 1. Deferred Query Definition (not executed yet!)
var paidQuery = orders
    .AsQueryable()
    .Where(o => o.Status == "Paid" && o.Total >= 400m)
    .OrderByDescending(o => o.Total)
    .Select(o => $"#{o.Id}:{o.Total}");

// Materialized cleanly once:
var results = paidQuery.ToList();
Console.WriteLine($"Top Paid: {string.Join(" | ", results)} | Any={results.Any()}");
// Output: Top Paid: #3:1200 | #1:450 | Any=True`,
    diagramImage: 'images/cs-16-linq-queryable.svg',
    diagramCaption:
      'IEnumerable in-memory table load trap vs IQueryable SQL Expression Tree pushdown, Deferred Execution, and First vs Single.',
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
      'Non-blocking I/O scalability (async/await), Task.WhenAll parallel execution, zero-alloc ValueTask cache hits, aur .Result/async void deadlock dangers.',
    theoryDefinition:
      'The C# async/await keywords compile methods into lightweight state machines over Task and Task<T>, releasing ThreadPool threads during I/O waits so servers handle high concurrency with minimal threads. Task.WhenAll runs independent async operations concurrently in max-latency time. ValueTask<T> prevents Task heap allocation when hot paths frequently complete synchronously from memory caches. Blocking on async code via .Result or .Wait() risks thread-pool starvation and deadlocks, while `async void` swallows exceptions from caller try/catch blocks.',
    hinglishContent: `ASP.NET Core backend scale karne ke liye **'async/await'** sirf syntax nahi, poora scalability engine hai! Lekin ek chhoti si '.Result' call high traffic par poore server ko hang (ThreadPool Starvation) kar sakti hai.

Diagram ke teeno blocks ko carefully samjhein:

1. Async/Await ThreadPool Ko Kaise Free Karta Hai?
Jab ek synchronous DB call 200ms leti hai, toh ThreadPool ka thread 200ms tak idle baitha wait karta rehta hai. Jab aap 'await repo.GetOrderAsync(id, ct)' likhte ho, toh network I/O OS level par chalta hai aur wo Thread turant **free hokar kisi dusre user ki HTTP request serve** karne chala jata hai! Data wapas aate hi continuation resume ho jati hai. Hamesha **'CancellationToken ct'** DB/HTTP calls tak pass karo taaki agar user browser tab band kar de toh DB wasted kaam turant cancel kar de!

2. Parallel Execution ('Task.WhenAll') vs Waterfall:
Agar aapko User Profile aur Recent Orders dono chahiye jo independent hain, toh line-by-line 'await' karne par dono times jud jaate hain ('200ms + 200ms = 400ms'). Dono tasks start karke 'await Task.WhenAll(profileTask, ordersTask)' lagane par total time max '200ms' lagta hai!

3. Two Fatal Mistakes ('.Result' & 'async void'), 'ConfigureAwait' & 'ValueTask<T>':
- **'.Result' / '.Wait()' Mat Lagao:** Isse SynchronizationContext deadlock (UI apps / legacy ASP.NET me freeze) aur ThreadPool starvation hota hai — hamesha **"Async all the way"** follow karein!
- **'async void' Avoid Karein:** Top-level UI button handlers ko chhodkar hamesha 'async Task' return karo, warna 'async void' me thrown exception caller 'try/catch' ko bypass karke process crash kar deti hai.
- **'ValueTask<T>' & 'ConfigureAwait(false)':** Jab koi method 95% baar memory cache se synchronously result de de, tab 'Task<T>' allocate karne ke bajaye 'ValueTask<T>' return karne se heap allocation **zero** ho jati hai (bas dhyan rahe ValueTask ko kabhi 2 baar await ya '.Result' mat karna!). Reusable NuGet libraries me 'ConfigureAwait(false)' context switch overhead bachata hai.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"In ASP.NET Core services, async/await enables scalable non-blocking I/O concurrency rather than creating new background threads. While waiting on a database or HTTP call, awaiting releases the ThreadPool thread back to serve other incoming requests; once I/O completes, the compiler-generated state machine resumes execution. Passing CancellationToken cleanly from controllers down to EF Core and HttpClient ensures abandoned requests free database locks and CPU immediately.

Two classic bugs I strictly prevent are blocking with .Result/.Wait() — which risks deadlocks and ThreadPool starvation under load — and declaring 'async void' methods outside UI event handlers, since exceptions thrown from 'async void' cannot be caught by callers and crash the process. Instead, we apply async all the way up.

For independent I/O operations like loading user profile and order history simultaneously, I start tasks concurrently and await Task.WhenAll rather than awaiting sequentially. Finally, on high-throughput cache abstractions that frequently return synchronously from memory, I return ValueTask<T> to eliminate unnecessary Task heap allocations while ensuring each ValueTask is awaited at most once (calling .AsTask() if shared across callers), and apply ConfigureAwait(false) inside shared NuGet class libraries cleanly to prevent ThreadPool synchronization deadlocks."`,
    codeExample: `using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;

// Input: userId = 101 (cache miss triggers Task.WhenAll; second call hits ValueTask cache)
var service = new DashboardLoader();
var first = await service.LoadAsync(101, CancellationToken.None);
var cached = await service.TryGetCachedAsync(101);

Console.WriteLine($"First Load: {first} | Cached Sync: {cached}");
// Output: First Load: User:Rohit + Orders:3 | Cached Sync: User:Rohit + Orders:3

public sealed class DashboardLoader
{
    private readonly Dictionary<int, string> _cache = new();

    public async Task<string> LoadAsync(int userId, CancellationToken ct)
    {
        var userTask = FetchUserAsync(userId, ct);
        var countTask = FetchOrderCountAsync(userId, ct);
        await Task.WhenAll(userTask, countTask);

        string summary = $"User:{await userTask} + Orders:{await countTask}";
        _cache[userId] = summary;
        return summary;
    }

    public ValueTask<string?> TryGetCachedAsync(int userId) =>
        _cache.TryGetValue(userId, out var val) ? ValueTask.FromResult<string?>(val) : ValueTask.FromResult<string?>(null);

    private static async Task<string> FetchUserAsync(int id, CancellationToken ct) { await Task.Delay(10, ct); return "Rohit"; }
    private static async Task<int> FetchOrderCountAsync(int id, CancellationToken ct) { await Task.Delay(10, ct); return 3; }
}`,
    diagramImage: 'images/cs-17-async-await.svg',
    diagramCaption:
      'Non-blocking I/O state machine, Task.WhenAll parallel execution, zero-alloc ValueTask<T>, and .Result/async-void traps.',
    tags: ['Async/Await', 'Task.WhenAll', 'ValueTask', 'CancellationToken', 'Scalability'],
    updatedAt: '2026-11-28',
    createdAt: 1764200950000,
  },
  {
    id: 'blog-cs-15-concurrency',
    title: '18. C# Thread Safety: lock, SemaphoreSlim & ConcurrentDictionary Deep Dive',
    course: 'C#',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Multi-threaded aur async .NET apps me race conditions rokne ke liye lock, SemaphoreSlim, aur ConcurrentDictionary kaise kaam karte hain — complete architecture aur I/O examples ke saath.',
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
    codeExample: `using System;
using System.Collections.Concurrent;
using System.Threading;
using System.Threading.Tasks;

// Input: Concurrent wallet debit 300, throttled gateway call TX-9, cached profile u1
var svc = new WalletAndCacheService();
bool debited = svc.TryDebit(300m);
string txRes = await svc.CallGatewaySafelyAsync("TX-9", CancellationToken.None);
string profile = await svc.GetOrLoadProfileAsync("u1");

Console.WriteLine($"Debited={debited} | Gateway={txRes} | Cache={profile}");
// Output: Debited=True | Gateway=Processed-TX-9 | Cache=Profile:u1

public sealed class WalletAndCacheService
{
    private readonly object _balanceLock = new();
    private decimal _balance = 1000m;
    private readonly SemaphoreSlim _gatewayThrottle = new(2, 2);
    private readonly ConcurrentDictionary<string, Lazy<Task<string>>> _cache = new();

    public bool TryDebit(decimal amount)
    {
        lock (_balanceLock)
        {
            if (_balance < amount) return false;
            _balance -= amount;
            return true;
        }
    }

    public async Task<string> CallGatewaySafelyAsync(string txId, CancellationToken ct)
    {
        await _gatewayThrottle.WaitAsync(ct);
        try
        {
            await Task.Delay(20, ct);
            return $"Processed-{txId}";
        }
        finally
        {
            _gatewayThrottle.Release();
        }
    }

    public Task<string> GetOrLoadProfileAsync(string userId) =>
        _cache.GetOrAdd(userId, k => new Lazy<Task<string>>(() => Task.FromResult($"Profile:{k}"))).Value;
}`,
    diagramImage: 'images/csharp-concurrency-lock-semaphore.svg',
    diagramCaption:
      'C# Concurrency Architecture: synchronous lock critical section vs async SemaphoreSlim gate vs striped ConcurrentDictionary buckets.',
    tags: ['C#', 'Concurrency', 'lock', 'SemaphoreSlim', 'ConcurrentDictionary'],
    updatedAt: '2026-11-28',
    createdAt: 1764202900000,
  },
];
