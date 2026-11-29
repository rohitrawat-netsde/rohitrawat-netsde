import type { BlogPost } from './blogsPortal';

const IMG_BASE = `${import.meta.env.BASE_URL}images/`;

export const JAVA_ADVANCED_BLOGS: BlogPost[] = [
  {
    id: 'blog-java-06-jmm-locks-completablefuture',
    title: '06. Concurrency & JMM: volatile happens-before, synchronized/Locks & CompletableFuture',
    course: 'Java',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Understand Java Memory Model (JMM) happens-before guarantees, why volatile is not atomic, synchronized vs ReentrantLock/StampedLock, bounded ThreadPools, and CompletableFuture fan-out.',
    theoryDefinition:
      'The Java Memory Model (JMM) defines happens-before memory visibility and instruction-reordering guarantees across threads via volatile writes, monitor locks, and atomic primitives, while CompletableFuture composes non-blocking asynchronous dependency graphs.',
    hinglishContent: `Multithreading me sabse bada confusion yeh rehta hai ki "mera code single machine par to chal raha tha, production me race condition kaise aa gayi?". Iska jawab **Java Memory Model (JMM)**, CPU caches aur instruction reordering me chhupa hai.

1. **\`volatile\` kya guarantee deta hai aur kya NAHI?**:
CPU performance ke liye variables ko core-local L1/L2 cache me rakhta hai aur compiler instructions reorder kar sakta hai. Jab aap field ko \`volatile\` mark karte hain, JMM do guarantees deta hai: **Visibility** (ek thread ki write turant main memory se doosre threads ko dikhegi — happens-before) aur **Memory Barrier** (reordering prevent hoti hai, jo Double-Checked Locking Singleton me zaroori hai). Lekin **\`volatile\` Atomicity nahi deta!** Agar 2 threads \`volatile count++\` chalayein (read -> add -> write), updates lost ho jayenge. Counter ke liye \`AtomicInteger\` / \`LongAdder\` (CAS) ya lock use karein.

2. **\`synchronized\` vs \`ReentrantLock\` vs \`StampedLock\`**:
- **\`synchronized\`**: Intrinsic JVM monitor lock; automatic acquire/release, modern JVM me biased/lightweight optimizations, ab kaafi fast hai.
- **\`ReentrantLock\`**: Jab aapko \`tryLock(timeout)\`, \`lockInterruptibly()\`, fair queueing, ya multiple \`Condition\` queues chahiyein tab use karein. \`finally\` block me \`unlock()\` compulsory hai. (Java 21 Virtual Threads me I/O blocks ke aas-paas \`synchronized\` ki jagah \`ReentrantLock\` prefer karte hain taaki pinning na ho).
- **\`ReadWriteLock\` / \`StampedLock\`**: Read-heavy caches ke liye best — multiple readers parallel chal sakte hain, aur \`StampedLock\` lock-free optimistic reading bhi deta hai.

3. **ThreadPool & Deadlock Production Guardrails**:
Production me kabhi \`Executors.newFixedThreadPool()\` blind mat use karein kyunki usme \`LinkedBlockingQueue\` unbounded (\`Integer.MAX_VALUE\`) hoti hai — traffic spike par Heap OOM ho jayega! Hamesha explicit \`ThreadPoolExecutor\` bounded queue aur \`CallerRunsPolicy\` backpressure ke saath banayein. Deadlock avoid karne ke liye multi-resource locks hamesha fixed global ID order me acquire karein.

4. **\`CompletableFuture\` Non-Blocking Fan-Out**:
Do independent APIs ko parallel call karna ho to \`supplyAsync(() -> callA(), customIoPool)\` aur \`thenCombine\` use karein. Yaad rakhein **hamesha apna bounded Executor pass karein**, warna \`CompletableFuture\` default \`ForkJoinPool.commonPool()\` use kar lega! \`thenApply\` synchronous transform (T -> U) ke liye hai, aur \`thenCompose\` async chaining (T -> CF<U>, like flatMap) ke liye. Hamesha \`.orTimeout(2, SECONDS)\` aur \`.exceptionally()\` lagayein.`,
    englishInterview: `The Java Memory Model defines happens-before rules that govern when writes by one thread become visible to another despite CPU core caching and instruction reordering. Declaring a field volatile guarantees visibility and inserts memory barriers that prohibit unsafe reordering—making it mandatory for safe double-checked locking—but it does NOT provide atomicity for compound operations like count++. Compound atomic updates require Atomic classes using CPU Compare-And-Swap, LongAdder for high contention, or explicit locking.

Between intrinsic synchronized blocks and ReentrantLock, synchronized is concise and guarantees automatic lock release, whereas ReentrantLock adds timed tryLock acquisition, interruptible waiting, and Condition variables, and avoids carrier-thread pinning in Java 21 virtual threads. For read-mostly data, ReadWriteLock or StampedLock optimistic reads reduce contention.

In production thread pools, I avoid Executors.newFixedThreadPool or newCachedThreadPool because unbounded queues risk OutOfMemoryError and unbounded thread creation exhausts OS threads. Instead, I configure bounded ThreadPoolExecutor instances with explicit rejection policies like CallerRunsPolicy, and enforce global lock ordering by ID to prevent deadlocks.

For asynchronous composition, CompletableFuture pipelines separate synchronous mapping (thenApply) from asynchronous flattening (thenCompose) and parallel joining (thenCombine / allOf). Crucially, I supply a dedicated executor to *Async methods instead of relying on ForkJoinPool.commonPool, and attach orTimeout plus exceptionally handlers so downstream latency cannot hang request threads.`,
    codeExample: `import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

public class ConcurrencyAndFutureDemo {
    public static void main(String[] args) throws Exception {
        AtomicInteger safeCounter = new AtomicInteger(0);
        ExecutorService ioPool = Executors.newFixedThreadPool(2);

        try {
            CompletableFuture<String> userF = CompletableFuture.supplyAsync(() -> {
                safeCounter.incrementAndGet();
                return "User#42";
            }, ioPool);

            CompletableFuture<Integer> scoreF = CompletableFuture.supplyAsync(() -> {
                safeCounter.incrementAndGet();
                return 950;
            }, ioPool);

            String summary = userF
                .thenCombine(scoreF, (u, s) -> u + " -> score=" + s)
                .orTimeout(2, TimeUnit.SECONDS)
                .exceptionally(ex -> "fallback")
                .get();

            // Input: parallel async fetch userF("User#42") + scoreF(950) incrementing AtomicInteger
            System.out.println("Combined: " + summary + ", AtomicCount: " + safeCounter.get());
            // Output:
            // Combined: User#42 -> score=950, AtomicCount: 2
        } finally {
            ioPool.shutdown();
        }
    }
}`,
    diagramImage: `${IMG_BASE}java-06-jmm-locks-completablefuture.svg`,
    diagramCaption:
      'JMM volatile happens-before vs atomicity, bounded ThreadPoolExecutor backpressure, and CompletableFuture async DAG',
    tags: ['java', 'concurrency', 'jmm', 'volatile', 'completablefuture'],
    updatedAt: '2026-11-29',
    createdAt: 1764214500000,
  },
  {
    id: 'blog-java-07-virtual-threads-loom',
    title: '07. Java 21+ Project Loom: Virtual Threads, Pinning Trap & Structured Concurrency',
    course: 'Java',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Scale Java 21+ microservices to 100k+ concurrent blocking I/O calls with Project Loom Virtual Threads, avoid synchronized carrier pinning and ThreadLocal bloat, and throttle DB calls with Semaphores.',
    theoryDefinition:
      'Project Loom Virtual Threads (standardized in Java 21, JEP 444) are lightweight JVM-scheduled M:N user-mode threads mounted on ForkJoinPool OS carrier threads that transparently yield on blocking I/O without occupying OS kernel stacks.',
    hinglishContent: `Java 21 (LTS) ka sabse game-changing feature hai **Project Loom (Virtual Threads)**! Pehle high-concurrency ke liye developers ko Spring WebFlux / Reactive programming ki complex callbacks likhni padti thin kyunki har OS platform thread ~1-2 MB native stack khata hai aur 5,000+ threads par server crash ya slow ho jata hai. Virtual Threads aapko **simple synchronous code likhne par bhi async-level I/O scale** dete hain!

1. **Platform Thread vs Virtual Thread (M:N Scheduling)**:
- **Platform Thread**: 1-to-1 OS kernel thread wrapper hota hai. Jab ye DB query ya HTTP call par block hota hai, poora OS thread idle baitha rehta hai.
- **Virtual Thread**: JVM manage karti hai (Heap par tiny continuation object — sirf kuch KB!). Hazaron virtual threads thode se **Carrier Threads** (CPU cores ke barabar \`ForkJoinPool\`) par mount hote hain. Jaise hi virtual thread blocking I/O (\`Socket\`, \`HttpClient\`, JDBC socket read) par rukta hai, JVM uska stack Heap par freeze karke **unmount** kar deti hai, aur carrier thread turant kisi doosre virtual thread ko run karne lagta hai!

2. **DO NOT Pool Virtual Threads!**:
Classic mistake: log \`Executors.newFixedThreadPool\` ki tarah Virtual Threads ka pool banate hain. **Kabhi mat banaiye!** Virtual threads cheap hain — har task ke liye ek naya virtual thread banaiye: \`Executors.newVirtualThreadPerTaskExecutor()\`. Agar downstream DB sirf 50 concurrent connections handle kar sakti hai, to pool mat lagayein — **\`Semaphore(50)\`** se concurrency throttle karein!

3. **Java 21 Carrier Thread Pinning Trap & ThreadLocal Bloat**:
Do production pitfalls yaad rakhein:
- **Pinning (Java 21)**: Agar aapne \`synchronized { externalApiCall(); }\` ya native JNI frame ke andar blocking I/O ki, to virtual thread carrier OS thread se **pin** ho jata hai aur unmount nahi ho pata! Java 21 me iska fix hai: I/O wrapping locks ke liye **\`ReentrantLock\`** use karein (Note: Java 24 JEP 491 me JVM-level synchronized pinning fix aa gaya hai, par Java 21 LTS par \`ReentrantLock\` zaroori hai). Pinning check karne ke liye \`-Djdk.tracePinnedThreads=full\` ya JFR events dekhte hain.
- **ThreadLocal Memory Explosion**: 10 lakh virtual threads * heavy \`ThreadLocal\` (jaise SimpleDateFormat ya large buffers) = instant Heap OOM! Request context pass karne ke liye Java ke immutable **\`ScopedValue\`** (preview/finalizing) ya clean method parameters use karein.

4. **CPU-Bound vs I/O-Bound**:
Virtual threads sirf **I/O-bound** workloads (REST APIs, microservices, DB calls) ko scale karte hain; CPU-bound image processing ya crypto hashing abhi bhi CPU cores ki count se limited rahengi. Spring Boot 3.2+ me bas \`spring.threads.virtual.enabled=true\` enable karke Tomcat + @Async virtual threads par shift ho jata hai.`,
    englishInterview: `Standard Java platform threads wrap 1:1 OS threads costing around one megabyte of native stack each, which limits concurrency under heavy blocking I/O and historically pushed teams toward complex reactive frameworks. Java 21 Virtual Threads solve this via JVM-managed M:N scheduling: lightweight heap-stored continuations execute on a small ForkJoinPool of OS carrier threads and automatically unmount whenever performing blocking network or socket I/O, freeing the carrier thread for other tasks.

Because virtual threads are cheap, they must never be pooled; instead, spawn one per task using Executors.newVirtualThreadPerTaskExecutor(). To protect downstream databases or external APIs from overload without pooling threads, bound concurrency explicitly with a Semaphore or connection pool like HikariCP. Note also that virtual threads maximize throughput for I/O-bound workloads rather than CPU-bound computation.

In Java 21 production deployments, two critical pitfalls are carrier pinning and ThreadLocal bloat. Executing blocking I/O inside a synchronized block or native frame pins the virtual thread to its OS carrier thread in JDK 21 (addressed later in JDK 24 JEP 491), so critical sections guarding I/O should migrate to ReentrantLock and be audited using JFR pinning events. Additionally, storing large mutable objects in ThreadLocal across hundreds of thousands of virtual threads causes heap exhaustion; immutable ScopedValues or explicit context propagation are preferred. In Spring Boot 3.2+, enabling spring.threads.virtual.enabled=true switches web request handling cleanly.`,
    codeExample: `import java.util.concurrent.*;
import java.util.concurrent.locks.ReentrantLock;

public class VirtualThreadsLoomDemo {
    private static final ReentrantLock ioLock = new ReentrantLock(); // avoids JDK 21 pinning

    static String callDownstream(int id, Semaphore rateLimiter) throws InterruptedException {
        rateLimiter.acquire();
        try {
            ioLock.lock();
            try {
                Thread.sleep(10); // virtual thread cleanly unmounts carrier thread here
                return "ok-" + id + "(virtual=" + Thread.currentThread().isVirtual() + ")";
            } finally {
                ioLock.unlock();
            }
        } finally {
            rateLimiter.release();
        }
    }

    public static void main(String[] args) throws Exception {
        Semaphore dbGate = new Semaphore(2);
        try (var exec = Executors.newVirtualThreadPerTaskExecutor()) {
            var f1 = exec.submit(() -> callDownstream(1, dbGate));
            var f2 = exec.submit(() -> callDownstream(2, dbGate));

            // Input: 2 concurrent blocking I/O tasks on VirtualThreadPerTaskExecutor guarded by Semaphore(2)
            System.out.println(f1.get());
            System.out.println(f2.get());
            // Output:
            // ok-1(virtual=true)
            // ok-2(virtual=true)
        }
    }
}`,
    diagramImage: `${IMG_BASE}java-07-virtual-threads-loom.svg`,
    diagramCaption:
      'Project Loom Virtual Threads M:N carrier unmounting, synchronized pinning fix, and Semaphore throttling',
    tags: ['java', 'java-21', 'virtual-threads', 'project-loom', 'concurrency'],
    updatedAt: '2026-11-29',
    createdAt: 1764214400000,
  },
  {
    id: 'blog-java-08-jvm-gc-tuning',
    title: '08. JVM Garbage Collectors: G1GC vs Generational ZGC, Leaks & JFR Profiling',
    course: 'Java',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Compare G1GC region pauses vs Java 21 Generational ZGC sub-millisecond collection, tune container heap with MaxRAMPercentage, fix the top 4 Java memory leaks, and profile live JVMs with JFR.',
    theoryDefinition:
      'Modern JVM Garbage Collectors balance throughput, latency, and heap footprint using region-based evacuation (G1GC) or concurrent colored-pointer relocation (Generational ZGC), paired with Java Flight Recorder (JFR) and heap dumps for diagnosing memory retention leaks.',
    hinglishContent: `Senior backend interviews me jab production latency spikes (Stop-The-World pauses) ya \`OutOfMemoryError\` ki baat hoti hai, to aapko **G1GC, ZGC, container sizing aur JFR profiling** ka practical idea hona zaroori hai.

1. **G1GC (Garbage-First — Default JDK 9–21+)**:
G1GC poore Heap ko roughly 2048 equal-sized regions (Eden, Survivor, Old) me baant deta hai. Iska goal balanced throughput aur predictable pause times hain (\`-XX:MaxGCPauseMillis=200\`). Young GC ke alawa **Mixed GC** un Old regions ko pehle collect karta hai jinme sabse zyada garbage hota hai. **G1GC Trap**: Agar koi ek object region size ke 50% se bada hai, to wo **Humongous Object** ban kar seedha Old Gen me allocate hota hai aur fragmentation + frequent GC kara sakta hai!

2. **Generational ZGC (JDK 21+: \`-XX:+UseZGC -XX:+ZGenerational\`)**:
Agar aap trading platform, low-latency payment API, ya 32GB-200GB heap chala rahe hain jahan 200ms ka GC pause bhi unacceptable hai, to **Generational ZGC** use karein. Colored pointers aur Load Barriers ki madad se ZGC object relocation bhi **concurrently** (application threads chalte waqt) karta hai — STW pause time **< 1 millisecond** rehta hai chaahe heap 100GB ka kyun na ho! Trade-off bas itna hai ki concurrent barriers thoda zyada CPU overhead aur memory headroom maangte hain (Java 23 me Generational ZGC default mode ban gaya ZGC ka).

3. **Docker / Kubernetes Heap Trap**:
Container me purane \`-Xms/-Xmx\` hardcode karne ke bajaye **\`-XX:MaxRAMPercentage=75.0\`** use karein! JVM cgroups memory limit padh kar 75% Heap ko deta hai aur baaki 25% native Metaspace, Thread Stacks, Direct ByteBuffers aur OS overhead ke liye safe chhod deta hai (varna Kubernetes container ko **OOMKilled exit code 137** dekar maar dega!).

4. **Top 4 Java Memory Leaks & Diagnosis**:
GC sirf unreachable objects clean karta hai; logical retention leaks phir bhi OOM karate hain:
- Unbounded \`static Map\` / in-memory cache bina TTL/maxSize eviction ke
- ThreadPool threads me \`ThreadLocal.set()\` ke baad \`finally { remove(); }\` bhool jana
- Custom Set/Map key classes jahan \`equals/hashCode\` missing ho (duplicate keys accumulate hoti rehti hain)
- Unclosed \`InputStream\`, DB connections, ya static listener registrations.
Production me **\`-XX:+HeapDumpOnOutOfMemoryError\`** enable rakhein (Eclipse MAT se Dominator Tree dekhein) aur live zero-restart profiling ke liye **\`jcmd <pid> JFR.start duration=60s filename=app.jfr\`** (Java Flight Recorder — <1% overhead) chalayein.`,
    englishInterview: `The JVM defaults to G1GC in JDK 9 through 21+, partitioning the heap into roughly two thousand regions spanning Eden, Survivor, and Old generations. G1 prioritizes collecting Old regions with the most garbage during Mixed GCs to honor soft pause targets like MaxGCPauseMillis=200. However, allocations exceeding half a region become Humongous objects placed directly into Old Gen, increasing fragmentation risk.

For strict tail-latency SLAs or very large heaps, Java 21 Generational ZGC (-XX:+UseZGC -XX:+ZGenerational) uses colored pointers and load barriers to perform marking and compaction concurrently, keeping Stop-The-World pauses under one millisecond regardless of heap size at the cost of modest CPU overhead and memory headroom. For containerized microservices, I prefer -XX:MaxRAMPercentage=75.0 over fixed -Xmx so the JVM respects cgroup limits while leaving 25 percent headroom for Metaspace, thread stacks, and direct buffers to prevent Kubernetes OOMKills.

Garbage collection only reclaims unreachable objects, so logical leaks still trigger OutOfMemoryError through unbounded caches, ThreadLocals left uncleared in thread pools, missing equals/hashCode on map keys, or unclosed native handles. My diagnostic workflow enables -XX:+HeapDumpOnOutOfMemoryError for Eclipse MAT dominator analysis and uses Java Flight Recorder (jcmd JFR.start) or async-profiler flamegraphs for sub-1% overhead production allocation and CPU profiling.`,
    codeExample: `import java.util.*;

public class GcAndLeakPreventionDemo {
    static final ThreadLocal<StringBuilder> REQ_BUF = ThreadLocal.withInitial(StringBuilder::new);

    static <K, V> Map<K, V> boundedLruCache(int maxEntries) {
        return new LinkedHashMap<>(16, 0.75f, true) {
            @Override
            protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
                return size() > maxEntries; // prevents unbounded heap growth
            }
        };
    }

    public static void main(String[] args) {
        Map<String, String> cache = boundedLruCache(2);
        cache.put("k1", "A");
        cache.put("k2", "B");
        cache.put("k3", "C"); // evicts k1

        try {
            REQ_BUF.get().append("trace-id-77");
            // Input: bounded LRU cache(max=2) putting k1,k2,k3 + ThreadLocal trace buffer cleanup
            System.out.println("Cache keys (bounded): " + cache.keySet());
            System.out.println("ThreadLocal value: " + REQ_BUF.get());
        } finally {
            REQ_BUF.remove(); // prevents ThreadLocal leak on pooled worker threads
        }
        // Output:
        // Cache keys (bounded): [k2, k3]
        // ThreadLocal value: trace-id-77
    }
}`,
    diagramImage: `${IMG_BASE}java-08-jvm-gc-tuning.svg`,
    diagramCaption:
      'G1GC regions vs Generational ZGC sub-ms concurrency, container RAM sizing, and Heap Leak / JFR profiling toolkit',
    tags: ['java', 'gc', 'g1gc', 'zgc', 'jfr', 'memory-leak'],
    updatedAt: '2026-11-29',
    createdAt: 1764214300000,
  },
  {
    id: 'blog-java-09-jdbc-hikari-jpa',
    title: '09. Data Access: JDBC, HikariCP Pooling, JPA/Hibernate N+1 & Transaction Isolation',
    course: 'Java',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Size HikariCP connection pools scientifically, eliminate JPA/Hibernate N+1 queries without breaking Pagination, avoid Spring @Transactional self-invocation traps, and choose Optimistic vs Pessimistic locking.',
    theoryDefinition:
      'Production Java persistence relies on PreparedStatement batching and lean HikariCP pools sized to DB CPU/I/O limits, paired with JPA fetch-graph control, proxy-aware @Transactional boundaries, and optimistic (@Version) or pessimistic concurrency locks.',
    hinglishContent: `Java backend interviews ka sabse practical aur high-value section hai **Database Performance — JDBC, HikariCP, Hibernate N+1 aur @Transactional traps**. Code compile ho jata hai, tests pass ho jate hain, lekin production traffic aate hi DB connections exhaust ho jate hain — aaiye samjhein kyun!

1. **JDBC & HikariCP Pool Sizing Myth**:
JDBC me hamesha **\`PreparedStatement\`** use karein taaki SQL pre-compile ho aur SQL Injection bilkul impossible ho. Ab HikariCP connection pool ki baat: developers sochte hain \`maximum-pool-size = 200\` rakhne se app fast hogi — **bilkul ulta hota hai!** Zyada DB connections matlab Postgres/MySQL server par heavy context-switching aur lock contention. HikariCP ki proven formula hai: **\`connections = (core_count * 2) + effective_spindle_count\`** (zyadatar microservices me **10 se 20** optimal hota hai!). Always \`maxLifetime\` DB ke \`wait_timeout\` se kam rakhein aur dev/staging me \`leakDetectionThreshold=2000\` on rakhein.

2. **JPA / Hibernate N+1 Problem aur Pagination Trap**:
Maan lijiye \`Order\` ke paas lazy \`List<OrderItem>\` hai. Aapne 100 Orders fetch kiye (**1 SQL query**), aur phir loop me \`order.getItems()\` call kiya — Hibernate chupke se **100 extra queries** maar dega! Ise **N+1 problem** kehte hain.
- **Fix 1**: JPQL \`JOIN FETCH\` ya Spring Data \`@EntityGraph(attributePaths = "items")\` — ek single SQL JOIN me data aata hai.
- **Dangerous Trap (\`JOIN FETCH\` + \`Pageable\`)**: Agar aap collection par \`JOIN FETCH\` ke saath \`Pageable\` pagination lagayein, to Hibernate warning dekar (\`HHH90003004\`) **poora database table memory me load** karke JVM Heap me paginate karega! Iske liye pehle sirf page ke Order IDs fetch karein, phir \`WHERE id IN (:ids)\` ya **\`@BatchSize(size = 50)\`** se children load karein, ya read-only APIs ke liye direct **DTO Projections** use karein.

3. **Spring \`@Transactional\` Proxy Traps**:
- **Self-Invocation**: Agar ek hi class ka \`methodA()\` \`this.methodB()\` call kare jisp par \`@Transactional\` laga hai, to Spring AOP proxy bypass ho jata hai aur transaction start hi nahi hota!
- **Rollback Rule**: By default \`@Transactional\` sirf **\`RuntimeException\` aur \`Error\`** par rollback karta hai, checked exceptions par NAHI (agar chahiye to \`rollbackFor = Exception.class\` likhein).
- **OSIV & Network Calls**: Production me \`spring.jpa.open-in-view=false\` set karein aur external HTTP/Kafka calls kabhi DB transaction ke andar mat rakhein warna DB connection faltu hold rehta hai! High-contention inventory par \`PESSIMISTIC_WRITE\` aur normal edits par \`@Version\` optimistic locking use karein.`,
    englishInterview: `At the JDBC layer, PreparedStatement prevents SQL injection and enables query-plan reuse, while HikariCP manages pooled database connections. Contrary to intuition, configuring hundreds of connections degrades database throughput via context switching and lock contention; the HikariCP sizing guideline of (core_count * 2) + disk_spindles keeps most microservice pools around 10 to 20 connections, paired with maxLifetime strictly below the database idle timeout and leakDetectionThreshold enabled in lower environments.

In JPA and Hibernate, the N+1 problem occurs when one query fetches N parent entities and lazy traversal triggers N separate child selects. While JOIN FETCH or @EntityGraph eliminates N+1 queries with a single join, combining collection JOIN FETCH with Spring Data Pageable pagination forces Hibernate to load entire result sets into JVM memory for in-memory pagination. Safe scalable fixes include two-step ID pagination plus IN-clause fetching, @BatchSize chunking, or direct read-only DTO projections, combined with disabling spring.jpa.open-in-view in production.

With Spring @Transactional, two classic pitfalls are internal self-invocation bypassing the AOP proxy and default rollback behavior ignoring checked exceptions unless rollbackFor is configured. I also keep remote HTTP calls strictly outside transaction boundaries to avoid pinning DB connections, choosing @Version optimistic locking for low-contention updates and PESSIMISTIC_WRITE row locks for strict inventory serialization.`,
    codeExample: `import java.util.*;

public class JpaNPlusOneAndLockDemo {
    record Order(long id, List<String> items) {}

    // Simulating @Version optimistic concurrency check
    static class Account {
        int balance, version;
        Account(int balance, int version) { this.balance = balance; this.version = version; }
        boolean debit(int amount, int expectedVersion) {
            if (this.version != expectedVersion || balance < amount) return false;
            this.balance -= amount;
            this.version++;
            return true;
        }
    }

    public static void main(String[] args) {
        // Simulating 2-step batched pagination: 1 query for page IDs + 1 query for items (2 queries vs N+1)
        List<Long> pageOrderIds = List.of(101L, 102L, 103L);
        Map<Long, List<String>> batchedItems = Map.of(
            101L, List.of("Mouse"),
            102L, List.of("Keyboard", "Pad"),
            103L, List.of("Monitor")
        );
        List<Order> page = pageOrderIds.stream().map(id -> new Order(id, batchedItems.get(id))).toList();

        Account acc = new Account(500, 1);
        boolean tx1 = acc.debit(100, 1); // succeeds -> version becomes 2
        boolean tx2 = acc.debit(50, 1);  // stale version=1 rejected!

        // Input: pageOrderIds=[101,102,103], Account(balance=500,v=1), tx1(v=1), tx2(stale v=1)
        System.out.println("Loaded orders in 2 queries: " + page.size());
        System.out.println("Optimistic tx1=" + tx1 + ", stale tx2=" + tx2 + ", final balance=" + acc.balance + ", v=" + acc.version);
        // Output:
        // Loaded orders in 2 queries: 3
        // Optimistic tx1=true, stale tx2=false, final balance=400, v=2
    }
}`,
    diagramImage: `${IMG_BASE}java-09-jdbc-hikari-jpa.svg`,
    diagramCaption:
      'HikariCP pool sizing, JPA N+1 vs JOIN FETCH pagination fixes, Spring @Transactional proxy traps, and locking strategies',
    tags: ['java', 'jdbc', 'hikaricp', 'jpa', 'hibernate', 'transactions'],
    updatedAt: '2026-11-29',
    createdAt: 1764214200000,
  },
  {
    id: 'blog-java-10-maven-junit5-spring',
    title: '10. Build, Testing (JUnit 5 + Mockito) & Modern Spring Boot / GraalVM Readiness',
    course: 'Java',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Finish strong with Maven vs Gradle dependency BOMs, fast layered testing using JUnit 5, Mockito and Testcontainers (no fake H2 traps), Spring Boot ProblemDetail + Security best practices, and AppCDS / GraalVM AOT.',
    theoryDefinition:
      'Modern enterprise Java delivery pairs deterministic wrapper builds (Maven/Gradle BOMs) and layered verification (JUnit 5 + Mockito + Testcontainers) with constructor-injected Spring Boot microservices, RFC 9457 ProblemDetail error contracts, and AppCDS/GraalVM startup optimizations.',
    hinglishContent: `Final topic me aate hain end-to-end production delivery par — **Build Tools (Maven/Gradle), Testing Pyramid (JUnit 5 + Mockito + Testcontainers), aur Modern Spring Boot + GraalVM / AOT readiness**. Interviewers dekhte hain ki kya aap code likhne ke saath use cleanly build, test aur deploy karna jaante hain!

1. **Maven Lifecycle & Gradle Wrapper**:
Maven fixed phases par chalta hai: **\`validate -> compile -> test -> package -> verify -> install\`** (hamesha \`./mvnw\` ya \`./gradlew\` wrapper commit karein taaki local aur CI exact same version par chalein). Version conflicts (dependency hell) resolve karne ke liye **\`<dependencyManagement>\` (BOM - Bill of Materials)** use hota hai. Gradle multi-module monorepos me incremental build cache aur Groovy/Kotlin DSL ki wajah se Maven se kaafi fast builds deta hai.

2. **Fast & Honest Testing Strategy (JUnit 5 + Mockito + Testcontainers)**:
Sabse badi mistake hai har chhoti test class par \`@SpringBootTest\` laga dena — poora application context bar-bar boot hone se CI 20 minute leta hai! Follow the Testing Pyramid:
- **Pure Unit Tests (ms me)**: Constructor injection use karein (never field \`@Autowired\`!) + \`@ExtendWith(MockitoExtension.class)\` + JUnit 5 \`@ParameterizedTest\`.
- **Slice Tests**: Controller validation/routing ke liye \`@WebMvcTest\`, repository SQL queries ke liye \`@DataJpaTest\`.
- **Real Integration Tests (Testcontainers)**: H2 in-memory DB me Postgres-specific JSONB queries, locks ya Flyway migrations silently pass ya false-fail ho jati hain! **Testcontainers** real Docker Postgres/Kafka spin up karta hai taaki aapka test 100% production behavior verify kare.

3. **Modern Spring Boot APIs & Cloud Readiness**:
- **Constructor Injection + Bean Validation (\`@Valid\`)**: Required dependencies \`final\` rehti hain aur bina Spring container ke unit test easy hota hai.
- **Global Error Handling (\`@RestControllerAdvice\` + RFC 9457 \`ProblemDetail\`)**: Spring Boot 3+ built-in \`ProblemDetail\` standard JSON error format deta hai — kabhi raw stack traces client ko leak na karein.
- **Security & Observability**: Stateless JWT / OAuth2 Resource Server \`SecurityFilterChain\`, Spring Boot Actuator \`/actuator/health/readiness\` & \`liveness\` probes, aur Micrometer OpenTelemetry tracing.
- **Startup Optimization (AppCDS vs GraalVM Native Image)**: Serverless/autoscaling ke liye **GraalVM Native Image** <100ms me start hota hai (dynamic reflection restrict karke build-time AOT compilation), jabki long-running APIs ke liye **Standard HotSpot JVM + AppCDS + Virtual Threads** peak JIT throughput me best rehta hai.`,
    englishInterview: `For reproducible builds, I rely on Maven or Gradle wrappers committed to source control alongside a centralized Bill of Materials (BOM) to keep transitive dependency versions aligned across modules. Gradle excels in large multi-module repositories thanks to incremental task caching, while Maven enforces a clean declarative lifecycle from validate and compile through test, package, and verify.

To keep test suites both fast and realistic, I structure tests as a pyramid enabled by constructor injection rather than field injection. Fast unit tests use JUnit 5 parameterized cases with Mockito mocks without booting a Spring context. Web routing and serialization are tested via @WebMvcTest slices, while end-to-end persistence and messaging contracts run against real databases and brokers in Testcontainers rather than H2, eliminating dialect discrepancies around constraints, migrations, and SQL locks.

In modern Spring Boot 3+ services, I expose validated DTO or Record boundaries with @Valid, standardize error payloads through @RestControllerAdvice returning RFC 9457 ProblemDetail responses, and configure stateless OAuth2/JWT Spring Security filter chains plus readiness/liveness Actuator probes. Finally, for cloud startup economics, AppCDS or Project Leyden caches accelerate standard HotSpot boots while preserving peak JIT throughput with Virtual Threads, whereas GraalVM Native Image targets scale-to-zero workloads needing sub-100ms cold starts.`,
    codeExample: `import java.util.Objects;

public class ConstructorDiAndTestingPatternDemo {
    interface DiscountPolicy { int percentOff(String tier); }

    static class PricingService {
        private final DiscountPolicy policy; // constructor DI -> easy JUnit/Mockito testing
        PricingService(DiscountPolicy policy) { this.policy = Objects.requireNonNull(policy); }

        int finalPrice(int basePrice, String tier) {
            if (basePrice < 0) throw new IllegalArgumentException("price < 0");
            int discount = policy.percentOff(tier);
            return basePrice - (basePrice * discount / 100);
        }
    }

    public static void main(String[] args) {
        DiscountPolicy mockPolicy = tier -> "PRO".equals(tier) ? 20 : 0;
        var service = new PricingService(mockPolicy);

        // Input: basePrice=1000, mock DiscountPolicy (PRO -> 20%, FREE -> 0%)
        System.out.println("PRO price: " + service.finalPrice(1000, "PRO"));
        System.out.println("FREE price: " + service.finalPrice(1000, "FREE"));
        // Output:
        // PRO price: 800
        // FREE price: 1000
    }
}`,
    diagramImage: `${IMG_BASE}java-10-maven-junit5-spring.svg`,
    diagramCaption:
      'Maven/Gradle BOMs, JUnit 5 + Mockito + Testcontainers pyramid, Spring Boot ProblemDetail, and AppCDS vs GraalVM',
    tags: ['java', 'maven', 'junit5', 'mockito', 'spring-boot', 'graalvm'],
    updatedAt: '2026-11-29',
    createdAt: 1764214100000,
  },
];
