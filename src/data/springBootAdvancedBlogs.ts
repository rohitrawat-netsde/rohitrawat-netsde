import type { BlogPost } from './blogsPortal';

const IMG_BASE = `${import.meta.env.BASE_URL}images/`;

export const SPRING_BOOT_ADVANCED_BLOGS: BlogPost[] = [
  {
    id: 'blog-springboot-06-security6-jwt-oauth2',
    title: '06. Spring Security 6: SecurityFilterChain Lambda DSL, Stateless JWT, CORS & Method Security',
    course: 'Spring Boot',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Configure Spring Security 6 cleanly without deprecated WebSecurityConfigurerAdapter, avoid double-registered JwtFilter traps, align CORS preflight ordering, enforce stateless JWT/OAuth2 Resource Server, and apply @PreAuthorize.',
    theoryDefinition:
      'Spring Security 6 composes Servlet filter chains declaratively via SecurityFilterChain @Beans and Lambda DSL, separating stateless OAuth2/JWT token verification, CORS preflight handling, password hashing, and @EnableMethodSecurity authorization checks.',
    hinglishContent: `Spring Boot 3 me **Spring Security 6** purane Spring Boot 2 tutorials se kaafi badal chuka hai — \`WebSecurityConfigurerAdapter\` aur \`antMatchers\` remove ho chuke hain, aur kai developers JWT filter aur CORS setup me classic traps me phans jate hain!

1. **Spring Security 6 Lambda DSL (\`@Bean SecurityFilterChain\`)**:
Naya standard pattern ek \`SecurityFilterChain\` bean return karta hai with Lambda DSL (\`authorizeHttpRequests\`, \`requestMatchers\`, \`sessionManagement\`):
- REST APIs with Bearer JWT ke liye \`SessionCreationPolicy.STATELESS\` set karein so JSESSIONID session na bane.
- **CSRF Rule (Interview Favorite!)**: CSRF tabhi disable karein jab browser automatically credentials/cookies na bhejta ho (pure \`Authorization: Bearer <jwt>\` headers). Agar aap JWT ko \`HttpOnly Cookie\` me rakh rahe hain to CSRF ON rakhna zaroori hai!
- HTTP **401 Unauthorized** (unauthenticated — \`AuthenticationEntryPoint\`) aur **403 Forbidden** (authenticated but lacks role — \`AccessDeniedHandler\`) ko clearly separate handle karein.

2. **OAuth2 Resource Server vs Custom \`OncePerRequestFilter\` Double-Execution Trap**:
Keycloak, Auth0 ya Okta JWT verify karne ke liye best approach hai \`spring-boot-starter-oauth2-resource-server\` + \`.oauth2ResourceServer(o -> o.jwt(withDefaults()))\` — ye JWKS key rotation aur claims khud handle karta hai! Agar aap custom \`JwtAuthFilter extends OncePerRequestFilter\` likh rahe hain:
- **CRITICAL TRAP**: Agar aapne \`JwtAuthFilter\` par **\`@Component\`** lagaya AUR \`http.addFilterBefore(jwtFilter, ...)\` bhi call kiya, to Spring Boot use Servlet Container root par bhi register kar dega aur SecurityFilterChain ke andar bhi — filter **har request par 2 baar** chalega! Fix: \`@Component\` hata kar config me instantiate karein, ya \`FilterRegistrationBean.setEnabled(false)\` lagayein.

3. **CORS Ordering + \`@EnableMethodSecurity\` + Passwords**:
Browser \`OPTIONS\` preflight requests ke paas \`Authorization\` header nahi hota! Security config me \`.cors(withDefaults())\` lagana zaroori hai taaki \`CorsFilter\` AuthFilter se **pehle** chale, warna preflight 401 fail ho jayega! Fine-grained checks ke liye \`@EnableMethodSecurity\` ke saath \`@PreAuthorize("#id == authentication.name or hasRole('ADMIN')")\` use karein, passwords ke liye hamesha \`PasswordEncoderFactories.createDelegatingPasswordEncoder()\` (BCrypt/Argon2), aur testing me real JWT mock karne ke liye \`SecurityMockMvcRequestPostProcessors.jwt()\` use karein — saath hi public health/Swagger endpoints ko \`permitAll()\` explicit whitelist me rakhein.`,
    englishInterview: `Spring Security 6 in Spring Boot 3 replaces the removed WebSecurityConfigurerAdapter and chained .and() syntax with component-based SecurityFilterChain @Beans configured using Lambda DSL and requestMatchers. For stateless REST APIs authenticating via Authorization Bearer tokens, I configure SessionCreationPolicy.STATELESS and disable CSRF only because tokens are not transmitted automatically via browser cookies; cookie-based authentication flows must strictly preserve Synchronizer Token or CookieCsrfTokenRepository protection.

For JWT verification against identity providers like Keycloak or Auth0, Spring Boot's OAuth2 Resource Server auto-configuration handles JWKS public-key caching, key rotation, issuer validation, signature verification, and clock skew cleanly. When implementing a custom OncePerRequestFilter instead, a frequent Spring Boot pitfall is annotating the filter with @Component while also inserting it via http.addFilterBefore: Spring Boot auto-registers any Filter @Bean globally in the Servlet container as well, executing it twice unless excluded with FilterRegistrationBean.setEnabled(false) or constructed directly outside component scanning.

I also enable .cors(Customizer.withDefaults()) inside SecurityFilterChain so Spring's CorsFilter processes browser OPTIONS preflight requests before authentication rejects missing tokens with 401. For fine-grained authorization, @EnableMethodSecurity provides @PreAuthorize checks against SecurityContext principals, paired with PasswordEncoderFactories delegating BCrypt or Argon2 hashing, Virtual Thread context cleanup, and distinct 401 AuthenticationEntryPoint versus 403 AccessDeniedHandler responses.`,
    codeExample: `import java.util.List;

public class Security6RoleAndCorsCheckDemo {
    record Principal(String username, List<String> authorities) {
        boolean hasRole(String role) { return authorities.contains("ROLE_" + role); }
    }

    static int authorizeRequest(String method, Principal user, String targetUser) {
        if ("OPTIONS".equals(method)) return 200; // CorsFilter preflight allowed before auth
        if (user == null) return 401;            // AuthenticationEntryPoint
        boolean allowed = user.hasRole("ADMIN") || user.username().equals(targetUser);
        return allowed ? 200 : 403;              // AccessDeniedHandler if false
    }

    public static void main(String[] args) {
        var alice = new Principal("alice", List.of("ROLE_USER"));
        // Input: CORS OPTIONS, unauthenticated GET, USER alice requesting bob's resource, alice requesting own
        System.out.println("OPTIONS preflight: " + authorizeRequest("OPTIONS", null, "bob"));
        System.out.println("No token: " + authorizeRequest("GET", null, "bob"));
        System.out.println("Alice -> Bob (PreAuthorize): " + authorizeRequest("GET", alice, "bob"));
        System.out.println("Alice -> Alice (PreAuthorize): " + authorizeRequest("GET", alice, "alice"));
        // Output:
        // OPTIONS preflight: 200
        // No token: 401
        // Alice -> Bob (PreAuthorize): 403
        // Alice -> Alice (PreAuthorize): 200
    }
}`,
    diagramImage: `${IMG_BASE}springboot-06-security6-jwt-oauth2.svg`,
    diagramCaption:
      'Spring Security 6 FilterChain Lambda DSL, stateless JWT/OAuth2 double-filter pitfall, CORS order, and @PreAuthorize',
    tags: ['spring-boot', 'spring-security', 'jwt', 'oauth2', 'cors'],
    updatedAt: '2026-11-29',
    createdAt: 1764216500000,
  },
  {
    id: 'blog-springboot-07-caching-redis-async',
    title: '07. Spring Boot Caching (@Cacheable + Redis TTL Stampede Guard), @Async & Graceful Shutdown',
    course: 'Spring Boot',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Prevent unbounded ConcurrentMapCache OOMs with Caffeine/Redis TTLs, use @Cacheable(sync=true) against Cache Stampede, switch Redis serializers away from brittle Java serialization, and configure K8s Graceful Shutdown.',
    theoryDefinition:
      'Spring Boot caching layers declarative @Cacheable/@CacheEvict proxies over bounded Caffeine or TTL-enforced Redis stores using JSON serialization and synchronized stampede guards, complemented by graceful SIGTERM shutdown draining in-flight HTTP and @Async tasks.',
    hinglishContent: `Distributed systems me caching latency 10x kam karti hai, lekin Spring Boot ki default cache settings aur naive Redis setup production me **OOM, Cache Stampede, aur Kubernetes rolling-deploy 502 errors** dete hain!

1. **Default \`ConcurrentMapCache\` OOM Trap -> Caffeine / Redis**:
Agar aap sirf \`@EnableCaching\` lagayein bina Caffeine ya Redis add kiye, Spring Boot default **\`ConcurrentMapCacheManager\`** use karta hai — jo memory me ek plain unbounded HashMap hai with **NO max-size aur NO TTL eviction**! Kuch dino me JVM Heap OOM crash ho jayega!
- **Local Single-Node Cache**: \`spring-boot-starter-cache\` + **Caffeine** (\`maximumSize=5000,expireAfterWrite=10m\`).
- **Multi-Pod Shared Cache**: **Redis** (\`spring-boot-starter-data-redis\`) with explicit per-cache TTL.

2. **3 Critical Cache Production Fixes**:
- **Thundering Herd / Cache Stampede Guard**: Jab ek hot key expire hoti hai, 500 concurrent requests ek saath DB par toot padti hain! **\`@Cacheable(value = "products", key = "#id", sync = true)\`** lagane se sirf 1 thread DB query karega, baaki 499 wahi cached result wait karke le lenge!
- **Redis Serialization Trap**: Default \`JdkSerializationRedisSerializer\` Java class \`serialVersionUID\` par dependent hota hai — naye field deploy karte hi purane Redis keys deserialize hote waqt **crash** ho jati hain! Hamesha **\`GenericJackson2JsonRedisSerializer\`** use karein aur pure DTOs/Records cache karein (kabhi JPA Entities nahi!).
- **Cache Aside & AOP**: Null results spam DB misses? Set \`unless = "#result == null"\` ya short negative TTL. Aur yaad rakhein AOP proxy ki wajah se \`this.getCached()\` self-call cache ko bypass kar deta hai!

3. **Kubernetes Zero-Downtime Rolling Deploy (\`server.shutdown=graceful\`)**:
Rolling deployment par jab Kubernetes pod ko \`SIGTERM\` bhejta hai, default immediate shutdown beech me chal rahi HTTP requests aur DB transactions kaat deta hai (clients ko **502 Bad Gateway** milta hai!). YAML me add karein:
- \`server.shutdown=graceful\` aur \`spring.lifecycle.timeout-per-shutdown-phase=30s\`
- Background \`ThreadPoolTaskExecutor\` par \`setWaitForTasksToCompleteOnShutdown(true)\` aur K8s YAML \`terminationGracePeriodSeconds: 40\` (Boot phase timeout se bada!) set karein, saath hi \`TaskDecorator\` lagakar request ke MDC \`traceId\` logs background workers me safely propagate karein.`,
    englishInterview: `Enabling @EnableCaching without an external or bounded provider causes Spring Boot to fall back to ConcurrentMapCacheManager, an unbounded in-memory map lacking TTL or eviction policies that eventually exhausts heap space under growing keys. In production, I configure bounded Caffeine caches with maximumSize and expireAfterWrite for fast single-node lookups, or RedisCacheManager via spring-boot-starter-data-redis with explicit per-cache TTLs and key prefixes when state must be shared consistently across Kubernetes pods.

Three caching practices prevent critical production incidents. First, setting @Cacheable(..., sync = true) guards hot keys against cache stampedes (thundering herd) by serializing recomputation per key so only one thread queries the database while concurrent callers await the result. Second, I replace Spring Redis's fragile default JDK serialization—which breaks across deployments whenever class fields or serialVersionUIDs evolve—with GenericJackson2JsonRedisSerializer storing DTOs rather than lazy JPA entities. Third, because @Cacheable and @CacheEvict are Spring AOP proxies, I avoid internal self-invocation and evict stale entries safely after commit.

For zero-downtime Kubernetes rollouts, I configure server.shutdown=graceful and spring.lifecycle.timeout-per-shutdown-phase=30s while keeping Kubernetes terminationGracePeriodSeconds slightly larger. On SIGTERM, Tomcat rejects new traffic immediately while in-flight DB transactions and @Async ThreadPoolTaskExecutor tasks drain cleanly without 502 resets.`,
    codeExample: `import java.time.*;
import java.util.*;

public class CacheTtlAndStampedeGuardDemo {
    record CacheEntry(String value, Instant expiresAt) {}
    private static final Map<String, CacheEntry> redisMock = new HashMap<>();

    static String getOrComputeSync(String key, Instant now, Duration ttl) {
        var entry = redisMock.get(key);
        if (entry != null && entry.expiresAt().isAfter(now)) {
            return "CACHE_HIT:" + entry.value();
        }
        // sync=true guarantees single DB recomputation on miss/expiry
        synchronized (CacheTtlAndStampedeGuardDemo.class) {
            entry = redisMock.get(key);
            if (entry != null && entry.expiresAt().isAfter(now)) return "CACHE_HIT:" + entry.value();
            String fresh = "DB_VAL_FOR_" + key;
            redisMock.put(key, new CacheEntry(fresh, now.plus(ttl)));
            return "DB_LOAD:" + fresh;
        }
    }

    public static void main(String[] args) {
        Instant t0 = Instant.parse("2026-11-29T10:00:00Z");
        // Input: key="prod-9" with TTL=60s fetched at t0, t0+30s, and after expiry t0+90s
        System.out.println("t0 (miss): " + getOrComputeSync("prod-9", t0, Duration.ofSeconds(60)));
        System.out.println("t0+30s (hit): " + getOrComputeSync("prod-9", t0.plusSeconds(30), Duration.ofSeconds(60)));
        System.out.println("t0+90s (expired): " + getOrComputeSync("prod-9", t0.plusSeconds(90), Duration.ofSeconds(60)));
        // Output:
        // t0 (miss): DB_LOAD:DB_VAL_FOR_prod-9
        // t0+30s (hit): CACHE_HIT:DB_VAL_FOR_prod-9
        // t0+90s (expired): DB_LOAD:DB_VAL_FOR_prod-9
    }
}`,
    diagramImage: `${IMG_BASE}springboot-07-caching-redis-async.svg`,
    diagramCaption:
      'Caffeine/Redis TTL caching, sync=true stampede protection, JSON serialization, and K8s Graceful Shutdown draining',
    tags: ['spring-boot', 'caching', 'redis', 'caffeine', 'graceful-shutdown'],
    updatedAt: '2026-11-29',
    createdAt: 1764216400000,
  },
  {
    id: 'blog-springboot-08-messaging-kafka-outbox',
    title: '08. Event-Driven Spring Boot: Kafka Listener Concurrency, DLT Retries & Transactional Outbox',
    course: 'Spring Boot',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Scale Spring Kafka consumers across partitions, prevent poison-pill partition stalls with @RetryableTopic + Dead Letter Topics (@DltHandler), solve DB+Kafka dual-write inconsistency with Transactional Outbox, and guarantee consumer idempotency.',
    theoryDefinition:
      'Resilient event-driven Spring Boot systems pair partitioned @KafkaListener concurrency and non-blocking @RetryableTopic Dead Letter Topics with the Transactional Outbox pattern and idempotent consumer deduplication to achieve reliable at-least-once event delivery without distributed 2PC locks.',
    hinglishContent: `Microservices interviews me jab asynchronous event architecture (Kafka / RabbitMQ) poochhi jati hai, to 2 cheezein senior engineers ko alag khada karti hain: **Poison Pill Recovery (DLT)** aur **DB + Kafka Dual-Write Problem (Transactional Outbox)**!

1. **Spring Kafka Concurrency & Poison Pill (\`@RetryableTopic\` + \`@DltHandler\`)**:
\`@KafkaListener(topics = "orders", groupId = "billing", concurrency = "3")\` ek consumer app ke andar 3 listener threads chalata hai. Rule yaad rakhein: max useful concurrency topic ke **partition count** se zyada nahi ho sakti (extra threads idle baithenge!). Producer side par \`acks=all\` aur \`enable.idempotence=true\` rakhein.
- **Poison Pill Trap**: Agar ek malformed JSON message partition me aa jaye aur aapki retry loop infinite ho, to poora Kafka partition **block (consumer lag explode)** ho jata hai!
- **Spring Kafka 2.7+ / 3+ Solution**: **\`@RetryableTopic(attempts = "3", backoff = @Backoff(delay = 2000, multiplier = 2.0))\`** + **\`@DltHandler\`** lagayein! Main partition turant aage badhta rehta hai, retry alag non-blocking retry topics par hoti hai, aur 3 failures ke baad message Dead Letter Topic (\`orders-dlt\`) me chala jata hai alert/inspection ke liye!

2. **Dual-Write Problem & Transactional Outbox Pattern**:
Maan lijiye aapne ek hi method me Postgres DB me \`Order\` save kiya AND \`kafkaTemplate.send("orders", event)\` call kiya:
- Agar DB commit ho gaya aur network blip se Kafka fail ho gaya -> **Lost Event** (Shipping service ko kabhi pata hi nahi chala!).
- Agar Kafka pehle send hua aur baad me DB constraint se rollback hua -> **Phantom Event** (Customer ko false shipment trigger ho gaya!).
- **Solution — Transactional Outbox (Zero 2PC)**: Same \`@Transactional\` DB block me \`orders\` table AND \`outbox_events\` table dono me INSERT karein (**atomic ACID commit**)! Phir ek background Relay (@Scheduled poller ya **Debezium WAL CDC**) pending rows read karke Kafka par publish karta hai with \`orderId\` partition key (same order ke events hamesha order me rahenge!).

3. **Idempotent Consumer Rule**:
Outbox **at-least-once delivery** deta hai (network retry par same event 2 baar aa sakta hai). Isliye har consumer side par **\`processed_events(event_id PRIMARY KEY)\`** table ya Redis \`SETNX\` idempotency guard lagayein taaki duplicate redelivery safely ignore ho!`,
    englishInterview: `In event-driven Spring Boot services using spring-kafka, a @KafkaListener scales horizontally up to the topic's partition count via concurrency settings and consumer-group pod replicas. On the producer side, enabling acks=all and idempotence protects against broker leader failovers. On the consumer side, synchronous in-place retries on malformed "poison pill" payloads halt partition progress indefinitely; instead, I configure non-blocking @RetryableTopic exponential backoff stages routing terminal failures to a @DltHandler Dead Letter Topic so healthy records keep flowing.

A critical distributed architecture mistake is dual-writing directly to a relational database and Kafka inside one service call. Because databases and Kafka brokers do not share an atomic transaction without heavy two-phase commit locks, crashes create either lost events (DB commits, Kafka fails) or phantom events (Kafka publishes before DB rolls back).

To guarantee consistency cleanly, I apply the Transactional Outbox pattern: business entities and serialized domain event payloads are persisted together inside one ACID database transaction in an outbox_events table. Either a scheduled relay worker or Debezium log-based CDC asynchronously streams unpublished outbox rows to Kafka using the aggregate ID as partition key to preserve ordering. Because outbox delivery guarantees at-least-once semantics, consumers enforce idempotency using a unique processed_events primary key constraint before applying business state changes.`,
    codeExample: `import java.util.*;

public class TransactionalOutboxIdempotencyDemo {
    record OutboxRow(String eventId, String aggregateId, String payload, boolean published) {}
    private static final Set<String> processedEventIds = new HashSet<>(); // simulates PK constraint

    static String consumeIdempotently(OutboxRow ev) {
        if (!processedEventIds.add(ev.eventId())) {
            return "SKIPPED_DUPLICATE:" + ev.eventId();
        }
        return "BILLED_ORDER:" + ev.aggregateId() + " (" + ev.payload() + ")";
    }

    public static void main(String[] args) {
        var row = new OutboxRow("evt-501", "ORD-9", "amount=1200", true);
        // Input: at-least-once Outbox event evt-501 delivered twice to billing consumer
        System.out.println("First delivery: " + consumeIdempotently(row));
        System.out.println("Redelivery retry: " + consumeIdempotently(row));
        // Output:
        // First delivery: BILLED_ORDER:ORD-9 (amount=1200)
        // Redelivery retry: SKIPPED_DUPLICATE:evt-501
    }
}`,
    diagramImage: `${IMG_BASE}springboot-08-messaging-kafka-outbox.svg`,
    diagramCaption:
      'Spring Kafka @RetryableTopic + DLT, Dual-Write failure modes, Transactional Outbox relay, and Idempotent Consumers',
    tags: ['spring-boot', 'kafka', 'outbox-pattern', 'dlt', 'idempotency'],
    updatedAt: '2026-11-29',
    createdAt: 1764216300000,
  },
  {
    id: 'blog-springboot-09-actuator-micrometer-otel',
    title: '09. Production Observability: Actuator K8s Probes, Micrometer Metrics & OpenTelemetry Tracing',
    course: 'Spring Boot',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Separate Kubernetes Liveness vs Readiness Actuator probes correctly, stop Prometheus cardinality bombs in Micrometer metric tags, unify metrics + distributed tracing via Spring Boot 3 Observation API & OpenTelemetry, and lock down Actuator security.',
    theoryDefinition:
      'Spring Boot 3 observability combines Actuator Kubernetes liveness/readiness health groups, Micrometer low-cardinality dimensional metrics (Counters, Gauges, Timers), and unified Micrometer Observation tracing with W3C OpenTelemetry trace propagation.',
    hinglishContent: `Production microservice sirf code chalne se complete nahi hota — jab 3 AM par p99 latency spike aaye ya pod crash loop ho, tab **Actuator Probes, Micrometer Metrics aur Distributed Tracing** bachate hain!

1. **Actuator Kubernetes Probes (\`liveness\` vs \`readiness\`) — Sabse Badi K8s Galti**:
Spring Boot 2.3+ / 3+ natively do health groups deta hai:
- **\`/actuator/health/liveness\`**: Kya JVM process healthy hai ya internal thread deadlock me hai? Fail hone par K8s **pod restart** karega!
- **\`/actuator/health/readiness\`**: Kya DB, Redis, Kafka ready hain? Fail hone par K8s **LoadBalancer traffic rokega** (pod kill nahi karega!).
- **Cascading Outage Trap**: Agar aapne default \`/actuator/health\` ko Liveness probe me laga diya jisme Postgres/Redis health check shamil hai, to DB par 2-second glitch aate hi Kubernetes poore cluster ke saare pods ek saath restart maar dega (**thundering outage**)! Hamesha Liveness ko internal app state par rakhein aur DB checks sirf Readiness group me rakhein.
- **Actuator Security**: Kabhi \`/actuator/env\`, \`/heapdump\`, ya \`/beans\` public ingress par expose na karein (secrets/heap dump leak!). Ya to sirf internal \`management.server.port=8081\` bind karein ya Spring Security se restrict karein.

2. **Micrometer Metrics & High-Cardinality Bomb**:
\`spring-boot-starter-actuator\` + \`micrometer-registry-prometheus\` auto-collects \`http.server.requests\`, \`jvm.gc.pause\`, aur \`hikaricp.connections\`.
- **Cardinality Trap**: Custom \`Counter\` ya \`Timer\` me kabhi bhi \`userId\`, \`orderId\`, ya dynamic URL query string ko **metric tag** mat banaiye! 10 lakh unique IDs = 10 lakh time-series = Prometheus OOM crash! Metric tags sirf **low-cardinality** rakhein (\`tier\`, \`status\`, \`method\`); high-cardinality IDs hamesha structured JSON Logs aur Trace attributes me daalein!

3. **Spring Boot 3 Observation API + OpenTelemetry Tracing**:
Spring Boot 3 me purane Sleuth ki jagah **\`micrometer-tracing-bridge-otel\`** aaya hai. Unified \`Observation\` API ek baar wrap karne par **dono Timer metric AND OTLP distributed span** emit karta hai! W3C \`traceparent\` header automatically \`RestClient\` aur \`KafkaTemplate\` ke across propagate hota hai aur logs me \`[traceId, spanId]\` auto-print karta hai.`,
    englishInterview: `Spring Boot Actuator provides production operational endpoints, with Kubernetes probe separation being the most important architectural configuration. Liveness probes (/actuator/health/liveness) should verify only whether the application's own internal event loop or state can recover without a restart, whereas Readiness probes (/actuator/health/readiness) check external dependencies such as Postgres, Redis, and Kafka so traffic is drained temporarily without killing pods. Bundling database checks into Liveness probes causes Kubernetes to mass-restart healthy pods during brief database blips. I also isolate Actuator management ports internally and never expose sensitive endpoints like /env or /heapdump publicly.

For metrics, Micrometer integrates seamlessly with Prometheus to expose counters, gauges, and percentile histogram timers across HTTP endpoints, HikariCP pools, and JVM garbage collection. A critical rule is keeping metric tags strictly low-cardinality—such as status code, endpoint template, or region—while never tagging metrics with userId or orderId, which creates unbounded time series that crash monitoring backends.

In Spring Boot 3, Micrometer Observation unifies metrics and distributed tracing, replacing legacy Spring Cloud Sleuth via micrometer-tracing-bridge-otel. Instrumenting a block once records both latency timers and OpenTelemetry spans, propagating W3C traceparent headers automatically across RestClient and Kafka calls while injecting traceId and spanId into MDC structured logs.`,
    codeExample: `import java.util.*;

public class ObservabilityProbesAndCardinalityDemo {
    record HealthState(boolean appDeadlocked, boolean dbUp) {
        String liveness() { return appDeadlocked ? "DOWN" : "UP"; }
        String readiness() { return (!appDeadlocked && dbUp) ? "UP" : "OUT_OF_SERVICE"; }
    }

    static String safeMetricTag(String routePattern) {
        // Low-cardinality route template instead of /orders/98234123 (prevents Prometheus OOM)
        return routePattern.replaceAll("/\\d+", "/{id}");
    }

    public static void main(String[] args) {
        var transientDbBlip = new HealthState(false, false);

        // Input: DB transient outage while JVM healthy, raw path="/api/orders/98234"
        System.out.println("Liveness (must stay UP!): " + transientDbBlip.liveness());
        System.out.println("Readiness (cuts traffic cleanly): " + transientDbBlip.readiness());
        System.out.println("Safe Prometheus URI tag: " + safeMetricTag("/api/orders/98234"));
        // Output:
        // Liveness (must stay UP!): UP
        // Readiness (cuts traffic cleanly): OUT_OF_SERVICE
        // Safe Prometheus URI tag: /api/orders/{id}
    }
}`,
    diagramImage: `${IMG_BASE}springboot-09-actuator-micrometer-otel.svg`,
    diagramCaption:
      'Actuator K8s Liveness vs Readiness isolation, Micrometer high-cardinality guard, and Boot 3 OTel Observation pipeline',
    tags: ['spring-boot', 'actuator', 'micrometer', 'opentelemetry', 'kubernetes'],
    updatedAt: '2026-11-29',
    createdAt: 1764216200000,
  },
  {
    id: 'blog-springboot-10-testing-docker-native',
    title: '10. Slice Testing (@WebMvcTest + Testcontainers @ServiceConnection), Layered JAR & GraalVM',
    course: 'Spring Boot',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Architect fast Spring Boot test suites with @WebMvcTest and Testcontainers @ServiceConnection (no H2 mocks or boilerplate), optimize Docker builds with Layered JARs / Buildpacks, and choose between Boot 3.3+ CDS and GraalVM Native Image.',
    theoryDefinition:
      'Modern Spring Boot delivery pairs fast slice testing (@WebMvcTest, @DataJpaTest with real Testcontainers via @ServiceConnection) with multi-layer Docker container packaging (Layered JARs / Cloud Native Buildpacks) and AppCDS or GraalVM Native startup optimization.',
    hinglishContent: `Final Spring Boot topic cover karta hai **Real-World Testing Pyramid, Fast Docker Containerization, aur Boot 3.3+ Startup Tuning (CDS vs GraalVM Native Image)** — ye wo cheezein hain jo har production release aur Staff/Senior interview me puchi jati hain!

1. **Test Slices + Testcontainers \`@ServiceConnection\` (Boot 3.1+)**:
Har test par \`@SpringBootTest\` chalana slow aur unnecessary hai:
- **\`@WebMvcTest(OrderCtrl.class)\`**: Sirf MVC controllers, filters, \`@RestControllerAdvice\`, Security aur Jackson boot karta hai — zero DB/Kafka! Service dependencies ko **\`@MockitoBean\`** (Boot 3.4+) se mock karein.
- **\`@DataJpaTest\` + Testcontainers**: Kabhi H2 in-memory DB par bharosa na karein kyunki Postgres \`JSONB\`, CTEs, \`FOR UPDATE\`, aur Flyway SQL scripts H2 me fail ya false-pass hoti hain! **Spring Boot 3.1+ \`@ServiceConnection\`** lagate hi Testcontainers automatically JDBC URL/user/pass inject kar deta hai — purana verbose \`@DynamicPropertySource\` boilerplate khatam! Plus **\`@Testcontainers\` + \`@SpringBootTest\`** ke saath \`static\` shared container rakh kar TestContext reuse fast rakhein!

2. **Layered Docker JARs & Buildpacks (Fast CI Builds)**:
Agar aap \`Dockerfile\` me naive \`COPY target/app.jar app.jar\` likhte hain, to ek 1-line Java code change par poora **80MB image layer** rebuild aur Docker push hota hai!
- **Spring Boot Layered JAR** (\`java -Djarmode=tools -jar app.jar extract --layers\`) Fat JAR ko 4 cache-friendly Docker layers me todta hai: \`dependencies/\` (sabse badi, rarely changes!) -> \`spring-boot-loader/\` -> \`snapshot-dependencies/\` -> \`application/\` (sirf kuch KB!).
- Ya zero-Dockerfile approach: **\`./mvnw spring-boot:build-image\`** (Paketo Cloud Native Buildpacks non-root secure container khud bana deta hai!).

3. **Boot 3.3+ CDS/AppCDS vs GraalVM Native Image**:
- **CDS / AppCDS (Boot 3.3+ Sweet Spot)**: Build step par \`-Dspring.context.exit=onRefresh\` se class data archive generate karein. Startup **30–45% fast** ho jata hai aur aapko **full HotSpot C2 JIT optimization, ZGC, aur Java 21 Virtual Threads peak throughput** milta rehta hai!
- **GraalVM Native Image**: Sub-100ms cold start aur minimal RSS RAM — AWS Lambda / FaaS / extreme scale-to-zero containers ke liye best, jahan long native build time aur AOT reflection constraints acceptable hon.`,
    englishInterview: `A high-velocity Spring Boot test suite avoids overusing @SpringBootTest by selecting targeted test slices. @WebMvcTest boots only web controllers, filters, @RestControllerAdvice, Jackson, and Spring Security alongside @MockitoBean (introduced in Spring Boot 3.4 to replace deprecated @MockBean) so HTTP status codes, validation rules, and ProblemDetail payloads verify in milliseconds. For repository and Flyway verification, @DataJpaTest paired with @AutoConfigureTestDatabase(replace = NONE) and Testcontainers replaces unreliable H2 emulation with real Postgres or Kafka containers—simplified cleanly in Boot 3.1+ via @ServiceConnection without manual @DynamicPropertySource plumbing.

When containerizing applications, copying a raw Fat JAR invalidates the entire image layer on every small code edit. Using Spring Boot's layered JAR extraction separates slow-changing third-party dependencies from the tiny application layer, speeding up CI builds and registry pulls, while Paketo Cloud Native Buildpacks (spring-boot:build-image) automate hardened non-root images without maintaining custom Dockerfiles.

For startup efficiency in cloud environments, Spring Boot 3.3+ makes AppCDS archives practical as a default improvement, cutting boot latency significantly while preserving HotSpot C2 JIT peak throughput and Java 21 Virtual Threads. When sub-100ms cold starts or ultra-low idle RAM outweigh peak throughput and build-time complexity—such as serverless functions—Spring AOT combined with GraalVM Native Image compiles fixed bean wiring directly into a native OS executable.`,
    codeExample: `import java.util.List;

public class LayeredJarAndTestSliceMatrixDemo {
    record Layer(String name, boolean changesOften, int sizeMb) {}

    public static void main(String[] args) {
        List<Layer> dockerLayers = List.of(
            new Layer("dependencies", false, 65),
            new Layer("spring-boot-loader", false, 1),
            new Layer("snapshot-dependencies", false, 2),
            new Layer("application", true, 1) // ONLY 1 MB pushed on regular code commit!
        );

        int cachedMb = dockerLayers.stream().filter(l -> !l.changesOften()).mapToInt(Layer::sizeMb).sum();
        int changedMb = dockerLayers.stream().filter(Layer::changesOften).mapToInt(Layer::sizeMb).sum();

        // Input: 4-layer Spring Boot Docker extraction on regular feature commit
        System.out.println("Cached immutable layers (MB): " + cachedMb);
        System.out.println("Pushed delta layer on code edit (MB): " + changedMb);
        // Output:
        // Cached immutable layers (MB): 68
        // Pushed delta layer on code edit (MB): 1
    }
}`,
    diagramImage: `${IMG_BASE}springboot-10-testing-docker-native.svg`,
    diagramCaption:
      'Test slices (@WebMvcTest + Testcontainers @ServiceConnection), Layered Docker JAR caching, and CDS vs GraalVM Native',
    tags: ['spring-boot', 'testing', 'testcontainers', 'docker-layers', 'graalvm', 'cds'],
    updatedAt: '2026-11-29',
    createdAt: 1764216100000,
  },
];
