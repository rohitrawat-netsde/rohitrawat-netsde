import type { BlogPost } from './blogsPortal';

const IMG_BASE = `${import.meta.env.BASE_URL}images/`;

export const SPRING_CORE_ADVANCED_BLOGS: BlogPost[] = [
  {
    id: 'blog-spring-06-aop-jdk-cglib-proxies',
    title: '06. Spring AOP Internals: JDK Dynamic Proxy vs CGLIB, Advice Order & Self-Invocation',
    course: 'Spring Core',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Understand runtime proxy creation (JDK Dynamic Proxy vs CGLIB subclass), why internal this.method() self-invocation breaks @Transactional/@Async/@Cacheable, Aspect @Order precedence, and Spring AOP vs AspectJ.',
    theoryDefinition:
      'Spring AOP implements cross-cutting concerns via runtime dynamic proxies (JDK Proxy for interfaces, CGLIB subclassing for classes) wrapped during BeanPostProcessor post-initialization, intercepting external method invocations on the proxy wrapper.',
    hinglishContent: `Spring ki sabse magical annotations — **\`@Transactional\`, \`@Async\`, \`@Cacheable\`, \`@PreAuthorize\`** — sab **Spring AOP (Aspect-Oriented Programming)** proxies par chalti hain! Agar aapko proxy mechanics clear nahi hain, to production me silent bugs aate hain jo debug karna bahut mushkil hota hai.

1. **JDK Dynamic Proxy vs CGLIB Proxy**:
- **JDK Dynamic Proxy**: Java ki built-in \`java.lang.reflect.Proxy\` use karta hai. Ye sirf tab kaam karta hai jab target bean kam se kam ek **interface** implement karta ho; proxy us interface ko implement karke \`InvocationHandler\` ke through calls forward karta hai.
- **CGLIB Proxy (Spring Boot 2+ / 3+ Default)**: Ye runtime par bytecode generation se aapki target class ka ek **subclass** bana deta hai (\`proxyTargetClass = true\`), isliye interface hona zaroori nahi! **CGLIB Restrictions**: Kyunki ye subclass inheritance use karta hai, **\`final\` class**, **\`final\` methods**, aur **\`private\` methods** override/intercept nahi ho sakte (unpar \`@Transactional\` chupchaap ignore ho jayega!).

2. **The #1 Silent Production Trap: Self-Invocation (\`this.method()\`)**:
Maan lijiye \`PaymentService\` me \`process()\` public method hai jo usi class ke \`saveAudit()\` method ko \`this.saveAudit()\` karke call karta hai (aur \`saveAudit()\` par \`@Transactional(REQUIRES_NEW)\` ya \`@Async\` laga hai).
Kya \`@Async\` chalega? **BILKUL NAHI!** Kyunki caller ne proxy ko call kiya, proxy ne \`process()\` target object par chalaya, aur target object ke andar \`this\` matlab **raw unwrapped object**, NOT the proxy!
- **Best Fix**: \`saveAudit()\` ko ek alag helper Spring bean (\`AuditRecorder\`) me extract karein taaki call proxy ke through jaye!
- **Secondary Fix**: Constructor me \`ObjectProvider<PaymentService>\` inject karke \`selfProvider.getObject().saveAudit()\` call karein (never inject direct constructor self-cycle!).

3. **AOP Vocabulary, Advice Order & Spring AOP vs AspectJ**:
Pointcut = expression kahan intercept karna hai (best practice: custom annotation jaise \`@annotation(LogLatency)\` use karein broad package wildcard ke bajaye). Execution flow: **\`@Around\` (before) -> \`@Before\` -> Target -> \`@AfterReturning\` / \`@AfterThrowing\` -> \`@After\` -> \`@Around\` (after)**. Multiple aspects hone par lower **\`@Order(1)\`** outer wrapper banta hai (pehle enter, aakhir me exit). Spring AOP sirf public/protected method calls intercept karta hai; private methods ya field access intercept karne ke liye full **AspectJ** compile-time/load-time weaving chahiye.`,
    englishInterview: `Spring AOP implements cross-cutting concerns such as transactions, caching, security checks, and async dispatch using runtime proxies generated in BeanPostProcessor.postProcessAfterInitialization. Depending on configuration, Spring chooses either JDK Dynamic Proxies—which implement the bean's interfaces via InvocationHandler—or CGLIB subclass proxies, which Spring Boot enables by default so classes without interfaces can still be proxied. Because CGLIB relies on inheritance, final classes, final methods, and private methods cannot be advised.

The single most common Spring AOP failure in production is internal self-invocation. External callers hold a reference to the proxy wrapper, so calls entering from outside pass through advice interceptors. However, once execution reaches the raw target instance, invoking this.helperMethod() bypasses the proxy completely—silently skipping annotations like @Transactional, @Async, or @Cacheable. The cleanest architectural fix is extracting the advised method into a separate collaborator bean; alternatively, invoking through a lazily retrieved ObjectProvider<Self> routes the call back through the proxy.

Within an Aspect, @Around wraps @Before, target invocation, @AfterReturning or @AfterThrowing, and @After, while @Order governs nesting where lower values wrap outer layers. Unlike full AspectJ bytecode weaving, Spring AOP only intercepts Spring-managed bean method executions, keeping build pipelines simple with minimal runtime overhead.`,
    codeExample: `import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.*;
import org.springframework.context.annotation.*;

public class AopProxyAndOrderDemo {
    @Aspect
    static class TimingAspect {
        @Around("execution(* AopProxyAndOrderDemo$OrderOps.place(..))")
        public Object measure(ProceedingJoinPoint pjp) throws Throwable {
            long start = System.nanoTime();
            Object result = pjp.proceed();
            long elapsed = System.nanoTime() - start;
            return result + " [intercepted, ns>0=" + (elapsed >= 0) + "]";
        }
    }

    static class OrderOps {
        public String place(String item) { return "PLACED:" + item; }
    }

    @Configuration
    @EnableAspectJAutoProxy // CGLIB by proxyTargetClass=true or class-only bean
    static class AopConfig {
        @Bean TimingAspect timingAspect() { return new TimingAspect(); }
        @Bean OrderOps orderOps() { return new OrderOps(); }
    }

    public static void main(String[] args) {
        try (var ctx = new AnnotationConfigApplicationContext(AopConfig.class)) {
            var ops = ctx.getBean(OrderOps.class);
            // Input: @EnableAspectJAutoProxy CGLIB bean OrderOps.place("Laptop")
            System.out.println("Is CGLIB proxy? " + ops.getClass().getName().contains("SpringCGLIB"));
            System.out.println("Call output: " + ops.place("Laptop"));
            // Output:
            // Is CGLIB proxy? true
            // Call output: PLACED:Laptop [intercepted, ns>0=true]
        }
    }
}`,
    diagramImage: `${IMG_BASE}spring-06-aop-jdk-cglib-proxies.svg`,
    diagramCaption:
      'JDK Dynamic vs CGLIB Proxy mechanics, internal self-invocation bypass bug, and Aspect advice execution order',
    tags: ['spring-core', 'aop', 'cglib', 'proxy', 'self-invocation'],
    updatedAt: '2026-11-29',
    createdAt: 1764215500000,
  },
  {
    id: 'blog-spring-07-spel-events-validation',
    title: '07. ApplicationEvents (@TransactionalEventListener), SpEL Expressions & Spring Validation',
    course: 'Spring Core',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Decouple modules safely with ApplicationEventPublisher and @TransactionalEventListener(AFTER_COMMIT), avoid SpEL RCE vulnerabilities with SimpleEvaluationContext, and wire Validator + ConversionService cleanly.',
    theoryDefinition:
      'ApplicationEventPublisher enables in-process domain event decoupling with transaction-phase synchronization via @TransactionalEventListener, while SpEL provides runtime expression evaluation and Spring Validation/ConversionService enforce strongly typed domain boundaries.',
    hinglishContent: `Ek clean modular Spring application me services ek doosre ko directly call karke spaghetti dependencies nahi banatin — wo **Events**, **SpEL**, aur **Validation/Conversion** ka sahi use karti hain!

1. **ApplicationEvents & \`@TransactionalEventListener\` Trap**:
Jab \`OrderService\` order create karta hai, to Welcome Email, Loyalty Points, aur Analytics directly inject karne ke bajaye simple **\`ApplicationEventPublisher.publishEvent(new OrderCreatedEvent(id))\`** call kijiye!
- **Trap 1 (Synchronous Default)**: Normal \`@EventListener\` **synchronously same thread aur same DB transaction me** chalta hai! Agar Email listener me exception aaya, aapka poora Order save rollback ho jayega!
- **Trap 2 (\`@Async\` + Uncommitted DB)**: Agar aapne event listener ko sirf \`@Async\` kiya, to background thread shayad DB commit hone se **pehle** hi row read karne lage (data not found!), ya agar order transaction rollback ho gaya tab bhi customer ko "Order Confirmed" email chala jayega!
- **Real Fix**: **\`@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)\`** (+ optional \`@Async\`!). Ye guarantee deta hai ki listener sirf tabhi fire ho jab database transaction successfully commit ho chuka ho!

2. **SpEL (Spring Expression Language \`#{...}\`) & Security Rule**:
Yaad rakhein: **\`\${...}\`** property placeholder resolution hai, jabki **\`#{...}\`** dynamic SpEL runtime expression hai (jaise \`@Cacheable(key = "#user.id")\`, \`@PreAuthorize("@authz.canEdit(#id)")\`, ya Elvis null-safe \`#{systemProperties['env'] ?: 'local'}\`).
- **CRITICAL SECURITY WARNING**: Agar aap user ke diye dynamic rules ya filter strings ko parse kar rahe hain, to kabhi default **\`StandardEvaluationContext\`** mat use karein — wo Java reflection (\`T(java.lang.Runtime).getRuntime().exec(...)\`) allow karta hai (**Remote Code Execution vulnerability!**). User-facing SpEL ke liye hamesha restricted **\`SimpleEvaluationContext\`** use karein!

3. **ConversionService & Spring Validation**:
Legacy \`PropertyEditorSupport\` stateful aur non-thread-safe tha. Modern Spring stateless thread-safe **\`Converter<S, T>\`** aur **\`ConversionService\`** use karta hai (e.g., String -> \`Money\` ya custom Enum). Method-level validation ke liye service par \`@Validated\` + Jakarta constraints (\`@NotBlank\`, \`@Positive\`) lagayein, aur multi-field business checks (jaise startDate < endDate) ke liye custom \`org.springframework.validation.Validator\` compose karein — isse invalid requests domain layer chhoone se pehle hi clean error codes ke saath reject ho jati hain.`,
    englishInterview: `Spring's ApplicationEventPublisher decouples domain modules in-process without introducing circular or bloated service dependencies. By default, @EventListener runs synchronously on the publisher's thread inside the active database transaction—meaning a slow email call blocks the HTTP response, and a listener exception rolls back the core transaction. Conversely, pairing plain @EventListener with @Async risks reading uncommitted rows or emitting side effects for transactions that later roll back. Using @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT), optionally combined with @Async, guarantees side effects fire only after the database commit succeeds; for guaranteed at-least-once delivery across crashes, teams graduate to the Transactional Outbox pattern.

SpEL (#{...}) evaluates dynamic expressions across annotations such as @Value, @Cacheable, and @PreAuthorize, distinct from \${...} property placeholders. When evaluating expressions programmatically, security is paramount: StandardEvaluationContext permits arbitrary Java type access and method invocation, creating Remote Code Execution risk on untrusted strings. I restrict user-supplied expressions exclusively to SimpleEvaluationContext with read-only property accessors.

For type binding and boundary integrity, Spring replaces legacy thread-unsafe PropertyEditors with a stateless Converter<S, T> and FormattingConversionService pipeline powering @Value, @ConfigurationProperties, and MVC bindings. Paired with @Validated services using Jakarta Bean Validation and custom Spring Validator implementations for cross-field invariants like date ranges, invalid payloads fail fast with structured error codes before touching core persistence.`,
    codeExample: `import org.springframework.context.*;
import org.springframework.context.annotation.*;
import org.springframework.context.event.EventListener;
import org.springframework.expression.spel.standard.SpelExpressionParser;
import org.springframework.expression.spel.support.SimpleEvaluationContext;
import java.util.*;

public class EventsAndSafeSpelDemo {
    record OrderPlaced(String id, int amount) {}

    static class AuditListener {
        final List<String> log = new ArrayList<>();
        @EventListener void onOrder(OrderPlaced ev) { log.add(ev.id() + ":" + ev.amount()); }
    }

    public static void main(String[] args) {
        try (var ctx = new AnnotationConfigApplicationContext(AuditListener.class)) {
            ctx.publishEvent(new OrderPlaced("ORD-7", 2500));

            // Safe SpEL evaluation restricting dangerous type reflection (T(...))
            var parser = new SpelExpressionParser();
            var safeCtx = SimpleEvaluationContext.forReadOnlyDataBinding().build();
            Integer doubled = parser.parseExpression("amount * 2").getValue(safeCtx, new OrderPlaced("ORD-7", 2500), Integer.class);

            // Input: published OrderPlaced("ORD-7", 2500) + SimpleEvaluationContext expr "amount * 2"
            System.out.println("Event log: " + ctx.getBean(AuditListener.class).log);
            System.out.println("Safe SpEL output: " + doubled);
            // Output:
            // Event log: [ORD-7:2500]
            // Safe SpEL output: 5000
        }
    }
}`,
    diagramImage: `${IMG_BASE}spring-07-spel-events-validation.svg`,
    diagramCaption:
      'ApplicationEventPublisher AFTER_COMMIT pattern, Standard vs SimpleEvaluationContext SpEL safety, and ConversionService',
    tags: ['spring-core', 'events', 'spel', 'validation', 'conversionservice'],
    updatedAt: '2026-11-29',
    createdAt: 1764215400000,
  },
  {
    id: 'blog-spring-08-conditional-autoconfig',
    title: '08. Conditional Beans (@ConditionalOn*), @Import Selectors & Custom Starter Internals',
    course: 'Spring Core',
    level: 'Advanced',
    status: 'Published',
    summary:
      'See how Spring Boot Auto-Configuration works under the hood using Spring Core @Conditional, ImportSelector, ImportBeanDefinitionRegistrar, and Spring Boot 3 AutoConfiguration.imports.',
    theoryDefinition:
      'Spring @Conditional evaluates Condition predicates against ConditionContext before registering BeanDefinitions, forming the foundation alongside ImportSelector and ImportBeanDefinitionRegistrar for modular @Enable* features and Spring Boot AutoConfiguration.',
    hinglishContent: `Spring Boot ko aksar log "magic" samajhte hain, lekin uska 100% engine **Spring Core ke 3 building blocks** par chalta hai: **\`@Conditional\`**, **\`@Import\` (ImportSelector)**, aur **\`ImportBeanDefinitionRegistrar\`**! Agar aap ek custom company starter library banana chahte hain ya Spring Boot interviews crack karna chahte hain, ye topic pure gold hai.

1. **Spring Core \`@Conditional\` Mechanics**:
\`Condition\` interface me ek method hota hai: \`boolean matches(ConditionContext context, AnnotatedTypeMetadata metadata)\`. Ye tab execute hota hai jab Spring \`BeanDefinition\` register kar raha hota hai! \`ConditionContext\` se aap BeanFactory, ClassLoader, Environment, aur ResourceLoader check kar sakte hain. Spring Boot ne isi ke upar ready-made conditions banayin:
- **\`@ConditionalOnClass(RedisClient.class)\`**: Classpath par dependency hai tabhi bean register hoga.
- **\`@ConditionalOnMissingBean\`**: Sabse zaroori rule! Agar user ne khud apna \`ObjectMapper\` ya \`CacheManager\` bean define kar diya, to Spring auto-config pichhe hat jati hai!
- **\`@ConditionalOnProperty\`**: Config property \`true\` hone par hi feature ON hoga.

2. **\`@Import\` ke 3 Modes (How \`@Enable*\` Annotations Work)**:
Jab aap \`@EnableAsync\`, \`@EnableScheduling\`, ya \`@EnableJpaRepositories\` lagate hain, un annotations par \`@Import(...)\` laga hota hai:
- **Static \`@Import(Config.class)\`**: Directly dusri configuration class import karta hai.
- **\`ImportSelector\`**: Runtime annotation attributes padh kar dynamically \`String[]\` class names return karta hai jinhe register karna hai.
- **\`ImportBeanDefinitionRegistrar\`**: Direct **\`BeanDefinitionRegistry\`** ka access deta hai taaki aap programmatically proxies/interfaces (jaise JPA Repository interfaces ya Feign Clients!) register kar sakein jinki koi concrete class user ne likhi hi nahi!

3. **Spring Boot 3 \`AutoConfiguration.imports\` & Debugging**:
Purane Spring Boot 2 me \`META-INF/spring.factories\` use hoti thi. Spring Boot 3 me naya standard file path hai:
\`META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports\`
Isme har line par apni \`@AutoConfiguration(proxyBeanMethods = false)\` class ka FQCN likhte hain. Auto-config hamesha user configs ke **baad** load hoti hai taaki \`@ConditionalOnMissingBean\` sahi kaam kare (ordering control karne ke liye \`before =\` / \`after =\` attributes ya \`@AutoConfigureOrder\` use hota hai). Aur kabhi confusion ho ki kaunsa bean kyun bana ya skip hua, bas **\`--debug\`** pass karein ya \`/actuator/conditions\` dekhein — poora Condition Evaluation Report print ho jata hai!`,
    englishInterview: `Spring Boot's auto-configuration is built entirely on top of Spring Core's @Conditional, @Import, ImportSelector, and ImportBeanDefinitionRegistrar primitives. Before registering a BeanDefinition, Spring evaluates Condition.matches(ConditionContext, AnnotatedTypeMetadata), granting access to the ClassLoader, Environment, BeanFactory, and ResourceLoader without prematurely instantiating target classes.

Common Boot annotations compose this interface: @ConditionalOnClass checks whether a library exists on the classpath, @ConditionalOnProperty checks configuration flags, and @ConditionalOnMissingBean ensures auto-configured defaults yield immediately whenever application developers provide their own custom bean. For @ConditionalOnMissingBean to behave deterministically, auto-configuration classes are processed strictly after user-defined @Configuration classes, and relative ordering between starters is governed via @AutoConfiguration before and after attributes.

Features activated by @Enable* annotations rely on @Import in three ways: importing plain configuration classes, implementing ImportSelector to choose configuration classes dynamically based on annotation metadata, or implementing ImportBeanDefinitionRegistrar to register BeanDefinitions programmatically—which is how Spring Data JPA synthesizes proxies for repository interfaces at startup.

For packaging reusable internal starters in Spring Boot 3, configurations are annotated with @AutoConfiguration(proxyBeanMethods = false) and listed inside META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports rather than the legacy spring.factories key. To troubleshoot why a conditional bean matched or failed in production, running with --debug or inspecting the /actuator/conditions endpoint exposes positive and negative matches clearly.`,
    codeExample: `import org.springframework.context.annotation.*;
import org.springframework.core.type.AnnotatedTypeMetadata;

public class ConditionalAndImportDemo {
    static class FeatureFlagOn implements Condition {
        @Override
        public boolean matches(ConditionContext ctx, AnnotatedTypeMetadata md) {
            return "true".equals(ctx.getEnvironment().getProperty("feature.cache"));
        }
    }

    static class DynamicSelector implements ImportSelector {
        @Override public String[] selectImports(AnnotationMetadata importingClassMetadata) {
            return new String[]{ MetricsHelper.class.getName() };
        }
    }

    static class MetricsHelper { String tag() { return "METRICS_ACTIVE"; } }

    @Configuration
    @Import(DynamicSelector.class)
    static class StarterConfig {
        @Bean @Conditional(FeatureFlagOn.class)
        String cacheEngine() { return "IN_MEMORY_CACHE_ON"; }
    }

    public static void main(String[] args) {
        System.setProperty("feature.cache", "true");
        try (var ctx = new AnnotationConfigApplicationContext(StarterConfig.class)) {
            // Input: System property feature.cache="true" + @Import(DynamicSelector)
            System.out.println("Conditional bean: " + ctx.getBean("cacheEngine"));
            System.out.println("Imported bean: " + ctx.getBean(MetricsHelper.class).tag());
            // Output:
            // Conditional bean: IN_MEMORY_CACHE_ON
            // Imported bean: METRICS_ACTIVE
        } finally {
            System.clearProperty("feature.cache");
        }
    }
}`,
    diagramImage: `${IMG_BASE}spring-08-conditional-autoconfig.svg`,
    diagramCaption:
      '@Conditional evaluation pipeline, ImportSelector & ImportBeanDefinitionRegistrar, and Spring Boot 3 AutoConfiguration.imports',
    tags: ['spring-core', 'conditional', 'import-selector', 'auto-configuration'],
    updatedAt: '2026-11-29',
    createdAt: 1764215300000,
  },
  {
    id: 'blog-spring-09-resources-async-scheduling',
    title: '09. ResourceLoader, ThreadPoolTaskExecutor (@Async), @Scheduled & Retry/Resilience',
    course: 'Spring Core',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Avoid Fat JAR resource.getFile() crashes, replace unbounded @Async SimpleAsyncTaskExecutor defaults with MDC-propagating ThreadPoolTaskExecutor, handle @Scheduled multi-pod locking, and configure @Retryable.',
    theoryDefinition:
      'Spring Core standardizes external asset access via Resource/ResourceLoader streams and drives background execution through TaskExecutor (@Async) and TaskScheduler (@Scheduled), requiring bounded pools, context propagation decorators, and distributed coordination across clustered nodes.',
    hinglishContent: `Production incidents ki teen sabse common Spring Core wajah ye hoti hain: **Fat JAR me file read crash hona**, **\`@Async\` me OOM/lost MDC traceId**, aur **\`@Scheduled\` cron ka multi-pod server me duplicate chalna**! Aaiye teeno ka exact cure dekhte hain.

1. **\`Resource\` & \`ResourceLoader\` — Fat JAR Crash Trap**:
Spring \`Resource\` prefix ke hisaab se assets load karta hai: \`classpath:mail.html\` (\`ClassPathResource\`), \`file:/etc/cert.pem\` (\`FileSystemResource\`), ya \`https://...\` (\`UrlResource\`).
- **Classic Bug**: Developer laptop par \`resource.getFile()\` likh kar test kar leta hai. Lekin jab Spring Boot app executable **Fat JAR** me package hokar server par chalti hai, classpath resource JAR ke andar compressed entry hoti hai — OS filesystem path hi nahi hota! Turant **\`FileNotFoundException\`** phat jata hai!
- **Rule**: Classpath resources ke liye hamesha **\`resource.getInputStream()\`** use karein (inside try-with-resources), kabhi \`.getFile()\` nahi! Multiple files pattern se chahiyein to \`PathMatchingResourcePatternResolver\` (\`classpath*:schemas/*.json\`) use karein.

2. **\`@Async\` Default \`SimpleAsyncTaskExecutor\` Trap**:
Jab aap sirf \`@EnableAsync\` lagate hain aur apna custom Executor bean nahi banate, to purane Spring versions me default **\`SimpleAsyncTaskExecutor\`** threads reuse nahi karta — har call par ek **naya OS thread spawn** karta hai (unbounded concurrency -> OOM crash! Note: Boot 3+ auto-config ek \`applicationTaskExecutor\` \`ThreadPoolTaskExecutor\` deta hai jab tak aap \`AsyncConfigurer\` ya multiple executors define na kar dein, jisme aksar phir default fallback ho jata hai!).
- **Best Practice**: Hamesha named **\`ThreadPoolTaskExecutor\`** (\`corePoolSize\`, \`maxPoolSize\`, bounded \`queueCapacity\`, rejection policy) define karein aur **\`TaskDecorator\`** lagayein jo request thread ka MDC \`traceId\` / \`SecurityContext\` worker thread me copy aur cleanup kare! \`void\` return wale \`@Async\` methods ke errors catch karne ke liye \`AsyncUncaughtExceptionHandler\` lagayein (Java 21 par Boot 3.2+ \`spring.threads.virtual.enabled=true\` virtual threads support karta hai).

3. **\`@Scheduled\` & \`@Retryable\` Production Guardrails**:
By default \`@Scheduled\` ke paas sirf **1 single thread** hota hai — ek slow job baaki saare crons rok deta hai (\`spring.task.scheduling.pool.size=4\` set karein). Aur Kubernetes me 5 pods chalne par same cron **5 baar** chalega jab tak aap **ShedLock / DB distributed lock** na lagayein! \`fixedDelay\` pichhla task khatam hone ke baad wait karta hai, jabki \`fixedRate\` start time se ginta hai. Transient HTTP failures par Spring Retry (\`@Retryable\` + exponential \`@Backoff\` + \`@Recover\`) lagayein — sirf idempotent operations par!`,
    englishInterview: `Spring's Resource and ResourceLoader abstractions unify reading from classpath:, file:, and https: locations under one contract. A frequent deployment failure occurs when code calls resource.getFile() for classpath templates: it passes in an IDE against exploded target classes, then throws FileNotFoundException inside a packaged Spring Boot executable Fat JAR because entries inside an archive are not standalone OS files. Reading via resource.getInputStream() inside try-with-resources works identically everywhere.

For asynchronous execution with @Async, default configuration risks surprise behavior: in plain Spring Core or when multiple TaskExecutor beans exist without an explicit default, Spring falls back to SimpleAsyncTaskExecutor, which spawns a new unpooled thread per invocation unless configured for virtual threads. In production, I configure explicit bounded ThreadPoolTaskExecutor beans with explicit queue capacities, meaningful threadNamePrefix values, an AsyncUncaughtExceptionHandler for void methods, and a TaskDecorator that copies and clears MDC logging or SecurityContext metadata across thread boundaries.

With @Scheduled jobs, the default scheduler uses a single thread, causing slow tasks to stall unrelated schedules, and multiple application replicas will execute the same cron concurrently unless coordinated by a distributed lock such as ShedLock. I also distinguish fixedDelay (measured after completion) from fixedRate (measured from start), and restrict @Retryable with exponential @Backoff and @Recover fallbacks strictly to idempotent operations.`,
    codeExample: `import org.springframework.core.io.*;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;
import java.nio.charset.StandardCharsets;

public class ResourceAndExecutorDemo {
    public static void main(String[] args) throws Exception {
        ResourceLoader loader = new DefaultResourceLoader();
        Resource memRes = new ByteArrayResource("hello-spring-stream".getBytes(StandardCharsets.UTF_8));
        String content = new String(memRes.getInputStream().readAllBytes(), StandardCharsets.UTF_8);

        var executor = new ThreadPoolTaskExecutor();
        executor.setCorePoolSize(2);
        executor.setMaxPoolSize(4);
        executor.setQueueCapacity(20);
        executor.setThreadNamePrefix("worker-");
        executor.initialize();

        try {
            String asyncMsg = executor.submit(() -> Thread.currentThread().getName() + ":" + content).get();
            // Input: ByteArrayResource read via getInputStream() on ThreadPoolTaskExecutor(core=2, queue=20)
            System.out.println("Default loader class: " + loader.getClass().getSimpleName());
            System.out.println("Executor output: " + asyncMsg);
            // Output:
            // Default loader class: DefaultResourceLoader
            // Executor output: worker-1:hello-spring-stream
        } finally {
            executor.shutdown();
        }
    }
}`,
    diagramImage: `${IMG_BASE}spring-09-resources-async-scheduling.svg`,
    diagramCaption:
      'ResourceLoader getInputStream vs Fat JAR crash, bounded @Async ThreadPoolTaskExecutor + TaskDecorator, and @Scheduled ShedLock',
    tags: ['spring-core', 'resourceloader', 'async', 'scheduled', 'threadpool'],
    updatedAt: '2026-11-29',
    createdAt: 1764215200000,
  },
  {
    id: 'blog-spring-10-testing-aot-native',
    title: '10. Spring Core Testing: Context Caching, @MockBean vs @MockitoBean & AOT Compilation',
    course: 'Spring Core',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Keep Spring test suites fast via TestContext caching discipline, migrate @MockBean to Spring Boot 3.4+ @MockitoBean, use @SpringJUnitConfig for lightweight Core tests, and prepare beans for Spring 6 AOT / Native Image.',
    theoryDefinition:
      'The Spring TestContext Framework maximizes integration suite speed by caching ApplicationContext instances across test classes with identical configuration keys, while Spring Framework 6 Ahead-of-Time (AOT) compilation transforms dynamic classpath scanning and proxies into static build-time Java initialization code.',
    hinglishContent: `Spring projects me ek classic headache hota hai: shuru me tests 10 second me chalte the, 6 mahine baad CI pipeline 25 minute leti hai! Iska root cause **Spring TestContext Caching** aur wrong testing layers ka use hai — saath hi **Spring Framework 6+ AOT (Ahead-Of-Time)** ab modern deployment standard ban chuka hai.

1. **TestContext Caching (Why Your Suite Slows Down)**:
Jab aap \`@SpringBootTest\` ya \`@SpringJUnitConfig\` chalate hain, Spring ek heavy \`ApplicationContext\` boot karta hai aur use **cache** kar leta hai (key = ActiveProfiles + ContextLocations + MockBeans + Properties + TestPropertySource). Agar 50 test classes exact same configuration share karein, context sirf **1 baar** boot hota hai!
- **Context Thrashing Mistake**: Har test class me alag \`@MockitoBean\`, alag \`@TestPropertySource\`, ya bina soche **\`@DirtiesContext\`** lagane se cache key badal jati hai aur Spring poora container **50 baar reboot** karta hai!
- **Rule**: 80% business logic constructor-injected plain JUnit 5 + Mockito unit tests me test karein (0ms context boot!). Integration tests ek shared base configuration/Testcontainers setup use karein.

2. **\`@SpringJUnitConfig\` & \`@MockBean\` -> \`@MockitoBean\` (Spring Boot 3.4+)**:
Agar aapko sirf Spring Core wiring (\`@Configuration\`, \`@Conditional\`, AOP proxies) test karni hai bina poora web server/JPA auto-config boot kiye, to heavy \`@SpringBootTest\` ke bajaye lightweight **\`@SpringJUnitConfig(AppConfig.class)\`** use karein! Aur note karein: Spring Framework 6.2 / **Spring Boot 3.4** me purana \`@MockBean\` / \`@SpyBean\` deprecate ho kar Spring Core-native **\`@MockitoBean\`** aur **\`@MockitoSpyBean\`** ban gaya hai.

3. **Spring Framework 6+ Ahead-of-Time (AOT) & GraalVM Native Image**:
Purana Spring startup runtime par reflection, CGLIB bytecode generation, aur classpath scanning karta tha (slow cold start, high memory). **Spring AOT** build time par hi poori \`ApplicationContext\` inspect karke static Java code generate kar deta hai (direct \`BeanDefinition\` builders + pre-generated CGLIB proxies + GraalVM \`reflect-config.json\` RuntimeHints).
- **AOT Design Discipline**: Runtime reflection avoid karein, constructor DI + explicit \`@RegisterReflectionForBinding\` hints rakhein, aur yaad rakhein AOT bean definitions build time par freeze hoti hain. Long-running APIs ke liye Standard JVM + AppCDS + Virtual Threads best peak throughput deta hai, aur serverless workloads ke liye GraalVM Native Image <100ms startup deta hai!`,
    englishInterview: `The Spring TestContext Framework dramatically accelerates integration suites by caching ApplicationContext instances keyed by configuration attributes such as active profiles, context classes, property overrides, and mocked beans. When test classes repeatedly introduce bespoke @TestPropertySource overrides, varying mock sets, or indiscriminate @DirtiesContext annotations, Spring invalidates that cache and reboots the full container per class—degrading CI pipelines exponentially.

To keep suites fast, I test business logic primarily through plain JUnit 5 and Mockito unit tests enabled by constructor injection with zero Spring boot overhead. When verifying wiring, conditions, or AOP proxies specifically, lightweight @SpringJUnitConfig tests load only targeted @Configuration classes instead of booting all Spring Boot auto-configurations. Also, in Spring Framework 6.2 and Spring Boot 3.4+, the legacy Boot-only @MockBean and @SpyBean annotations are superseded by Spring Core's native @MockitoBean and @MockitoSpyBean.

Finally, Spring Framework 6 introduces Ahead-of-Time (AOT) processing to replace expensive runtime classpath scanning, reflection, and condition evaluation with generated Java initialization code and GraalVM RuntimeHints at build time. Preparing beans for AOT requires deterministic bean definitions, constructor injection, and explicit reflection hints where serialization occurs—unlocking either <100ms GraalVM Native cold starts or fast AppCDS warmups on standard HotSpot JVMs.`,
    codeExample: `import org.springframework.context.annotation.*;

public class LightweightSpringTestingPatternDemo {
    interface Clock { long nowEpoch(); }

    @Configuration
    static class CoreTestConfig {
        @Bean Clock systemClock() { return () -> 1764200000L; }
    }

    public static void main(String[] args) {
        // Pure unit test (0ms) vs lightweight Core context (only CoreTestConfig, no web auto-config)
        Clock mockClock = () -> 999L;
        long unitNow = mockClock.nowEpoch();

        try (var ctx = new AnnotationConfigApplicationContext(CoreTestConfig.class)) {
            long springNow = ctx.getBean(Clock.class).nowEpoch();
            // Input: pure mockClock (999L) vs CoreTestConfig spring bean (1764200000L)
            System.out.println("Pure unit clock: " + unitNow);
            System.out.println("Core context clock: " + springNow);
            // Output:
            // Pure unit clock: 999
            // Core context clock: 1764200000
        }
    }
}`,
    diagramImage: `${IMG_BASE}spring-10-testing-aot-native.svg`,
    diagramCaption:
      'Spring TestContext caching keys, @MockitoBean migration in Boot 3.4+, and Spring 6 AOT / Native Image build pipeline',
    tags: ['spring-core', 'testing', 'context-caching', 'mockitobean', 'aot'],
    updatedAt: '2026-11-29',
    createdAt: 1764215100000,
  },
];
