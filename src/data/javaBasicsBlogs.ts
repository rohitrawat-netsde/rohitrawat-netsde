import type { BlogPost } from './blogsPortal';

const IMG_BASE = `${import.meta.env.BASE_URL}images/`;

export const JAVA_BASICS_BLOGS: BlogPost[] = [
  {
    id: 'blog-java-01-jvm-jdk-memory',
    title: '01. Java Core: JDK/JRE/JVM ClassLoader, Stack vs Heap & String Pool',
    course: 'Java',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Master JDK vs JRE vs JVM execution, ClassLoader parent delegation, Stack vs Heap vs Metaspace memory layout, and why String immutability plus String Pool save production heap.',
    theoryDefinition:
      'The Java Virtual Machine (JVM) is an abstract runtime engine that executes compiled platform-independent .class bytecode using the ClassLoader subsystem, Runtime Data Areas (Stack, Heap, Metaspace, PC Register), and HotSpot Interpreter/JIT execution engine.',
    hinglishContent: `Java ke interviews me sabse pehla aur sabse important sawal hota hai: **JDK, JRE aur JVM me kya farq hai**, aur memory ke andar Stack, Heap aur String Pool kaise kaam karte hain? Upar diye diagram ko dhyan se dekhiye, pura architecture crystal clear ho jayega.

1. **JDK vs JRE vs JVM — Simple Hierarchy**:
- **JVM (Java Virtual Machine)**: Ye actual runtime engine hai jo \`.class\` bytecode ko execute karta hai. JVM platform-dependent hoti hai (Windows, Linux, macOS ke liye alag), isiliye Java "Write Once, Run Anywhere" achieve karti hai.
- **JRE (Java Runtime Environment)**: JVM + standard core libraries (\`java.base\`, \`java.lang\`, \`java.util\`) milkar JRE banate hain. Java 11 ke baad standalone JRE alag se distribute nahi hota; JDK + \`jlink\` se custom runtime image banti hai.
- **JDK (Java Development Kit)**: JRE + development tools jaise \`javac\` compiler, \`jar\`, \`jcmd\`, \`jfr\` aur debugger.

2. **ClassLoader Subsystem & Parent Delegation Model**:
Jab JVM koi class load karti hai to 3 phases chalte hain: **Loading -> Linking (Verify, Prepare, Resolve) -> Initialization**. Teen main ClassLoaders hote hain: **Bootstrap** (\`java.base\` core classes load karta hai), **Platform**, aur **Application** (aapki classpath classes). Parent Delegation ka rule kehta hai ki child loader pehle request parent ko bhejta hai. Isse security milti hai — koi malicious library apna fake \`java.lang.String\` inject nahi kar sakti kyunki Bootstrap hamesha asli String hi load karega.

3. **Runtime Memory Areas (Stack vs Heap vs Metaspace)**:
- **Thread Stack**: Har thread ka apna private stack hota hai (LIFO frames). Isme local primitives, method call frames, aur Heap objects ke **references** store hote hain. Deep infinite recursion se \`StackOverflowError\` aata hai.
- **Heap Memory**: Saare objects aur arrays yahin allocate hote hain (shared across threads, Garbage Collector yahin chalta hai). Young Gen (Eden + S0/S1) aur Old Gen me divided hota hai. Heap bharne par \`OutOfMemoryError: Java heap space\` aata hai.
- **Metaspace**: Java 8 me PermGen hata kar Metaspace aaya jo native OS RAM use karta hai aur class metadata store karta hai.

4. **String Constant Pool & Java 9+ Compact Strings**:
String Pool Java 7 se Heap ke andar rehta hai (pehle PermGen me tha, isliye ab GC unused strings clean kar sakta hai). Jab aap \`String a = "java"\` likhte hain, literal String Pool me check hota hai; \`new String("java")\` hamesha ek naya Heap object banata hai. Isiliye \`==\` reference compare karta hai aur \`.equals()\` actual characters. String immutable hone se caching, thread-safety, aur HashMap key hashCode caching secure rehti hai. Java 9 ke baad Strings internal \`char[]\` (2 bytes) ke bajaye \`byte[]\` + coder flag (Latin-1 = 1 byte) use karti hain jisse memory footprint aadha ho jata hai.`,
    englishInterview: `In a technical interview, I explain Java execution as a pipeline separating compilation from runtime execution. The JDK includes the javac compiler and diagnostic tools to turn source files into portable .class bytecode, whereas the JVM is the runtime engine responsible for loading, verifying, and executing that bytecode via interpretation and HotSpot C1/C2 Just-In-Time (JIT) compilation.

Inside the JVM, the ClassLoader follows the Parent Delegation Model: Bootstrap loads core modules like java.base, Platform loads standard extension modules, and the Application ClassLoader loads user classes. Delegating upward prevents core JDK classes from being shadowed by untrusted classpath code.

For runtime memory, each thread maintains an isolated JVM Stack storing primitive locals, method frames, and object references; unbounded recursion triggers StackOverflowError. All object instances live on the shared Heap (Young and Old generations) managed by Garbage Collection, while class metadata lives in native-memory Metaspace.

The String Constant Pool resides inside the Heap since Java 7, allowing string literals to be deduplicated and unused interned strings to be garbage collected. Double-equals checks reference equality, whereas equals compares character content. Strings are immutable for security, thread safety, String Pool sharing, and hashCode caching, and since Java 9 they use byte-array Compact Strings to cut Latin-1 memory overhead in half. For loop-heavy concatenation, StringBuilder avoids quadratic temporary allocations.`,
    codeExample: `import java.util.Objects;

public class JvmMemoryAndStringPoolDemo {
    public static void main(String[] args) {
        String s1 = "NextGen";                  // Interned in String Pool
        String s2 = "NextGen";                  // Reuses Pool reference
        String s3 = new String("NextGen");      // Explicit new Heap object
        String s4 = s3.intern();                // Returns Pool reference

        StringBuilder sb = new StringBuilder();
        for (int i = 1; i <= 3; i++) {
            sb.append("v").append(i).append(" ");
        }

        // Input: literal s1="NextGen", literal s2="NextGen", heap s3=new String("NextGen"), s4=s3.intern(), loop v1..v3
        System.out.println("s1 == s2 (Pool same ref): " + (s1 == s2));
        System.out.println("s1 == s3 (Pool vs Heap): " + (s1 == s3));
        System.out.println("s1 == s4 (after intern): " + (s1 == s4));
        System.out.println("equals check: " + Objects.equals(s1, s3));
        System.out.println("StringBuilder output: " + sb.toString().trim());
        // Output:
        // s1 == s2 (Pool same ref): true
        // s1 == s3 (Pool vs Heap): false
        // s1 == s4 (after intern): true
        // equals check: true
        // StringBuilder output: v1 v2 v3
    }
}`,
    diagramImage: `${IMG_BASE}java-01-jvm-jdk-memory.svg`,
    diagramCaption:
      'JDK/JVM ClassLoader parent delegation, Stack vs Heap vs Metaspace layout, and String Pool internals',
    tags: ['java', 'jvm', 'memory', 'classloader', 'string-pool'],
    updatedAt: '2026-11-29',
    createdAt: 1764215000000,
  },
  {
    id: 'blog-java-02-oop-solid-records',
    title: '02. Java OOP: equals/hashCode Contract, Immutability, Records & Sealed Classes',
    course: 'Java',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Understand the golden equals/hashCode contract, true defensive immutability, Java 16+ Records, and Java 17+ Sealed Classes with Java 21 exhaustive switch pattern matching.',
    theoryDefinition:
      'Java OOP enforces encapsulation, polymorphism, and behavioral contracts: consistent equals()/hashCode() implementations preserve hash-based collection invariants, immutable value types prevent aliasing bugs, Records eliminate data-carrier boilerplate, and Sealed hierarchies enable compiler-verified algebraic data types.',
    hinglishContent: `Core Java interviews me OOP sirf inheritance aur polymorphism tak limited nahi rehta — interviewers directly **equals/hashCode contract, defensive immutability, Java 16 Records aur Java 17 Sealed Classes** par production traps poochte hain.

1. **equals() aur hashCode() ka Golden Contract**:
Rule bilkul simple hai: agar \`a.equals(b)\` true hai, to \`a.hashCode() == b.hashCode()\` **MUST** bhi barabar hona chahiye. Lekin iska ulta zaroori nahi — do alag objects ka hashCode same ho sakta hai (ise hash collision kehte hain). Sabse common bug tab hota hai jab developer \`equals()\` to override kar leta hai par \`hashCode()\` bhool jata hai. Result? \`HashSet\` ya \`HashMap\` me aap wahi key dobara \`get()\` karein to \`null\` milta hai kyunki map galat bucket me dhoondh raha hota hai! Doosra classic trap: \`equals(User u)\` likhna overload hai, override nahi — signature hamesha \`public boolean equals(Object o)\` hona chahiye. Aur haan, kabhi bhi mutable field ko \`HashMap\` key ke \`hashCode()\` me use mat kijiye, warna key mutate hone ke baad bucket lost ho jayegi.

2. **True Immutable Class kaise banate hain?**:
Sirf class ko \`final\` aur fields ko \`private final\` banana kaafi nahi hota. Agar aapke class ke andar ek \`List<String>\` ya \`Date\` jaisa mutable object hai, to caller bahar se original reference mutate karke aapke immutable object ka data badal sakta hai! True immutability ke 4 steps hain:
- Class \`final\` ho (subclass override na ho)
- Saare fields \`private final\` hon, aur koi setter na ho
- Constructor me mutable inputs ki **defensive copy** (\`List.copyOf(items)\`) banayein
- Getter me bhi internal mutable object ki copy return karein

3. **Java 16+ Record (Transparent Data Carriers)**:
DTOs aur Value Objects ke liye boilerplate getters, constructor, \`equals\`, \`hashCode\`, aur \`toString\` likhne ki zaroorat nahi. \`public record Payment(String id, BigDecimal amount) {}\` likhte hi compiler final class aur canonical methods generate kar deta hai. Validation ke liye compact constructor likh sakte hain. Yaad rakhein Record implicitly \`java.lang.Record\` extend karta hai, isliye kisi aur class ko extend nahi kar sakta, par interfaces implement kar sakta hai.

4. **Java 17+ Sealed Classes + Java 21 Exhaustive Switch**:
Sealed interface (\`sealed interface Result permits Ok, Err\`) domain ko tightly bound karta hai ki kaunsi exact subtypes allowed hain (subtypes \`final\`, \`sealed\`, ya \`non-sealed\` hoti hain). Jab aap ispar Java 21 pattern matching \`switch\` likhte hain with \`when\` guards, compiler verify kar deta hai ki saare cases cover ho gaye — \`default\` branch ki zaroorat bhi nahi padti!`,
    englishInterview: `The equals and hashCode contract requires two objects considered equal by equals to always produce identical hashCode integers. Overriding only equals breaks HashMap and HashSet lookups because items land in different buckets, and accidentally declaring equals with a domain parameter type instead of Object creates an overload rather than an override. Mutating fields used in hashCode after insertion into a map also corrupts bucket lookup.

To design a truly immutable class in Java, declare the class final, mark all fields private and final, omit setters, and perform defensive copies of any mutable inputs or returned collections—such as using List.copyOf—so callers cannot mutate internal state indirectly.

Java 16 Records provide concise, shallowly immutable data carriers with automatic canonical constructors, accessor methods, equals, hashCode, and toString. Validation belongs inside a compact constructor, though defensive copying is still needed if wrapping mutable collections because Records remain shallowly immutable. Note that Records cannot extend other classes because they implicitly extend java.lang.Record.

Java 17 Sealed Classes and Interfaces restrict which classes may implement or extend a domain abstraction using permits. Combined with Java 21 switch pattern matching and record deconstruction, sealed hierarchies form algebraic data types where the compiler verifies exhaustiveness at compile time—eliminating fragile default fallback branches when a new state is added later.`,
    codeExample: `import java.math.BigDecimal;
import java.util.List;

public class RecordsAndSealedDomainDemo {
    public record OrderRequest(String orderId, List<String> items, BigDecimal total) {
        public OrderRequest {
            if (orderId == null || orderId.isBlank()) throw new IllegalArgumentException("orderId required");
            items = List.copyOf(items); // defensive immutable copy
        }
    }

    sealed interface PaymentResult permits Approved, Declined {}
    record Approved(String txId, BigDecimal amount) implements PaymentResult {}
    record Declined(int code, String reason) implements PaymentResult {}

    static String describe(PaymentResult result) {
        return switch (result) {
            case Approved(var tx, var amt) -> "PAID " + tx + " = " + amt;
            case Declined(int code, var r) when code >= 500 -> "RETRY (" + code + "): " + r;
            case Declined(int code, var r) -> "FAILED (" + code + "): " + r;
        };
    }

    public static void main(String[] args) {
        var req = new OrderRequest("ORD-99", List.of("Book", "Pen"), new BigDecimal("499.00"));
        PaymentResult r1 = new Approved("TX-101", req.total());
        PaymentResult r2 = new Declined(503, "Gateway timeout");

        // Input: OrderRequest ORD-99 + Approved TX-101 + Declined 503
        System.out.println("Items count: " + req.items().size());
        System.out.println(describe(r1));
        System.out.println(describe(r2));
        // Output:
        // Items count: 2
        // PAID TX-101 = 499.00
        // RETRY (503): Gateway timeout
    }
}`,
    diagramImage: `${IMG_BASE}java-02-oop-solid-records.svg`,
    diagramCaption:
      'equals/hashCode contract traps, immutable Record design, and Sealed Class exhaustive switch pattern matching',
    tags: ['java', 'oop', 'equals-hashcode', 'records', 'sealed-classes'],
    updatedAt: '2026-11-29',
    createdAt: 1764214900000,
  },
  {
    id: 'blog-java-03-collections-hashmap',
    title: '03. Java Collections Internals: HashMap 8+ Treeify, ConcurrentHashMap & Fail-Fast',
    course: 'Java',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Look inside Java 8+ HashMap bucket treeification (linked list to Red-Black tree), ConcurrentHashMap CAS + bucket locking, ArrayList vs LinkedList CPU cache reality, and Fail-Fast vs Fail-Safe iterators.',
    theoryDefinition:
      'Java Collections balance asymptotic lookup speed, memory overhead, and thread safety: HashMap maps keys via bit-spread hashing and Java 8+ Red-Black treeification against collision attacks, whereas ConcurrentHashMap uses lock-free reads and bucket-level CAS synchronization.',
    hinglishContent: `Agar aap se senior Java interview me sirf ek internal data structure poochha jaye, to 80% chance hai ki wo **HashMap internals (Java 8+)** aur **ConcurrentHashMap** hi hoga! Upar diagram me dono ka exact flow diya gaya hai.

1. **Java 8+ HashMap kaise kaam karta hai?**:
Default capacity **16** hoti hai aur load factor **0.75** (threshold = 12 entries hone par array 2x resize hota hai). Jab aap \`map.put(key, val)\` call karte hain:
- Pehle \`hashCode()\` ko right-shift XOR (\`h ^ (h >>> 16)\`) se spread kiya jata hai taaki high bits bhi index calculation \`(n - 1) & hash\` me help karein.
- Agar bucket khali hai to node place ho jata hai. Agar collision hai to \`equals()\` se key check hoti hai; match na ho to node Linked List me judta hai.
- **Java 8 Treeify Optimization**: Pehle Java 7 me worst-case collision O(n) ho jata tha (DoS attack risk). Java 8 se agar ek hi bucket me **8 se zyada nodes** aa jayein (\`TREEIFY_THRESHOLD = 8\`) AUR total table capacity kam se kam **64** ho, to wo Linked List automatically ek **Red-Black Tree** me convert ho jati hai! Isse worst-case lookup O(n) se **O(log n)** ho jata hai. Jab elements hatke **6** se kam reh jate hain (\`UNTREEIFY_THRESHOLD = 6\`), wapas Linked List ban jati hai. Note: Java 8 me resize ke dauran tail-insertion hota hai, isliye Java 7 wala infinite loop bug ab nahi hota (par HashMap phir bhi thread-unsafe hai).

2. **ConcurrentHashMap (Java 8+ Architecture)**:
Java 7 me \`Segment\` locks (16 segments) use hote the. Java 8 me Segments hata diye gaye! Ab poora map ek node array hai jahan:
- Khali bucket me insert **CAS (Compare-And-Swap)** se lock-free hota hai.
- Collision par sirf us **ek bucket ke head node par \`synchronized\`** lock lagta hai — poora map block nahi hota!
- \`get()\` reads completely lock-free hote hain kyunki Node ki \`val\` aur \`next\` fields \`volatile\` hain.
- **Important Rules**: \`ConcurrentHashMap\` me \`null\` key ya \`null\` value **strictly forbidden** hai (kyunki multi-threaded environment me \`get(k) == null\` ka matlab missing key hai ya null value, \`containsKey\` check ke beech race condition ho jayegi). \`computeIfAbsent\` ke andar kabhi usi map ko mutate na karein warna recursive update deadlock ya exception aa sakta hai.

3. **ArrayList vs LinkedList & Fail-Fast vs Fail-Safe**:
Real hardware par **ArrayList almost hamesha LinkedList se fast hota hai** (even middle inserts ke alawa queue/deque ke liye bhi \`ArrayDeque\` better hai) kyunki contiguous array CPU cache-line friendly hota hai aur node pointer overhead nahi hota. **Fail-Fast** iterators (\`ArrayList\`, \`HashMap\`) \`modCount\` check karke loop ke beech modification par \`ConcurrentModificationException\` throw karte hain — safely remove karne ke liye \`list.removeIf()\` ya \`Iterator.remove()\` use karein. **Fail-Safe** collections (\`CopyOnWriteArrayList\`, \`ConcurrentHashMap\`) snapshot ya weakly-consistent views par iterate karti hain.`,
    englishInterview: `Java 8 redesigned HashMap to protect against worst-case O(n) hash-collision degradation. HashMap starts with a default capacity of 16 and load factor of 0.75, spreading bits via h ^ (h >>> 16) before indexing with (n - 1) & hash. When a single bucket exceeds TREEIFY_THRESHOLD (8) and the table capacity is at least 64, that bucket converts from a singly linked list into a balanced Red-Black tree, reducing worst-case lookup from O(n) to O(log n). Below six entries, it untreeifies back into a list.

ConcurrentHashMap in Java 8 dropped Java 7 fixed segments in favor of per-bucket concurrency: empty bucket writes use atomic Compare-And-Swap (CAS), while collisions synchronize only on the bucket head node. Reads remain lock-free because Node value and next references are volatile. Unlike HashMap, ConcurrentHashMap forbids null keys and values to avoid ambiguity between absent mappings and null values during concurrent reads, and its iterators are weakly consistent rather than throwing ConcurrentModificationException.

For general lists, ArrayList outperforms LinkedList because contiguous backing arrays enjoy CPU cache locality and avoid per-node object memory overhead; for queues, ArrayDeque is preferred over LinkedList. Standard collection iterators are fail-fast via modCount checks, so structural mutations during iteration must use Iterator.remove or Collection.removeIf, whereas concurrent collections like CopyOnWriteArrayList offer fail-safe snapshot iteration suited for read-mostly workloads.`,
    codeExample: `import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

public class CollectionsInternalsDemo {
    public static void main(String[] args) {
        List<String> tasks = new ArrayList<>(List.of("build", "skip-lint", "test", "skip-old"));
        // Safe removal without ConcurrentModificationException
        tasks.removeIf(t -> t.startsWith("skip-"));

        ConcurrentHashMap<String, Integer> hits = new ConcurrentHashMap<>();
        List.of("/api/users", "/api/orders", "/api/users")
            .forEach(path -> hits.merge(path, 1, Integer::sum));

        // Input: tasks=[build, skip-lint, test, skip-old], hits=[/api/users, /api/orders, /api/users]
        System.out.println("Remaining tasks: " + tasks);
        System.out.println("Users hits: " + hits.get("/api/users") + ", Orders hits: " + hits.get("/api/orders"));
        // Output:
        // Remaining tasks: [build, test]
        // Users hits: 2, Orders hits: 1
    }
}`,
    diagramImage: `${IMG_BASE}java-03-collections-hashmap.svg`,
    diagramCaption:
      'Java 8+ HashMap treeification thresholds, ConcurrentHashMap CAS/node locking, and Fail-Fast vs Fail-Safe iterators',
    tags: ['java', 'collections', 'hashmap', 'concurrenthashmap', 'fail-fast'],
    updatedAt: '2026-11-29',
    createdAt: 1764214800000,
  },
  {
    id: 'blog-java-04-generics-exceptions-tryres',
    title: '04. Generics (PECS Wildcards), Checked vs Unchecked Exceptions & Try-With-Resources',
    course: 'Java',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Master Generics invariance, Type Erasure, Joshua Bloch PECS rule (? extends vs ? super), Checked vs Unchecked exception design, and Try-With-Resources suppressed exceptions.',
    theoryDefinition:
      'Java Generics provide compile-time type safety via invariant type parameters erased to bounds at runtime, while bounded wildcards follow PECS (Producer Extends, Consumer Super) for variance; Try-With-Resources deterministically closes AutoCloseable handles and preserves primary faults over suppressed cleanup errors.',
    hinglishContent: `Java me **Generics wildcards (PECS)** aur **Exception handling + Try-With-Resources** aise topics hain jahan developers syntax to likh lete hain par interview me "kyun?" poochhne par phas jate hain.

1. **Generics Invariance & Type Erasure**:
Arrays Java me covariant hote hain (\`Integer[]\` ko \`Number[]\` me assign kar sakte hain, jo runtime par \`ArrayStoreException\` de sakta hai), lekin **Generics invariant** hote hain! Iska matlab \`List<Integer>\` kisi bhi tarah \`List<Number>\` ki subtype nahi hai. Compile time ke baad **Type Erasure** chalti hai — JVM runtime par \`List<String>\` aur \`List<Integer>\` dono sirf raw \`List\` hote hain, compiler zaroori casts aur **bridge methods** khud insert karta hai. Isiliye aap \`new T()\` ya \`instanceof List<String>\` runtime par nahi likh sakte.

2. **PECS Rule (Producer Extends, Consumer Super)**:
Jab aapko generic API flexible banani ho, Joshua Bloch ka PECS rule yaad rakhein:
- **Producer Extends (\`List<? extends Number>\`)**: Jab collection aapko values **de rahi (read/produce)** ho. Isme aap \`Number\` read kar sakte hain (\`Double\`, \`Integer\` sab isme aa sakte hain), par isme kuch \`add()\` nahi kar sakte (except \`null\`) kyunki exact subtype unknown hai.
- **Consumer Super (\`List<? super Integer>\`)**: Jab collection aapki values **le rahi (write/consume)** ho. Isme aap safely \`Integer\` ya uski subtypes add kar sakte hain (\`List<Number>\`, \`List<Object>\`), par read karte waqt sirf \`Object\` milega. Exact example \`Collections.copy(dest, src)\` hai: \`src\` produces (\`? extends T\`) aur \`dest\` consumes (\`? super T\`).

3. **Checked vs Unchecked Exceptions**:
\`Throwable\` ke do branches hain: **Error** (\`OutOfMemoryError\`, \`StackOverflowError\` — fatal JVM issues, inhe kabhi catch na karein) aur **Exception**.
- **Checked Exceptions** (\`IOException\`, \`SQLException\`): Compiler force karta hai \`try-catch\` ya \`throws\` likhne ko. Inhe recoverable caller errors ke liye rakhein, par functional Streams ke andar checked exceptions clumsy ho jati hain — modern libraries (Spring) JDBC exceptions ko runtime \`DataAccessException\` me wrap karti hain.
- **Unchecked Exceptions** (\`RuntimeException\`): Programming bugs ya domain invariant violations (\`IllegalArgumentException\`, \`OrderNotFoundException\`). Hamesha original root cause preserve karein: \`throw new ServiceException("msg", cause)\`.

4. **Try-With-Resources & Suppressed Exceptions**:
Purane \`try-finally\` block me agar \`try\` me error aaya aur \`finally\` ke \`close()\` me bhi exception aa gaya, to original \`try\` wala exception gayab (mask) ho jata tha! Java 7+ **Try-With-Resources** (\`AutoCloseable\`) resources ko reverse declaration order me close karta hai, primary \`try\` exception ko preserve rakhta hai, aur \`close()\` ke failure ko \`ex.getSuppressed()\` array me attach kar deta hai.`,
    englishInterview: `Java Generics are invariant: even though Integer extends Number, List<Integer> is not a subtype of List<Number>. Generic type arguments undergo Type Erasure during compilation, leaving raw types plus compiler-inserted casts and bridge methods in bytecode, which explains why runtime checks like new T() or instanceof List<String> are disallowed.

To build flexible generic APIs, I follow the PECS mnemonic: Producer Extends, Consumer Super. Use ? extends T when a collection only produces elements to read, guaranteeing every element is at least a T while safely blocking unsafe writes. Use ? super T when a structure consumes elements of type T, ensuring any superclass container such as List<Number> or List<Object> can safely accept writes of Integer.

Java separates unrecoverable JVM Errors from Exceptions. Checked exceptions enforce explicit caller handling for recoverable I/O or boundary contracts, whereas RuntimeExceptions model domain failures or programming bugs without polluting signatures or Stream lambdas. When rethrowing at architectural boundaries, I translate checked exceptions into domain runtime exceptions while preserving the original cause.

Finally, Try-With-Resources manages AutoCloseable handles deterministically in reverse declaration order. Unlike manual try-finally blocks where a close failure silently masks the original exception, Try-With-Resources retains the primary exception and attaches cleanup errors via getSuppressed(), ensuring no diagnostic root cause is lost in production logs.`,
    codeExample: `import java.util.*;

public class GenericsPecsAndAutoCloseDemo {
    static double sumNumbers(List<? extends Number> producer) {
        double total = 0;
        for (Number n : producer) total += n.doubleValue();
        return total;
    }

    static void addDefaults(List<? super Integer> consumer) {
        consumer.add(10);
        consumer.add(20);
    }

    static class MockConn implements AutoCloseable {
        @Override public void close() { throw new IllegalStateException("close failed"); }
    }

    public static void main(String[] args) {
        List<Number> target = new ArrayList<>(List.of(1.5));
        addDefaults(target);
        double sum = sumNumbers(target);

        String exceptionSummary = "";
        try (var c = new MockConn()) {
            throw new IllegalArgumentException("query failed");
        } catch (Exception ex) {
            exceptionSummary = ex.getMessage() + " | suppressed=" + ex.getSuppressed()[0].getMessage();
        }

        // Input: target=[1.5] + addDefaults(10, 20), MockConn throwing inside try & close
        System.out.println("PECS sum: " + sum);
        System.out.println("Primary & Suppressed: " + exceptionSummary);
        // Output:
        // PECS sum: 31.5
        // Primary & Suppressed: query failed | suppressed=close failed
    }
}`,
    diagramImage: `${IMG_BASE}java-04-generics-exceptions-tryres.svg`,
    diagramCaption:
      'Generics invariance vs PECS wildcards, Throwable hierarchy, and Try-With-Resources suppressed exception preservation',
    tags: ['java', 'generics', 'pecs', 'exceptions', 'try-with-resources'],
    updatedAt: '2026-11-29',
    createdAt: 1764214700000,
  },
  {
    id: 'blog-java-05-streams-lambda-optional',
    title: '05. Functional Java 8-21: Streams Pipeline, Collectors, Parallel Traps & Optional',
    course: 'Java',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Write clean functional Java using lazy Streams, map vs flatMap, Collectors.groupingBy/teeing, Java 16 toList(), Parallel Stream ForkJoinPool traps, and proper Optional idioms.',
    theoryDefinition:
      'Java Streams form lazy, single-use declarative transformation pipelines evaluated element-by-element only upon invoking a terminal operation, while Optional<T> explicitly models potentially absent return values to eliminate ad-hoc null checks.',
    hinglishContent: `Java 8 se lekar Java 21 tak **Streams API, Lambdas aur Optional** har coding round aur design discussion ka core part ban chuke hain. Lekin inke kuch subtle traps hain jo production me outage tak kara dete hain — chaliye diagram ke saath samajhte hain.

1. **Lazy Stream Pipeline (Source -> Intermediate -> Terminal)**:
Stream koi data structure store nahi karti; wo sirf pipeline blueprint hoti hai. Intermediate operations jaise \`filter()\`, \`map()\`, \`flatMap()\`, \`sorted()\` **100% lazy** hote hain — jab tak aap terminal operation (\`toList()\`, \`collect()\`, \`count()\`, \`findFirst()\`) call nahi karte, kuch execute nahi hota! Aur execute hone par elements **vertically (ek-ek karke poori chain se)** guzarte hain, isliye \`limit(3)\` milte hi baaki elements process hi nahi hote (short-circuiting).
- **\`map()\` vs \`flatMap()\`**: \`map\` 1-to-1 transform karta hai (\`Order -> List<Item>\`), jabki \`flatMap\` nested streams ko flatten karke single stream banata hai (\`Order -> Stream<Item>\`).
- **Java 16+ \`.toList()\` vs \`Collectors.toList()\`**: \`stream.toList()\` **unmodifiable list** deta hai aur short likha jata hai, jabki \`Collectors.toList()\` mutable \`ArrayList\` deta hai.

2. **Powerful Collectors (\`groupingBy\`, \`partitioningBy\`, \`toMap\`, \`teeing\`)**:
\`Collectors.toMap(k, v)\` use karte waqt agar duplicate key aa gayi to \`IllegalStateException\` throw hota hai — hamesha merge function pass karein: \`(oldVal, newVal) -> newVal\`. Multi-summary ek hi pass me chahiye? Java 12 ka \`Collectors.teeing()\` ek hi stream pass me do collectors chala kar result merge kar deta hai!

3. **Parallel Stream Trap (Interview Favorite!)**:
Kai developers lagate hain ki \`.parallelStream()\` hamesha fast hoga — **GALAT!** Saare parallel streams JVM ki ek single shared **\`ForkJoinPool.commonPool()\`** use karte hain (size = CPU cores - 1). Agar aapne parallelStream ke andar koi HTTP call, DB query ya blocking I/O daal di, to aap JVM ke saare CPU threads block kar denge aur baaki features starve ho jayenge! LinkedList ya small lists (<10k items) par splitting aur boxing overhead isse ulta slow kar deta hai. Parallel stream sirf CPU-bound math on large splittable arrays/primitives (\`IntStream\`) ke liye use karein.

4. **Optional Rules (Return Types Only!)**:
- Kabhi bhi \`Optional\` ko class field, method parameter ya \`Map\` value mat banaiye (serialization issues aur memory overhead). Sirf **return types** ke liye use karein, aur empty collection ke liye \`List.of()\` return karein, \`Optional<List<T>>\` nahi.
- **\`orElse(fn())\` vs \`orElseGet(() -> fn())\` Trap**: \`orElse()\` **EAGER** hai — value present hone par bhi \`fn()\` execute ho jayega! Hamesha expensive fallback ke liye lazy \`orElseGet()\` use karein.`,
    englishInterview: `A Java Stream is a single-use, lazy pipeline consisting of a source, zero or more lazy intermediate operations such as filter, map, and flatMap, and a terminal operation like toList, collect, or findFirst. Because intermediate steps are evaluated lazily per element rather than materializing intermediate collections, short-circuiting operations like limit or findFirst avoid unnecessary work.

Between map and flatMap, map applies a one-to-one transformation whereas flatMap unwraps nested streams into a flat sequence. Since Java 16, stream.toList() returns an unmodifiable list concisely, while Collectors.toMap requires a merge binary operator whenever duplicate keys are possible. For multi-metric aggregations in one traversal, Collectors.teeing combines two downstream collectors cleanly.

I am very cautious with parallelStream because all parallel streams share the global ForkJoinPool.commonPool. Running blocking database or HTTP calls inside a parallel stream starves unrelated JVM tasks, and small collections or LinkedLists suffer from splitting overhead. I restrict parallel streams strictly to pure CPU-intensive transformations over large splittable arrays or primitive streams, using Virtual Threads or CompletableFuture for concurrent I/O instead.

For Optional, it belongs strictly as a return type rather than a DTO field or method parameter, and empty collections should return empty lists instead. Crucially, orElse eagerly evaluates its fallback argument even when a value is present, so non-trivial fallbacks or queries must always use the lazy Supplier overload orElseGet.`,
    codeExample: `import java.util.*;
import java.util.stream.Collectors;

public class StreamsAndOptionalDemo {
    record Tx(String dept, int amount) {}

    public static void main(String[] args) {
        List<Tx> txs = List.of(new Tx("ENG", 120), new Tx("OPS", 80), new Tx("ENG", 180));

        Map<String, Integer> totalsByDept = txs.stream()
            .collect(Collectors.groupingBy(Tx::dept, Collectors.summingInt(Tx::amount)));

        Optional<String> found = Optional.of("alice@corp.io");
        String domain = found
            .map(email -> email.substring(email.indexOf('@') + 1))
            .orElseGet(() -> "unknown"); // lazy fallback, only invoked if empty

        // Input: [Tx(ENG,120), Tx(OPS,80), Tx(ENG,180)], email="alice@corp.io"
        System.out.println("Dept totals: " + totalsByDept);
        System.out.println("Domain: " + domain);
        // Output:
        // Dept totals: {OPS=80, ENG=300}
        // Domain: corp.io
    }
}`,
    diagramImage: `${IMG_BASE}java-05-streams-lambda-optional.svg`,
    diagramCaption:
      'Lazy Stream vertical execution pipeline, ForkJoinPool parallel traps, and orElse vs orElseGet Optional idioms',
    tags: ['java', 'streams', 'collectors', 'parallel-stream', 'optional'],
    updatedAt: '2026-11-29',
    createdAt: 1764214600000,
  },
];
