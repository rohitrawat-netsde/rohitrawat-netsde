import type { BlogPost } from './blogsPortal';

export const PYTHON_BASICS_BLOGS: BlogPost[] = [
  {
    id: 'blog-python-01-runtime-memory-mutability',
    title: '01. Python Internals: PVM Bytecode, Reference Counting GC & Mutability Traps',
    course: 'Python',
    level: 'Beginner',
    status: 'Published',
    summary:
      'CPython .pyc bytecode execution, Reference Counting + Cyclic GC, Mutability (list vs tuple), is vs == identity trap, mutable default arg, & closure late-binding.',
    theoryDefinition:
      'CPython compiles Python source code into platform-independent bytecode cached under __pycache__/*.pyc and executes it on the Python Virtual Machine (PVM). Memory management relies primarily on immediate Reference Counting supplemented by a generational Cyclic Garbage Collector for reference cycles. Variables act as untyped name bindings pointing to heap-allocated typed objects categorized strictly as immutable (int, str, tuple, frozenset) or mutable (list, dict, set), explaining shallow/deep copy behavior and the mutable default argument trap.',
    hinglishContent: `Python seekhte waqt sabse badi galti log tab karte hain jab woh variables ko C/Java jaisa "memory box" samajh lete hain — jabki Python me har variable sirf heap par rakhe object ka ek **name label (reference pointer)** hota hai!

Diagram ke teeno architecture sections ko carefully samjhein:

1. **Bytecode Compilation (\`.pyc\`) & CPython Dual Garbage Collector:**
Jab aap \`python app.py\` chalate ho, CPython pehle code ko compile karke **\`__pycache__/*.pyc\`** bytecode banata hai aur **PVM (Python Virtual Machine)** par run karta hai! Memory clean karne ke liye 2 layers hain:
- **Reference Counting (Primary):** Har object apna \`ob_refcnt\` counter rakhta hai — jaise hi reference count \`0\` hota hai, memory **usi instant** free ho jaati hai!
- **Cyclic Garbage Collector (\`gc\` module):** Agar Object A aur Object B ek doosre ko refer kar rahe hon (\`A <-> B\`), toh unka refcount kabhi 0 nahi hota! Tab Python ka periodic **Generational Cyclic GC** (Gen 0/1/2) cycles detect karke saaf karta hai.

2. **Mutability, \`==\` vs \`is\` Identity & Mutable Default Arg Bug:**
- **Immutable (\`int\`, \`str\`, \`tuple\`, \`bytes\`, \`frozenset\`):** Value change karne par heap par **naya object** banta hai.
- **Mutable (\`list\`, \`dict\`, \`set\`):** In-place modify ho sakte hain!
- **\`==\` vs \`is\` Trap:** \`==\` **Value equality** check karta hai; \`is\` memory address (\`id(a) == id(b)\`) check karta hai! CPython \`-5\` se \`256\` small integers cache karta hai isliye \`a = 10; b = 10; a is b\` True deta hai par \`1000\` par False aa sakta hai! Isliye \`is\` sirf **\`if x is None:\`** singleton checks ke liye lagao!
- **Mutable Default Arg Trap (Top Interview Question!):** \`def add_item(x, bucket=[]):\` me default list function definition ke waqt **sirf EK baar** banti hai aur har call par share hoti hai! Hamesha **\`def add_item(x, bucket=None): bucket = [] if bucket is None else bucket\`** likhein!

3. **Shallow Copy vs Deep Copy & Loop Closure Trap:**
\`copy.copy(nested)\` sirf bahari list clone karta hai (andar ke dicts share rehte hain!), jabki \`copy.deepcopy()\` poora tree clone karta hai. Aur loop me \`[lambda: i for i in range(3)]\` late binding se teeno functions \`2\` return karte hain — fix: \`lambda i=i: i\` default capture!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"In CPython, source files compile to cached bytecode under __pycache__ and execute on the Python Virtual Machine stack. Memory reclamation combines two mechanisms: deterministic Reference Counting frees objects the instant their reference count drops to zero, while a generational Cyclic Garbage Collector periodically detects unreachable reference cycles such as mutually referencing nodes.

Understanding Python's name-binding model explains pass-by-object-reference semantics and mutability. Rebinding a local parameter inside a function never affects the caller's variable, whereas calling mutating methods like list.append() on a mutable argument directly alters the caller's shared object. Always differentiate '==' for value equality from 'is' for memory identity checks — reserving 'is' strictly for singletons like None rather than numbers or strings affected by CPython interning.

Three subtle traps appear frequently in production reviews: never use mutable defaults like def append_log(item, target=[]), because defaults evaluate once at function definition; always default to None instead. Second, copy.copy() copies only the outer container, leaving nested structures shared unless copy.deepcopy() is used. Third, closures inside loops capture variables lazily, so binding loop values explicitly via lambda i=i: i prevents late-binding surprises."`,
    codeExample: `# Python 3.12+ Mutable Default Fix & Loop Closure Capture
def append_safe(item: str, bucket: list[str] | None = None) -> list[str]:
    target = [] if bucket is None else bucket
    target.append(item)
    return target

# Late-binding fix: capture i=i eagerly per iteration
funcs = [lambda i=i: i * 10 for i in range(3)]
closure_outputs = [fn() for fn in funcs]

# Input: Two independent calls to append_safe + run loop lambdas
first_call = append_safe("login")
second_call = append_safe("upload")
print("Calls:", first_call, second_call, "| Lambdas:", closure_outputs)
# Output: Calls: ['login'] ['upload'] | Lambdas: [0, 10, 20]`,
    diagramImage: 'images/python-01-runtime-memory-mutability.svg',
    diagramCaption:
      'CPython .pyc PVM + Reference Counting/Cyclic GC, Mutability, == vs is Identity & Default Arg / Closure Traps.',
    tags: ['Python', 'Memory Model', 'Garbage Collection', 'Mutability', 'Closures'],
    updatedAt: '2026-11-28',
    createdAt: 1764212000000,
  },
  {
    id: 'blog-python-02-datastructures-collections',
    title: '02. Data Structures, Comprehensions, collections & Structural Pattern Matching',
    course: 'Python',
    level: 'Beginner',
    status: 'Published',
    summary:
      'list vs deque vs tuple vs dict/set Time Complexities, Hashability contract, List vs Generator Comprehensions RAM, Counter/defaultdict, & Python 3.10+ match/case.',
    theoryDefinition:
      'Python provides specialized built-in containers optimized for distinct Big-O workloads: list (contiguous dynamic array with O(1) tail append but O(n) head pop(0)), collections.deque (O(1) double-ended queue), dict (insertion-ordered open-addressing hash table from Python 3.7+), set (O(1) membership), and immutable hashable tuple. Combined with C-accelerated comprehensions, O(1)-memory generator expressions, Counter/defaultdict, and Python 3.10+ match/case structural matching, clean Python achieves both readability and speed.',
    hinglishContent: `Python coding rounds me galat data structure choose karne se brute-force \`O(n^2)\` timeout aata hai, jabki sahi built-in container aur \`collections\` helper wahi problem **\`O(n)\`** me solve kar deta hai!

Diagram ke 3 sections ko detail me samjhein:

1. **\`list\` vs \`deque\` vs \`dict\` vs \`set\` vs \`tuple\` (Exact Big-O Complexity):**
- **\`list\` (Dynamic C Pointer Array):** \`append()\` aur \`arr[i]\` index lookup **O(1)** hote hain, par front se **\`pop(0)\` ya \`insert(0, x)\` O(n)** slow hota hai kyunki saare elements shift hote hain! Queue/BFS ke liye hamesha **\`collections.deque\`** lagao jiska \`popleft()\` aur \`appendleft()\` pure **O(1)** hota hai!
- **\`dict\` & \`set\` (Hash Tables):** Average **O(1)** lookup! Python 3.7+ ke baad se \`dict\` **insertion order guarantee** karta hai! Aur membership check \`if user_id in seen_set:\` \`list\` se **1000x faster** hota hai kyunki list \`O(n)\` linear scan karti hai!
- **\`tuple\`:** Fixed immutable sequence, list se kam memory leta hai, aur jab andar sirf immutable items hon toh \`dict\` key ke roop me hashable hota hai!

2. **List Comprehension vs Generator Expression & Collections Helpers:**
- \`[x * x for x in nums if x > 0]\` normal \`for + .append()\` loop se C-level optimizations ki wajah se tez chalta hai — par **10 Million items** par yeh poora list RAM me bana dega! Uski jagah round brackets **\`(x * x for x in nums)\`** lagao jo lazy **O(1) memory** me stream karta hai!
- Missing key crash (\`KeyError\`) se bachne ke liye \`dict.get(k, 0)\`, frequency counting ke liye **\`collections.Counter\`**, aur grouped lists ke liye **\`defaultdict(list)\`** use karein! Plus clean slicing \`arr[::-1]\` aur star-unpacking \`head, *mid, tail = row\`.

3. **Hashability Contract & Python 3.10+ \`match / case\`:**
Sirf immutable hashable objects (\`str\`, \`int\`, \`tuple\`, frozen dataclasses) hi \`dict\` keys ya \`set\` items ban sakte hain — \`list\` pass karne par \`TypeError: unhashable type\` aata hai! Aur complex nested JSON events parse karne ke liye Python 3.10+ **Structural Pattern Matching (\`match / case\`)** + Python 3.9+ dict merge operator **\`merged = defaults | overrides\`** code ko super clean banate hain!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Choosing the right Python built-in container is critical for predictable Big-O runtime. Python's list is backed by a contiguous array of object pointers, giving O(1) amortized append and indexing, while pop(0) and insert(0) degrade to O(n) due to shifting elements — so for queues and sliding windows, I always select collections.deque for O(1) popleft() and appendleft(). Membership testing uses sets or dictionaries for O(1) amortized hash-table lookups rather than O(n) list scans, and since Python 3.7 dictionaries strictly preserve insertion order.

Only hashable objects implementing invariant __hash__ and __eq__ — such as numbers, strings, frozensets, or tuples containing immutable elements — can serve as set elements or dict keys. When building queues with priorities, I use heapq for O(log n) operations, Counter for frequency maps, and defaultdict to avoid repetitive initialization checks.

To keep transformations Pythonic without wasting memory, I pair list or dict comprehensions for eager small collections with round-bracket generator expressions when piping large datasets cleanly, enable strict=True on zip() in Python 3.10+ to catch mismatched lengths, and apply structural match/case pattern matching alongside the dictionary union operator '|' to simplify nested data handling cleanly."`,
    codeExample: `from collections import Counter, deque

# Input: Stream of log tags + Queue items
tags = ["api", "db", "api", "auth", "db", "api"]
counts = Counter(tags)

queue = deque(["job1", "job2", "job3"])
first_processed = queue.popleft()  # O(1) dequeue vs O(n) list.pop(0)

defaults = {"timeout": 5, "retries": 2}
cfg = defaults | {"retries": 4}  # Clean Python 3.9+ dict merge without mutating defaults

print({"top2": counts.most_common(2), "first": first_processed, "remaining": list(queue), "cfg": cfg})
# Output: {'top2': [('api', 3), ('db', 2)], 'first': 'job1', 'remaining': ['job2', 'job3'], 'cfg': {'timeout': 5, 'retries': 4}}`,
    diagramImage: 'images/python-02-datastructures-collections.svg',
    diagramCaption:
      'Big-O Complexity Matrix (list vs deque vs dict/set), Lazy Generator Expressions, Hashability & Pattern Matching.',
    tags: ['Python', 'Data Structures', 'Collections', 'Comprehensions', 'Big-O'],
    updatedAt: '2026-11-28',
    createdAt: 1764211900000,
  },
  {
    id: 'blog-python-03-oop-dataclasses-mro',
    title: '03. Python OOP: MRO C3 Linearization, Dataclasses, Slots & Structural Protocols',
    course: 'Python',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Diamond Inheritance C3 MRO & super(), @dataclass(frozen=True, slots=True) 50% RAM savings, @classmethod vs @staticmethod, __new__ vs __init__ & typing.Protocol.',
    theoryDefinition:
      'Python object-oriented design resolves multiple and diamond inheritance deterministically through C3 Linearization Method Resolution Order (MRO), navigated cooperatively by super(). Modern Python models value objects cleanly with @dataclass(frozen=True, slots=True), replacing heavy per-instance __dict__ hash tables with compact slot descriptors and immutable hashability. Polymorphic interfaces decouple implementations via structural subtyping (typing.Protocol duck typing) or ABC enforcement alongside special dunder methods and @property descriptors.',
    hinglishContent: `Python OOP me class syntax simple dikhta hai, par multiple inheritance me **MRO (C3 Linearization)** kaise kaam karta hai aur **\`@dataclass(slots=True)\`** production RAM kaise 50% tak bacha leta hai — yeh senior interviews ke favorite topics hain!

Diagram ke teeno blocks ko step-by-step samjhein:

1. **Diamond Inheritance, C3 MRO & Cooperative \`super()\`:**
Socho class \`D(B, C)\` jahan \`B\` aur \`C\` dono \`A\` se inherit karte hain! Agar \`B\` aur \`C\` ne directly \`A.__init__(self)\` call kiya toh \`A\` **2 baar initialize** hoga!
Python **C3 Linearization Algorithm** se ek single flat order (**MRO**) banata hai: \`D -> B -> C -> A -> object\` (aap \`D.mro()\` se print kar sakte ho!). Jab har class \`super().__init__()\` use karti hai toh Python MRO chain ke according **har parent ko strictly EK baar** cleanly run karta hai! Plus methods teen tarah ke hote hain: normal \`self\` method, alternate constructor ke liye \`@classmethod (cls)\`, aur stateless helper \`@staticmethod\`.

2. **\`@dataclass(frozen=True, slots=True)\` Power:**
Har DTO ya config class me manual \`__init__\`, \`__repr__\`, aur \`__eq__\` likhna bekaar hai! **\`@dataclass\`** yeh sab auto-generate karta hai:
- **\`slots=True\` (Python 3.10+):** Normal class har object me ek heavy \`__dict__\` dictionary banati hai! \`slots=True\` fixed C-style attribute offsets banakar lakhon objects par **~50% RAM bacha deta hai** aur attribute lookup fast karta hai!
- **\`frozen=True\`:** Object ko read-only aur hashable banata hai. Notice: \`list\` field ke liye hamesha \`field(default_factory=list)\` lagayein aur validation ke liye \`__post_init__(self)\` use karein!

3. **\`__new__\` vs \`__init__\`, Dunders & Structural \`Protocol\`:**
- **\`__new__(cls)\`** memory allocate karke object return karta hai (Singletons / immutable \`str\` subclassing me); **\`__init__(self)\`** us already-created instance par values set karta hai!
- **\`ABC\` vs \`typing.Protocol\`:** Formal inheritance ke liye \`ABC\` lagta hai, par modern Python me **\`typing.Protocol\` (Static Duck Typing)** best hai — bina kisi base class inherit kiye bas method signature match karne par Mypy/Pyright cleanly accept karta hai! (Aur \`__secret\` double underscore **Name Mangling** karke \`_ClassName__secret\` banata hai taaki subclasses accidentally override na karein).`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Python resolves multiple and diamond inheritance cleanly through C3 Linearization Method Resolution Order, inspectable anytime via Class.mro(). Using cooperative super() rather than hardcoding Parent.__init__(self) walks the linearized MRO graph dynamically, guaranteeing every shared ancestor runs once rather than twice. Between method decorators, @classmethod receives 'cls' — ideal for alternative constructors respecting subclasses — while @staticmethod bundles pure namespace utilities without class or instance access.

For data models and DTOs, I standardize on @dataclass paired with field(default_factory=...) to avoid mutable defaults and __post_init__() for domain invariants. Adding slots=True in Python 3.10+ eliminates each instance's dynamic __dict__ hash table, cutting memory overhead substantially across high-volume object collections, while frozen=True enforces immutability and safe hashability for caching.

Structurally, I distinguish __new__ (which allocates and returns the instance before initialization, used for singletons or immutable subclasses) from __init__, implement dunder protocols cleanly such as __repr__ for debugging and @property descriptors for encapsulation, and favor typing.Protocol over rigid ABC hierarchies whenever decoupling modules via structural duck typing verified statically by mypy or pyright across large enterprise services without tight base-class inheritance lock-in."`,
    codeExample: `from dataclasses import dataclass, field
from typing import Protocol

class Notifier(Protocol):
    def send(self, msg: str) -> str: ...  # Structural typing: zero base-class inheritance needed!

@dataclass(frozen=True, slots=True)
class OrderReceipt:
    order_id: str
    items: tuple[str, ...] = field(default_factory=tuple)

class EmailNotifier:
    def send(self, msg: str) -> str:
        return f"EMAIL_SENT: {msg}"

# Input: Immutable slotted OrderReceipt passed to structural Notifier without ABC coupling
receipt = OrderReceipt(order_id="ORD-77", items=("SSD", "RAM"))
notifier: Notifier = EmailNotifier()
print({"order": receipt.order_id, "count": len(receipt.items), "status": notifier.send(receipt.order_id)})
# Output: {'order': 'ORD-77', 'count': 2, 'status': 'EMAIL_SENT: ORD-77'}`,
    diagramImage: 'images/python-03-oop-dataclasses-mro.svg',
    diagramCaption:
      'Diamond Inheritance C3 MRO & super(), Slotted Frozen Dataclasses (~50% RAM Saved) & typing.Protocol Structural Subtyping.',
    tags: ['Python', 'OOP', 'Dataclasses', 'MRO', 'Protocol', 'Slots'],
    updatedAt: '2026-11-28',
    createdAt: 1764211800000,
  },
  {
    id: 'blog-python-04-generators-decorators',
    title: '04. Iterators, Lazy Generators (yield / yield from) & Decorators Architecture',
    course: 'Python',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Iterator protocol (__iter__/__next__), yield O(1) memory streaming & single-pass trap, LEGB scope, @functools.wraps signature rescue, & @lru_cache instance leak.',
    theoryDefinition:
      'Python iteration separates Iterable factories (__iter__) from stateful Iterators (__next__ raising StopIteration). Generator functions simplify lazy streaming using yield — suspending stack frames cleanly to process massive files in O(1) RAM while delegating sub-streams via yield from. Complementary higher-order Decorators wrap callables using nested closures governed by LEGB scoping rules, requiring @functools.wraps to preserve __name__, docstrings, and ASGI type inspection, plus careful @lru_cache scoping to avoid instance memory leaks.',
    hinglishContent: `Agar aap 5 GB log file parse karne me poora data list me load kar rahe ho, ya decorator likhne par FastAPI endpoint ki metadata toot jaati hai — toh **Generators** aur **\`@functools.wraps\` Decorators** aapko master karne chahiye!

Diagram ke 3 pillars ko depth me samjhein:

1. **Iterator Protocol & Lazy Generators (\`yield\` & \`yield from\`):**
- **Iterable vs Iterator:** \`list\` ek Iterable hai (\`__iter__\` naya Iterator deta hai); Generator khud ek Iterator hai (\`__iter__ + __next__\`, khatam hone par \`StopIteration\` raise karta hai!).
- **\`yield\` Ka Jadoo:** Normal \`return\` function stack destroy kar deta hai, par \`yield\` execution wahin **pause** karke single element deta hai — agle item par wahin se resume hota hai! 10 Million lines bhi constant **~O(1) memory** me process hoti hain!
- **Single-Pass Exhaustion Trap:** Generator sirf EK baar iterate hota hai — dobara \`list(gen)\` karoge toh empty \`[]\` milega! Nested generator arrays clean flatten karne ke liye \`yield from sub_gen()\` aur lazy pipelines ke liye \`itertools.islice\` / Python 3.12 \`itertools.batched\` lagayein.

2. **LEGB Scope & Decorators (\`@functools.wraps\`):**
Python variable lookup **LEGB** order follow karta hai: **Local -> Enclosing (\`nonlocal\`) -> Global -> Built-in**!
Decorators higher-order functions hote hain jo function ko wrap karke timing, retry, ya auth add karte hain (\`@A @B def f()\` = \`A(B(f))\`).
- **Compulsory Rule:** Inner wrapper par hamesha **\`@functools.wraps(fn)\`** lagao! Warna wrapped function ka \`__name__\`, \`__doc__\`, aur type signatures gayab ho jaate hain (jisse Pytest aur FastAPI Swagger docs toot sakte hain!). Parameterized retry decorator \`@retry(max_attempts=3)\` 3 nested levels use karta hai.

3. **\`@lru_cache\` Method Memory Leak Trap & \`ParamSpec\` Typing:**
**Trap:** Kabhi class ke normal \`self\` method par directly \`@functools.lru_cache\` mat lagao! LRU cache dictionary **\`self\` instance ka strong reference pakad kar rakh leti hai**, jisse woh object **Garbage Collect hi nahi ho paata (Memory Leak)**! Fix: \`@lru_cache\` sirf standalone pure functions par lagao! Plus Python 3.10+ me \`ParamSpec\` aur \`TypeVar\` se typed decorators likhein taaki IDE autocomplete preserved rahe.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Python distinguishes Iterables, which expose __iter__(), from stateful Iterators implementing both __iter__() and __next__() until throwing StopIteration. Rather than materializing million-row sequences eagerly inside lists, generator functions using 'yield' suspend and resume stack frames lazily, processing arbitrarily large files or streams in O(1) memory alongside 'yield from' delegation and standard-library itertools like batched() or islice(). Because generators exhaust after a single pass, callers needing multi-pass iteration must materialize selectively or call factory functions anew.

For cross-cutting concerns such as logging, authorization, caching, or bounded retries, I compose Decorators using closures following Python's LEGB scope resolution order (supporting 'nonlocal' where state mutates across calls) and forward arguments generically via *args and **kwargs. Every wrapper strictly applies @functools.wraps(fn) to preserve __name__, __doc__, and introspection signatures relied upon by FastAPI and pytest, typed cleanly using ParamSpec.

Crucially, I never decorate instance methods directly with @functools.lru_cache because the module-level cache pins 'self' object references indefinitely, preventing garbage collection and leaking RAM under long-running APIs — instead preferring pure standalone helper functions, weakref strategies, or bounded per-instance caches cleanly."`,
    codeExample: `from functools import lru_cache, wraps
from typing import Callable, Iterator, ParamSpec, TypeVar

P = ParamSpec("P")
R = TypeVar("R")

def trace_calls(fn: Callable[P, R]) -> Callable[P, R]:
    @wraps(fn)  # Preserves fn.__name__ and signature metadata cleanly!
    def wrapper(*args: P.args, **kwargs: P.kwargs) -> R:
        return fn(*args, **kwargs)
    return wrapper

@lru_cache(maxsize=64)  # Placed on pure function (NOT 'self' instance method to prevent memory leak!)
@trace_calls
def fib_cached(n: int) -> int:
    return n if n <= 1 else fib_cached(n - 1) + fib_cached(n - 2)

def even_squares_lazy(limit: int) -> Iterator[int]:
    for i in range(limit):
        if i % 2 == 0:
            yield i * i

# Input: Compute fib_cached(10) + consume O(1)-memory generator up to limit=6
print({"fnName": fib_cached.__name__, "fib10": fib_cached(10), "lazyEvens": list(even_squares_lazy(6))})
# Output: {'fnName': 'fib_cached', 'fib10': 55, 'lazyEvens': [0, 4, 16]}`,
    diagramImage: 'images/python-04-generators-decorators.svg',
    diagramCaption:
      'Iterator Protocol & Lazy yield Streaming, LEGB Scope + @functools.wraps Preservation & @lru_cache Self Leak Trap.',
    tags: ['Python', 'Generators', 'Decorators', 'Iterators', 'functools'],
    updatedAt: '2026-11-28',
    createdAt: 1764211700000,
  },
  {
    id: 'blog-python-05-context-exceptions',
    title: '05. Context Managers (with), Exception Chaining & Python 3.11+ ExceptionGroup',
    course: 'Python',
    level: 'Intermediate',
    status: 'Published',
    summary:
      '__enter__ / __exit__ & @contextlib.contextmanager cleanup, ExitStack variable locks, raise from chaining, EAFP vs LBYL, zero-cost try & Python 3.11+ except*.',
    theoryDefinition:
      'Python guarantees deterministic resource teardown (files, database transactions, async HTTP clients, mutex locks) via the Context Manager protocol (__enter__/__exit__ and async __aenter__/__aexit__), authored concisely through @contextlib.contextmanager try/yield/finally generators or contextlib.ExitStack. Modern error handling follows EAFP using specific exception tuples, preserves root stack traces with explicit raise ... from err chaining, and adopts Python 3.11+ zero-cost try blocks, Exception.add_note(), and except* ExceptionGroup syntax for concurrent task failures.',
    hinglishContent: `File handles, database transactions, aur locks leak na hon iske liye Python me **\`with\` Context Managers** aur disciplined **Exception Handling** har clean codebase ka base hote hain!

Diagram ke 3 sections ko step-by-step samjhein:

1. **Context Manager Protocol (\`with\` & \`async with\`):**
\`with open('data.txt') as f:\` guarantee deta hai ki block ke andar error aane par bhi file lock aur OS descriptor deterministically close hoga!
- **Class Way:** \`__enter__(self)\` setup karta hai aur \`__exit__(self, exc_type, exc_val, tb)\` teardown karta hai (Note: agar \`__exit__\` truthy \`True\` return kar de toh error silently suppress ho jaata hai!).
- **Generator Shortcut (5-Line Clean Way):** \`@contextlib.contextmanager\` decorator ke saath \`try: yield conn finally: conn.close()\` likhna sabse idiomatic hai! Aur agar runtime par variable N number of dynamic files ya locks open karne hon toh **\`contextlib.ExitStack\`** use karo! Async drivers ke liye \`async with httpx.AsyncClient() as c:\` (\`__aenter__ / __aexit__\`) lagta hai.

2. **Exception Handling Best Practices (\`EAFP\` & Chaining):**
- **Bare \`except:\` Ban Hai!** Kabhi sirf \`except:\` mat likho kyunki yeh user ka **\`Ctrl+C\` (\`KeyboardInterrupt\`)** aur \`SystemExit\` bhi swallow kar leta hai! Hamesha narrow types pakdo: \`except (ValueError, KeyError) as err:\`.
- **\`raise ... from err\`:** Low-level DB error ko domain error me convert karte waqt \`raise OrderError("DB fail") from err\` likho taaki original traceback chain gayab na ho!
- **Complete Flow:** \`try -> except -> else (sirf jab zero error aaye!) -> finally (ALWAYS cleanup!)\`. Python me check-then-act (**LBYL**) ki jagah **EAFP** ("Easier to Ask Forgiveness than Permission" — try + catch) race-condition safe hota hai!

3. **Python 3.11+ Zero-Cost \`try\`, \`add_note()\` & \`except*\`:**
Python 3.11+ me normal \`try\` block bina error aaye **zero CPU cost** par chalta hai! Concurrent \`asyncio.TaskGroup\` me jab ek saath 3 tasks fail hon toh Python unhe \`ExceptionGroup\` me wrap karta hai jise naye **\`except* ValueError as eg:\`** syntax se cleanly split karke handle karte hain — aur \`err.add_note(f"uid={uid}")\` se runtime context chipka sakte ho!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Python guarantees deterministic teardown of files, locks, and database connections through the Context Manager protocol implementing __enter__ and __exit__, or __aenter__ and __aexit__ for async resources. In practice, writing @contextlib.contextmanager helpers structured as try / yield / finally is concise and foolproof, while contextlib.ExitStack manages a dynamic number of context managers cleanly in a single stack. Because returning True from __exit__ suppresses exceptions silently, cleanup logic should allow failures to propagate unless suppression is intentional.

For error handling, Python favors EAFP (try/except around the operation) over LBYL (look-before-you-leap) to avoid time-of-check race conditions on files or dictionary keys. I never use bare except: clauses that swallow KeyboardInterrupt or SystemExit; instead I catch explicit exception tuples, reserve the 'else' branch for success-only post-processing, and preserve original root tracebacks using explicit 'raise DomainError(...) from err' chaining alongside structured logging.exception().

In Python 3.11+, try blocks incur zero runtime overhead on the happy path, err.add_note() attaches runtime diagnostic metadata cleanly in flight without altering exception types, and ExceptionGroup paired with 'except*' lets us capture and handle multiple concurrent sub-task failures deterministically inside asyncio TaskGroups cleanly."`,
    codeExample: `from contextlib import contextmanager
from typing import Iterator

@contextmanager
def db_transaction(log: list[str]) -> Iterator[dict[str, str]]:
    log.append("BEGIN")
    try:
        yield {"status": "active"}
        log.append("COMMIT")
    except ValueError as err:
        log.append(f"ROLLBACK({err})")
        raise RuntimeError("Transaction aborted") from err  # Preserves root cause chain!
    finally:
        log.append("RELEASE_CONN")

# Input: Simulated transaction raising ValueError inside 'with' block
events: list[str] = []
try:
    with db_transaction(events) as tx:
        raise ValueError(f"bad payload during {tx['status']}")
except RuntimeError as outer:
    print("Events:", events, "| Cause:", type(outer.__cause__).__name__)
# Output: Events: ['BEGIN', 'ROLLBACK(bad payload during active)', 'RELEASE_CONN'] | Cause: ValueError`,
    diagramImage: 'images/python-05-context-exceptions.svg',
    diagramCaption:
      'with / contextlib Protocol & ExitStack, Narrow Except & raise from Chaining & Python 3.11+ ExceptionGroup except*.',
    tags: ['Python', 'Context Managers', 'Exceptions', 'contextlib', 'ExceptionGroup'],
    updatedAt: '2026-11-28',
    createdAt: 1764211600000,
  },
];
