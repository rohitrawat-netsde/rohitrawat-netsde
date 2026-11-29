import type { BlogPost } from './blogsPortal';

const IMG_BASE = `${import.meta.env.BASE_URL}images/`;

export const SPRING_BOOT_BASICS_BLOGS: BlogPost[] = [
  {
    id: 'blog-springboot-01-architecture-startup',
    title: '01. Spring Boot Startup Lifecycle: @SpringBootApplication, SpringApplication.run & AutoConfig Internals',
    course: 'Spring Boot',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Trace what happens inside SpringApplication.run(), why @SpringBootApplication combines three meta-annotations, package-placement pitfalls, Fat JAR BOOT-INF layout, and selective auto-configuration exclusion.',
    theoryDefinition:
      'Spring Boot accelerates production-ready Spring applications via opinionated Starter POMs, convention-over-configuration auto-configuration, embedded servlet/reactive web servers inside executable Fat JARs, and deterministic SpringApplication startup lifecycle hooks.',
    hinglishContent: `Spring Boot interview ka sabse classic opener hai: **"Jab aap \`SpringApplication.run(App.class, args)\` call karte hain to behind the scenes kya-kya hota hai, aur \`@SpringBootApplication\` andar se kaise kaam karta hai?"** Upar diagram me poora startup flow clear dikhaya gaya hai.

1. **\`@SpringBootApplication\` ke 3 Pillars**:
Ye ek meta-annotation hai jo teen annotations ko combine karta hai:
- **\`@SpringBootConfiguration\`**: Batata hai ki ye root \`@Configuration\` class hai (tests me \`@SpringBootTest\` isi ko dhoondhta hai).
- **\`@EnableAutoConfiguration\`**: Spring Boot 3 me \`META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports\` file read karke classpath dependencies ke basis par Tomcat, Jackson, DataSource, aur Security auto-configure karta hai.
- **\`@ComponentScan\`**: Sirf current package aur uske sub-packages ko scan karta hai!
- **Root Package Placement Trap**: Agar aapne Main class ko \`com.company.main.Application\` me daal diya aur controllers \`com.company.api\` me rakhe, to Spring controllers ko scan hi nahi karega (**404 Not Found**)! Hamesha Main class ko root package \`com.company\` me rakhein.

2. **\`SpringApplication.run()\` ke 5 Startup Phases**:
- **Phase 1 — Application Type Detect**: Classpath check karke decide hota hai ki \`SERVLET\` (Tomcat/MVC), \`REACTIVE\` (Netty/WebFlux), ya \`NONE\` (CLI worker) context banana hai.
- **Phase 2 — Environment & ConfigData Load**: \`application.yml\`, active profiles, CLI args aur OS Env Vars load hokar \`Environment\` tayar hota hai.
- **Phase 3 — Context Instantiate & Prepare**: \`ServletWebServerApplicationContext\` banta hai aur banner/listeners attach hote hain.
- **Phase 4 — \`refresh()\` (Core Heartbeat)**: Saare BeanDefinitions load hote hain, \`@Conditional\` checks chalte hain, aur **Embedded Tomcat server automatically start** hota hai! Agar port busy ho ya bean missing ho to \`FailureAnalyzers\` crash ko human-readable diagnosis me print karte hain.
- **Phase 5 — Ready Hooks**: \`ApplicationStartedEvent\` aur \`ApplicationReadyEvent\` fire hote hain, aur saare \`ApplicationRunner\` / \`CommandLineRunner\` beans execute hote hain.

3. **Fat JAR (\`BOOT-INF/\`) vs Traditional WAR & Exclusions**:
Traditional WAR ko alag external Tomcat install chahiye tha; Spring Boot executable Fat JAR me \`BOOT-INF/lib\` ke andar saari dependencies aur embedded Tomcat ship hota hai — bas \`java -jar app.jar\` chalaiye! Kisi unwanted auto-config ko band karne ke liye \`@SpringBootApplication(exclude = DataSourceAutoConfiguration.class)\` ya \`--debug\` se ConditionEvaluationReport audit karein.`,
    englishInterview: `When an interviewer asks how Spring Boot works under the hood, I explain both @SpringBootApplication and the SpringApplication.run execution pipeline. First, @SpringBootApplication is a composite meta-annotation combining @SpringBootConfiguration (marking the root configuration class), @EnableAutoConfiguration (loading candidate classes from Spring Boot 3's AutoConfiguration.imports and filtering them via @Conditional predicates), and @ComponentScan. Because @ComponentScan defaults to the annotated class's package downward, placing the main class inside a nested sub-package instead of the application root silently misses sibling controllers and services.

During SpringApplication.run(), Boot first detects the WebApplicationType—Servlet, Reactive, or None—based on classpath presence. Second, it fires bootstrap listeners and prepares the Environment by resolving ConfigData sources such as application.yml, profile overrides, and environment variables. Third, it instantiates the appropriate context such as ServletWebServerApplicationContext and calls refresh(), which parses BeanDefinitions, executes BeanFactoryPostProcessors, instantiates eager singletons, and boots the embedded Tomcat server inside the container lifecycle.

If startup fails, Spring Boot FailureAnalyzers convert cryptic stack traces into actionable messages before firing ApplicationReadyEvent and running ApplicationRunner or CommandLineRunner hooks. Shipping everything inside a self-contained executable Fat JAR with BOOT-INF dependencies replaces fragile external app-server setup, while --debug and exclude attributes give teams transparent control whenever an auto-configuration needs to be overridden.`,
    codeExample: `import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class BootStartupDemoApp {
    @Bean
    ApplicationRunner startupCheck() {
        return args -> {
            // Executes right after ApplicationContext refresh & embedded server startup
            System.out.println("Args count: " + args.getSourceArgs().length);
            System.out.println("App status: READY_FOR_TRAFFIC");
        };
    }

    public static void main(String[] args) {
        // Input: SpringApplication.run(BootStartupDemoApp.class, "--app.mode=demo")
        var ctx = SpringApplication.run(BootStartupDemoApp.class, "--app.mode=demo");
        System.out.println("Context active: " + ctx.isActive());
        ctx.close();
        // Output:
        // Args count: 1
        // App status: READY_FOR_TRAFFIC
        // Context active: true
    }
}`,
    diagramImage: `${IMG_BASE}springboot-01-architecture-startup.svg`,
    diagramCaption:
      '@SpringBootApplication meta-annotations, SpringApplication.run() boot phases, Fat JAR layout, and exclusions',
    tags: ['spring-boot', 'startup', 'auto-configuration', 'embedded-tomcat', 'fat-jar'],
    updatedAt: '2026-11-29',
    createdAt: 1764217000000,
  },
  {
    id: 'blog-springboot-02-starters-config-properties',
    title: '02. Starter BOM, Config Data Import, Relaxed Binding & Immutable Config Records',
    course: 'Spring Boot',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Understand how Spring Boot Starter POMs and Parent BOM eliminate dependency conflicts, configure Boot 3 ConfigData imports and profile groups, and bind immutable validated @ConfigurationProperties Records.',
    theoryDefinition:
      'Spring Boot Starters are curated dependency descriptors governed by a central Bill of Materials (BOM) ensuring compatible transitive versions, paired with hierarchical ConfigData loading and type-safe @ConfigurationProperties binding.',
    hinglishContent: `Purane Java EE aur Spring MVC projects me sabse bada dard **"JAR Hell" (Dependency Version Conflict)** aur scattered XML/properties config hota tha. Spring Boot ne isko **Starter POMs + BOM**, **ConfigData Import**, aur **Type-Safe Records** se permanently solve kiya.

1. **Starter POMs & Parent BOM — Magic nahi, Dependency Curation**:
Ek common misconception hai ki \`spring-boot-starter-web\` me koi Java code hota hai — galat! Starter sirf ek **Maven/Gradle POM descriptor** hai jisme tested compatible dependencies ka group hota hai (\`spring-webmvc\`, \`jackson-databind\`, \`spring-boot-starter-tomcat\`, \`logback\`). Jab aap \`spring-boot-starter-parent\` ya \`spring-boot-dependencies\` **BOM (Bill of Materials)** use karte hain, to Spring Boot saari transitive libraries ke exact compatible versions lock kar deta hai so version mismatch \`NoSuchMethodError\` nahi aata! Embedded Tomcat hata kar Undertow ya Jetty lagana ho to bas \`spring-boot-starter-tomcat\` par \`<exclusion>\` lagakar \`spring-boot-starter-undertow\` add kar dein.

2. **Spring Boot 2.4+ / 3+ ConfigData Processing & Profile Groups**:
External configs ya Kubernetes ConfigMap/Secrets mount karne ke liye modern syntax **\`spring.config.import\`** use hota hai:
- \`spring.config.import=optional:file:/etc/secrets/db.properties\`
- Ya Spring Cloud Config / Vault: \`spring.config.import=configserver:http://config:8888\`
- **Profile Groups**: \`spring.profiles.group.prod[0]=prod-db\` aur \`[1]=prod-kafka\` likh kar ek \`--spring.profiles.active=prod\` se multiple sub-profiles activate ho jate hain! Multi-document YAML me \`---\` aur \`spring.config.activate.on-profile\` clean readability deta hai.

3. **\`@ConfigurationProperties\` Java Records + Fail-Fast Startup Validation**:
Scattered \`@Value\` ki jagah **\`@ConfigurationPropertiesScan\`** ke saath **Java 16+ Records** aur \`@Validated\` use karein (yaad rakhein Spring Boot 2.3+ me validation ke liye \`spring-boot-starter-validation\` alag add karni padti hai). Relaxed binding ki wajah se YAML ki \`read-timeout: 3s\` property ya K8s env var \`STRIPE_READ_TIMEOUT=3s\` directly \`Duration readTimeout\` me bind ho jati hai, aur agar required API key missing ho to Boot startup par hi fail-fast exception dekar container ko traffic lene se rok deta hai! Saath hi \`spring-boot-configuration-processor\` dependency lagane se custom prefix properties par IDE autocomplete support bhi automatic build ke dauran generate ho jata hai, aur \`@DefaultValue\` clean safe fallback values deta hai jab koi optional env var omit ki jaye.`,
    englishInterview: `Spring Boot Starter POMs are dependency descriptors rather than code libraries; for example, adding spring-boot-starter-web automatically pulls compatible versions of Spring WebMVC, Jackson JSON serialization, embedded Tomcat, and SLF4J with Logback. Backing projects with spring-boot-starter-parent or importing the spring-boot-dependencies BOM curates hundreds of transitive library versions together, eliminating classpath conflicts and allowing clean container swaps such as excluding Tomcat in favor of Undertow or Jetty.

For externalized configuration in Spring Boot 2.4 and 3.x, the ConfigData mechanism replaces legacy bootstrap contexts via spring.config.import, enabling clean Kubernetes ConfigMap files, Vault secrets, or Config Server imports directly inside application.yml without brittle bootstrap YAML hacks. Profile groups allow a single logical profile like prod to expand cleanly into prod-db, prod-metrics, and prod-security, while Spring's precedence hierarchy guarantees CLI flags and OS environment variables override packaged JAR defaults deterministically.

In Java code, I avoid scattering @Value placeholders and instead model configuration subtrees using @Validated @ConfigurationProperties backed by immutable Java Records alongside @ConfigurationPropertiesScan. Because Spring Boot splits validation out into spring-boot-starter-validation, pairing Jakarta constraints like @NotBlank and @Min with relaxed binding and rich Duration types catches misconfigured secrets immediately at startup before serving requests.`,
    codeExample: `import org.springframework.boot.context.properties.*;
import org.springframework.boot.convert.DurationUnit;
import java.time.Duration;
import java.time.temporal.ChronoUnit;

public class ConfigPropsRecordDemo {
    @ConfigurationProperties(prefix = "payment")
    public record PaymentProps(
        String provider,
        @DefaultValue("3s") @DurationUnit(ChronoUnit.SECONDS) Duration timeout,
        int maxRetries
    ) {
        public PaymentProps {
            if (provider == null || provider.isBlank()) throw new IllegalArgumentException("provider required");
        }
    }

    public static void main(String[] args) {
        // Simulating relaxed binding + Duration conversion from YAML/ENV (PAYMENT_MAX_RETRIES=3)
        var props = new PaymentProps("stripe", Duration.ofSeconds(3), 3);

        // Input: payment.provider="stripe", timeout="3s", max-retries=3
        System.out.println("Provider: " + props.provider());
        System.out.println("Timeout ms: " + props.timeout().toMillis() + ", Retries: " + props.maxRetries());
        // Output:
        // Provider: stripe
        // Timeout ms: 3000, Retries: 3
    }
}`,
    diagramImage: `${IMG_BASE}springboot-02-starters-config-properties.svg`,
    diagramCaption:
      'Starter BOM dependency management, ConfigData imports, precedence rules, and validated immutable ConfigurationProperties Records',
    tags: ['spring-boot', 'starters', 'bom', 'configdata', 'configurationproperties'],
    updatedAt: '2026-11-29',
    createdAt: 1764216900000,
  },
  {
    id: 'blog-springboot-03-webmvc-dispatcher-threads',
    title: '03. Spring MVC DispatcherServlet Pipeline, Jackson JSON, Tomcat Pool & Java 21 Virtual Threads',
    course: 'Spring Boot',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Follow HTTP requests through Servlet Filters, DispatcherServlet, HandlerInterceptors, and Jackson HttpMessageConverters, scale blocking REST APIs with Java 21 Virtual Threads, and stop returning JPA Entities directly.',
    theoryDefinition:
      'Spring Web MVC processes HTTP requests through Servlet Filters into the central DispatcherServlet Front Controller, delegating routing to HandlerMappings, cross-cutting hooks to HandlerInterceptors, and JSON serialization to Jackson HttpMessageConverters atop Tomcat worker or Java 21 virtual threads.',
    hinglishContent: `Spring Boot backend interviews me har API developer ko do cheezein crystal clear honi chahiyein: **HTTP request \`DispatcherServlet\` se guzar kar kaise process hoti hai**, aur **Tomcat Thread Pool vs Java 21 Virtual Threads** throughput kaise control karte hain!

1. **HTTP Request Pipeline (Filter vs HandlerInterceptor)**:
Jab client API hit karta hai, request pehle **Servlet Filters** (jaise Spring Security filter chain, CORS, MDC logging filter) se guzarti hai, phir Front Controller **\`DispatcherServlet\`** me enter karti hai:
- \`HandlerMapping\` decide karta hai ki kis \`@RestController\` method ko chalana hai.
- **\`HandlerInterceptor.preHandle()\`** chalta hai (yahan aapko \`HandlerMethod\` — exact controller aur custom annotations ka metadata milta hai, jo raw Servlet Filter me nahi hota!).
- **\`HttpMessageConverter\`** (default **Jackson**) incoming JSON ko Java Record/DTO me deserialize karta hai aur controller return value ko wapas JSON response me convert karta hai.
- Phir \`postHandle\` / \`afterCompletion\` aur exit Servlet Filters run hote hain.

2. **Embedded Tomcat Thread Pool vs Java 21 Virtual Threads**:
By default Spring Boot ka Tomcat **\`server.tomcat.threads.max = 200\`** platform OS threads use karta hai. Maan lijiye 200 users ek slow external payment API (2 sec latency) call karein — 201st request queue ho jayegi even though aapka CPU 95% idle hai!
- **Spring Boot 3.2+ + Java 21 Fix**: Bas \`spring.threads.virtual.enabled=true\` set kar dein! Ab Tomcat har HTTP request ke liye lightweight Virtual Thread spawn karega — blocking DB/REST calls par OS carrier thread **unmount** ho jayega aur server aaram se hazaron concurrent connections jhel lega! **Dhyan rakhein**: Virtual threads lagane ke baad DB exhaust na ho isliye **HikariCP connection pool limit** aur **downstream HTTP timeouts** hamesha strict rakhein!

3. **Jackson & API Contract Best Practices**:
- **Kabhi JPA \`@Entity\` directly Controller se return mat karein!** DTO / Java Record use karein warna \`passwordHash\` leak hoga, circular relations \`StackOverflowError\` denge, aur \`LazyInitializationException\` aayega.
- Timestamps hamesha ISO-8601 \`Instant\` / \`OffsetDateTime\` me serialize karein aur unknown incoming fields par forward-compatible rehne ke liye Jackson \`FAIL_ON_UNKNOWN_PROPERTIES=false\` (Spring Boot default) preserve rakhein.`,
    englishInterview: `Every HTTP request in Spring Web MVC enters the embedded Tomcat container, passes through Servlet Filters such as CORS, MDC trace setup, and Spring Security's filter chain, and arrives at DispatcherServlet acting as the Front Controller. DispatcherServlet consults HandlerMapping to locate the target controller method, executes HandlerInterceptor preHandle hooks, uses Jackson-backed HttpMessageConverters to bind request payloads and write JSON responses, and finishes with interceptor completion hooks. Choosing between a Servlet Filter and a HandlerInterceptor comes down to scope: Filters execute outside Spring MVC for global security and request wrapping, whereas Interceptors have access to the matched Spring HandlerMethod metadata.

On thread architecture, standard Spring Boot Tomcat caps worker threads at 200 OS platform threads by default. Under blocking downstream I/O such as slow REST calls or database queries, all 200 threads become occupied while CPU utilization stays low. Upgrading to Java 21 and Spring Boot 3.2+ lets us set spring.threads.virtual.enabled=true, dispatching each request on a lightweight Virtual Thread that yields its carrier thread during blocking socket I/O—dramatically increasing concurrency without rewriting endpoints in reactive WebFlux, provided HikariCP pools and Semaphores still bound downstream pressure.

Finally, for Jackson serialization hygiene, I strictly decouple persistence from API contracts using immutable Java Records as DTOs instead of exposing JPA entities directly, preventing accidental field leaks, infinite bidirectional recursion, and LazyInitializationException.`,
    codeExample: `import org.springframework.web.bind.annotation.*;
import java.time.Instant;

public class MvcRecordDtoContractDemo {
    // Immutable DTO decouples HTTP JSON from internal database entities
    public record CreateUserReq(String email, String role) {}
    public record UserResp(String id, String email, String role, Instant createdAt) {}

    @RestController
    @RequestMapping("/api/users")
    static class UserController {
        @PostMapping
        UserResp create(@RequestBody CreateUserReq req) {
            return new UserResp("usr-101", req.email(), req.role(), Instant.parse("2026-11-29T06:00:00Z"));
        }
    }

    public static void main(String[] args) {
        var ctrl = new UserController();
        var req = new CreateUserReq("dev@nextgen.io", "BACKEND");
        UserResp resp = ctrl.create(req);

        // Input: POST /api/users {"email":"dev@nextgen.io","role":"BACKEND"}
        System.out.println("Bound DTO role: " + resp.role() + ", id=" + resp.id());
        System.out.println("ISO Timestamp: " + resp.createdAt());
        // Output:
        // Bound DTO role: BACKEND, id=usr-101
        // ISO Timestamp: 2026-11-29T06:00:00Z
    }
}`,
    diagramImage: `${IMG_BASE}springboot-03-webmvc-dispatcher-threads.svg`,
    diagramCaption:
      'Filter -> DispatcherServlet -> HandlerInterceptor -> Jackson DTO flow and Tomcat Pool vs Java 21 Virtual Threads',
    tags: ['spring-boot', 'spring-mvc', 'dispatcherservlet', 'jackson', 'virtual-threads'],
    updatedAt: '2026-11-29',
    createdAt: 1764216800000,
  },
  {
    id: 'blog-springboot-04-validation-problemdetail-clients',
    title: '04. REST Contracts: Jakarta Validation, @RestControllerAdvice ProblemDetail & RestClient',
    course: 'Spring Boot',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Enforce fail-fast API contracts with @Valid and nested DTO constraints, centralize clean RFC 9457 ProblemDetail error JSON using @RestControllerAdvice, and adopt Spring Boot 3.2+ fluent RestClient with strict timeouts.',
    theoryDefinition:
      'Robust Spring Boot REST boundaries combine Jakarta Bean Validation (@Valid/@Validated), centralized exception translation into standard RFC 9457 ProblemDetail payloads via @RestControllerAdvice, and timeout-hardened HTTP calls using fluent RestClient or declarative @HttpExchange interfaces.',
    hinglishContent: `Production microservices me bug tab nahi dikhta jab happy path chalta hai — asli engineer ki pehchan hoti hai **validation failures, global error format (RFC 9457 ProblemDetail), aur downstream HTTP timeouts** handle karne ke tarike se!

1. **Jakarta Bean Validation (\`@Valid\` vs \`@Validated\`)**:
Controller parameter par \`@Valid @RequestBody OrderReq req\` lagane se request controller body me enter karne se pehle validate ho jati hai (\`spring-boot-starter-validation\` zaroori hai).
- Nested child objects/lists validate karne ke liye parent field par bhi **\`@Valid\`** lagana na bhoolen, warna nested DTO fields skip ho jate hain!
- Query params/Path variables validate karne hon (\`@Min(1) @PathVariable long id\`) to controller class par **\`@Validated\`** lagayein (invalid case me \`ConstraintViolationException\` aata hai vs request body me \`MethodArgumentNotValidException\`).

2. **\`@RestControllerAdvice\` + RFC 9457 \`ProblemDetail\`**:
Har project apna alag \`{ code, msg, error }\` JSON format banata tha. Spring Boot 3 me standard **RFC 9457 \`ProblemDetail\`** built-in aata hai (\`application/problem+json\`) jisme \`type\`, \`title\`, \`status\`, \`detail\`, \`instance\`, aur custom properties jaise \`fieldErrors\` ya \`traceId\` hote hain! \`@RestControllerAdvice\` me global handlers likhein (ya \`ResponseEntityExceptionHandler\` extend karein). **Security Rule**: Client ko kabhi raw exception \`ex.getMessage()\` with SQL table names ya stack trace expose mat karein — unexpected 500 errors par generic safe message aur server-side log me correlation \`traceId\` print karein.

3. **HTTP Clients: \`RestTemplate\` -> \`RestClient\` & \`@HttpExchange\`**:
- Purana \`RestTemplate\` maintenance mode me hai aur \`WebClient\` sirf synchronous calls ke liye reactive Reactor dependency khinchta hai.
- **Spring Framework 6.1 / Spring Boot 3.2+**: Naya fluent synchronous **\`RestClient\`** aaya hai jo **Java 21 Virtual Threads** ke saath matchless simplicity aur scale deta hai! Saath hi Feign ki tarah zero-boilerplate declarative interfaces **\`@GetExchange\` / \`@HttpExchange\`** directly Spring me built-in hain (\`HttpServiceProxyFactory\` ke through)!
- **Golden Timeout Rule**: Kabhi default HTTP client mat chhodiye (Apache HttpClient / JDK \`HttpClient.newBuilder().connectTimeout(...)\` + \`readTimeout\` configure karein) warna ek hang downstream API aapke poora microservice threads lock kar degi! Saath hi transient 5xx responses par exponential backoff retry (sirf GET/idempotent calls par) lagana best practice hai.`,
    englishInterview: `At the REST API boundary, I enforce input contracts declaratively using Jakarta Bean Validation via spring-boot-starter-validation. Applying @Valid on @RequestBody DTOs triggers MethodArgumentNotValidException before controller logic runs, remembering to place @Valid on nested sub-objects and collections as well. When validating path variables, query parameters, or service methods—or when using validation groups for Create versus Update flows—adding Spring's @Validated triggers ConstraintViolationException uniformly.

To keep error responses consistent without repeating try-catch blocks, I centralize translation in a @RestControllerAdvice class returning Spring 6 / Boot 3's built-in RFC 9457 ProblemDetail format (content-type application/problem+json). Mapping field validation errors into structured properties while masking internal SQL messages or stack traces on unexpected 500s prevents security leaks and simplifies frontend integration, especially when attaching a traceId for log lookup.

For outbound service-to-service HTTP calls, RestTemplate is in maintenance mode and WebClient pulls in reactive machinery unnecessary when running Java 21 Virtual Threads. Since Spring Boot 3.2, I prefer the fluent synchronous RestClient (or declarative @HttpExchange HTTP interfaces backed by RestClientAdapter), built atop RestClient.Builder with explicit JDK HttpClient connectTimeout and readTimeout settings plus .onStatus() handlers so slow downstream services fail cleanly rather than stalling worker threads.`,
    codeExample: `import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.*;
import java.net.URI;
import java.util.Map;

public class ProblemDetailAndRestClientDemo {
    static class ResourceNotFoundEx extends RuntimeException {
        ResourceNotFoundEx(String msg) { super(msg); }
    }

    @RestControllerAdvice
    static class GlobalErrorHandler {
        @ExceptionHandler(ResourceNotFoundEx.class)
        ProblemDetail handleNotFound(ResourceNotFoundEx ex) {
            ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());
            pd.setTitle("Order Not Found");
            pd.setType(URI.create("https://api.nextgen.io/errors/not-found"));
            pd.setProperty("errorCode", "ORD_404");
            return pd;
        }
    }

    public static void main(String[] args) {
        var handler = new GlobalErrorHandler();
        ProblemDetail response = handler.handleNotFound(new ResourceNotFoundEx("Order ORD-88 missing"));

        // Input: ResourceNotFoundEx("Order ORD-88 missing") caught by @RestControllerAdvice
        System.out.println("HTTP Status: " + response.getStatus() + " | Title: " + response.getTitle());
        System.out.println("Properties: " + Map.of("detail", response.getDetail(), "ext", response.getProperties()));
        // Output:
        // HTTP Status: 404 | Title: Order Not Found
        // Properties: {ext={errorCode=ORD_404}, detail=Order ORD-88 missing}
    }
}`,
    diagramImage: `${IMG_BASE}springboot-04-validation-problemdetail-clients.svg`,
    diagramCaption:
      '@Valid vs @Validated rules, RFC 9457 ProblemDetail JSON payload, and Boot 3.2+ fluent RestClient with strict timeouts',
    tags: ['spring-boot', 'validation', 'problemdetail', 'restclient', 'error-handling'],
    updatedAt: '2026-11-29',
    createdAt: 1764216700000,
  },
  {
    id: 'blog-springboot-05-data-jpa-flyway-hikari',
    title: '05. Spring Data JPA, HikariCP Pool Tuning, Flyway Migrations & OSIV Off Best Practices',
    course: 'Spring Boot',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Disable Spring Boot Open-Session-In-View (OSIV) trap, replace dangerous ddl-auto=update with Flyway schema migrations, enable JDBC batching with Sequence generators, and tune HikariCP pools using Micrometer.',
    theoryDefinition:
      'Spring Boot Data JPA persistence in production pairs versioned Flyway SQL migrations (with ddl-auto=validate), Open-Session-In-View disabled (open-in-view=false), read-only transactional optimization, Sequence-backed JDBC batching, and right-sized HikariCP pools.',
    hinglishContent: `Spring Data JPA likhne me 2 minute lagte hain (\`JpaRepository\`), lekin default Spring Boot settings ke saath production deploy karne par **OSIV connection starvation, N+1 queries, aur broken schema migrations** sabse zyada outages karate hain!

1. **OSIV Trap (\`spring.jpa.open-in-view=true\` Default!)**:
Spring Boot startup par aapko ek subtle warning log dikhata hai kyunki default me **OSIV ON** hota hai! OSIV ek Servlet Filter/Interceptor lagata hai jo HTTP request start hone se poora Jackson JSON response serialize hone tak Hibernate \`Session\` aur **DB connection hold** karke rakhta hai! Agar controller DB ke baad kisi slow external API ko call kare, to valuable HikariCP connection idle waste hota rehta hai aur pool exhaust ho jata hai!
- **Production Standard**: Hamesha **\`spring.jpa.open-in-view=false\`** set karein! Saare needed fields aur DTO projections **\`@Transactional(readOnly = true)\`** service boundary ke andar hi map kar lein (readOnly flag Hibernate dirty-checking snapshots skip karke RAM/CPU bachata hai).

2. **Flyway / Liquibase vs \`ddl-auto=update\`**:
Kabhi bhi staging ya production me \`spring.jpa.hibernate.ddl-auto=update\` mat chalaiye — wo destructive column alters ya half-applied locks kar sakta hai!
- Use **\`ddl-auto=validate\`** + **Flyway** (\`src/main/resources/db/migration/V1__init.sql\`, \`V2__add_idx.sql\`). Spring Boot automatically Flyway migrations run karta hai *before* Hibernate schema validate kare, aur checksum se guarantees deta hai ki har environment exact same SQL history par hai. Zero-downtime deploy ke liye Expand-and-Contract pattern follow karein (pehle nullable column add karein, code deploy karein, baad me drop karein).

3. **HikariCP Pool Sizing & JDBC Batch Inserts**:
HikariCP pool size 100-200 rakhne ke bajaye lean **10–20 connections** (\`(CPU cores * 2) + spindles\`) rakhein aur **\`hikaricp.connections.pending\`** metric alert monitor karein. Bulk inserts fast karne ke liye \`spring.jpa.properties.hibernate.jdbc.batch_size=50\` aur \`order_inserts=true\` lagayein — **yaad rakhein \`GenerationType.IDENTITY\` Hibernate JDBC batching ko silently disable kar deta hai!** Postgres/Oracle me **\`GenerationType.SEQUENCE\`** use karein, aur \`@EnableJpaAuditing\` se \`@CreatedDate\` / \`@LastModifiedDate\` audit columns automate karein, plus \`hibernate.query.fail_on_pagination_over_collection_fetch=true\` set karke in-memory OOM pagination bug startup par catch karein!`,
    englishInterview: `Out of the box, Spring Boot configures Spring Data JPA with defaults suited for rapid prototyping rather than high-throughput production. Most notably, spring.jpa.open-in-view defaults to true, keeping a Hibernate session and database connection bound across the entire HTTP request cycle—even during slow controller JSON serialization or downstream HTTP calls. In production, I always set spring.jpa.open-in-view=false, map DTOs or closed projections explicitly inside service boundaries, and mark queries @Transactional(readOnly = true) so Hibernate skips dirty-checking snapshots and supports read-replica routing.

For database evolution, hibernate.ddl-auto=update is unsafe because it lacks rollback tracking, struggles with indexes or column renames, and can lock live tables during peak traffic. Instead, I enforce ddl-auto=validate and manage versioned SQL changes through Flyway or Liquibase migrations, which Spring Boot executes deterministically before Hibernate validates entity mappings, following Expand-and-Contract steps for zero-downtime rolling upgrades.

At the connection and persistence tuning layer, I eliminate N+1 queries via @EntityGraph, two-step ID pagination, or closed interface/Record projections; enable Hibernate JDBC batching via batch_size and order_inserts while preferring GenerationType.SEQUENCE over IDENTITY so batching activates; leverage Spring Data JPA auditing for timestamps; and size HikariCP pools conservatively around 10–20 connections while alerting on hikaricp.connections.pending and acquire latency.`,
    codeExample: `import java.util.*;

public class JpaDtoProjectionAndBatchDemo {
    // Closed Projection DTO fetches only id + total (avoids loading heavy LOB columns)
    public record OrderSummaryView(long id, String status, int totalCents) {}

    static List<OrderSummaryView> fetchReadOnlySummaries(Map<Long, OrderSummaryView> repo) {
        return repo.values().stream()
            .filter(o -> !"CANCELLED".equals(o.status()))
            .toList();
    }

    public static void main(String[] args) {
        // Equivalent config: open-in-view=false, ddl-auto=validate, jdbc.batch_size=50
        Map<Long, OrderSummaryView> mockDb = Map.of(
            1L, new OrderSummaryView(1L, "PAID", 4500),
            2L, new OrderSummaryView(2L, "CANCELLED", 1200),
            3L, new OrderSummaryView(3L, "PAID", 9900)
        );
        List<OrderSummaryView> active = fetchReadOnlySummaries(mockDb);

        // Input: 3 DB order rows (1 CANCELLED filtered out) mapped inside readOnly tx boundary
        System.out.println("Active DTO summaries count: " + active.size());
        System.out.println("Statuses: " + active.stream().map(OrderSummaryView::status).toList());
        // Output:
        // Active DTO summaries count: 2
        // Statuses: [PAID, PAID]
    }
}`,
    diagramImage: `${IMG_BASE}springboot-05-data-jpa-flyway-hikari.svg`,
    diagramCaption:
      'OSIV=false production boundary, Flyway vs ddl-auto=validate, Sequence batching, and HikariCP metrics',
    tags: ['spring-boot', 'spring-data-jpa', 'flyway', 'hikaricp', 'osiv'],
    updatedAt: '2026-11-29',
    createdAt: 1764216600000,
  },
];
