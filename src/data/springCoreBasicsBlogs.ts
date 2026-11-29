import type { BlogPost } from './blogsPortal';

const IMG_BASE = `${import.meta.env.BASE_URL}images/`;

export const SPRING_CORE_BASICS_BLOGS: BlogPost[] = [
  {
    id: 'blog-spring-01-ioc-di-containers',
    title: '01. Spring IoC Container: BeanFactory vs ApplicationContext & Dependency Injection Types',
    course: 'Spring Core',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Master Inversion of Control (IoC), BeanFactory lazy loading vs ApplicationContext eager singleton initialization, BeanDefinitionRegistry internals, and why Constructor DI beats Field @Autowired.',
    theoryDefinition:
      'Inversion of Control (IoC) delegates object creation, wiring, and lifecycle orchestration to the Spring IoC Container (BeanFactory / ApplicationContext), decoupling application modules through Dependency Injection (DI) over interfaces rather than hard-coded new instantiation.',
    hinglishContent: `Spring Framework ki poori neev do pillars par tiki hai: **Inversion of Control (IoC)** aur **Dependency Injection (DI)**. Pehle traditional Java me \`OrderService\` khud \`new MySqlOrderRepo()\` banata tha (tight coupling). Spring IoC me ye control framework ke paas chala jata hai — container objects (Beans) banata hai, wire karta hai, aur zaroorat ke hisaab se inject karta hai.

1. **BeanFactory vs ApplicationContext (Interview Classic)**:
- **\`BeanFactory\`** root basic container hai (\`DefaultListableBeanFactory\`). Ye **lazy loading** karta hai — matlab jab tak aap explicitly \`getBean()\` call na karein tab tak bean create hi nahi hota. Memory-constrained micro devices ke liye theek hai, par runtime surprises de sakta hai.
- **\`ApplicationContext\`** \`BeanFactory\` ko extend karta hai aur enterprise features add karta hai: **eager singleton pre-instantiation** at startup, AOP integration, \`MessageSource\` (i18n), \`ApplicationEventPublisher\`, \`ResourceLoader\`, aur \`Environment\`. Kyunki ye startup par hi saare non-lazy singletons bana deta hai, missing dependency ya invalid config errors **boot time par hi pakde jate hain** (production traffic aane ke baad 2 AM par nahi!).

2. **Container Internals — BeanDefinition se Singleton Cache tak**:
Jab \`AnnotationConfigApplicationContext\` ya Spring Boot start hota hai, Spring pehle \`@Configuration\` aur \`@ComponentScan\` classes read karke sirf blueprints banata hai jinhe **\`BeanDefinition\`** kehte hain (\`BeanDefinitionRegistry\` me store hote hain — isme className, scope, lazyInit, dependsOn hota hai). Iske baad \`BeanFactoryPostProcessor\` in definitions ko modify kar sakta hai (jaise \`PropertySourcesPlaceholderConfigurer\` \`\${...}\` placeholders resolve karta hai) **is se pehle ki koi bhi bean instance allocate ho**. Phir actual singleton beans create hokar container ke internal \`ConcurrentHashMap\` singleton cache me store hote hain.

3. **Dependency Injection Types (Constructor vs Setter vs Field)**:
- **Constructor Injection (Gold Standard)**: Dependencies \`private final\` banti hain (guaranteed non-null & immutable), bina Spring container ke plain JUnit test me \`new OrderService(mockRepo)\` likhna super easy hota hai, aur **Single Responsibility Principle (SRP)** violation turant dikh jata hai agar constructor me 8 dependencies aa jayein. Spring 4.3+ me single constructor par \`@Autowired\` likhna optional hai.
- **Setter Injection**: Sirf optional ya dynamically reconfigurable dependencies ke liye use karein.
- **Field \`@Autowired\` (Anti-Pattern)**: Class ke andar chhupa coupling badhata hai, \`final\` fields nahi ban sakte, aur unit tests me reflection ya poora Spring context chahiye hota hai.`,
    englishInterview: `In Spring Core, Inversion of Control shifts the responsibility of instantiating, wiring, and managing object lifecycles from application code to the Spring IoC Container. Dependency Injection is the concrete mechanism used to supply collaborators into a class rather than constructing them directly with new, promoting loose coupling and interface-driven testing.

Spring offers two main container levels: BeanFactory and ApplicationContext. BeanFactory is the foundational interface implementing lazy bean initialization on demand via getBean. ApplicationContext extends BeanFactory with eager pre-instantiation of non-lazy singletons at startup alongside AOP proxying, internationalization, event publishing, Environment abstraction, and Resource loading. Eager singleton initialization is essential in production because misconfigured wiring or missing dependencies fail fast during startup rather than throwing surprises on the first live request.

Internally, the container scans configurations to register BeanDefinition metadata inside a BeanDefinitionRegistry before creating any object instances. BeanFactoryPostProcessors such as PropertySourcesPlaceholderConfigurer can inspect or mutate these definitions before instantiation begins, after which ready singletons are cached in DefaultListableBeanFactory.

Among the three DI styles, I strongly enforce Constructor Injection because it guarantees immutable final collaborators, prevents partially initialized objects, exposes circular dependencies early, and keeps classes trivially unit-testable without reflection. Setter injection suits truly optional dependencies, whereas field injection hides class bloat and couples tests to the container.`,
    codeExample: `import org.springframework.context.annotation.*;

public class IocAndConstructorDiDemo {
    interface PaymentGateway { String charge(int amount); }

    @Component
    static class StripeGateway implements PaymentGateway {
        public String charge(int amount) { return "CHARGED-" + amount + "-STRIPE"; }
    }

    @Component
    static class CheckoutService {
        private final PaymentGateway gateway; // immutable final via constructor DI
        CheckoutService(PaymentGateway gateway) { this.gateway = gateway; }
        String pay(int amount) { return gateway.charge(amount); }
    }

    @Configuration
    @ComponentScan(basePackageClasses = IocAndConstructorDiDemo.class)
    static class AppConfig {}

    public static void main(String[] args) {
        try (var ctx = new AnnotationConfigApplicationContext(AppConfig.class)) {
            var service = ctx.getBean(CheckoutService.class);
            // Input: AnnotationConfigApplicationContext wiring StripeGateway -> CheckoutService.pay(500)
            System.out.println("Result: " + service.pay(500));
            System.out.println("Contains bean: " + ctx.containsBean("iocAndConstructorDiDemo.CheckoutService"));
            // Output:
            // Result: CHARGED-500-STRIPE
            // Contains bean: true
        }
    }
}`,
    diagramImage: `${IMG_BASE}spring-01-ioc-di-containers.svg`,
    diagramCaption:
      'Spring IoC container startup pipeline, BeanDefinition vs BeanFactoryPostProcessor, and Constructor vs Field DI',
    tags: ['spring-core', 'ioc', 'dependency-injection', 'application-context'],
    updatedAt: '2026-11-29',
    createdAt: 1764216000000,
  },
  {
    id: 'blog-spring-02-bean-lifecycle-bpp',
    title: '02. Spring Bean Lifecycle: Instantiation, BeanPostProcessor, Aware & Destruction Hooks',
    course: 'Spring Core',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Walk step-by-step through the Spring Bean lifecycle from Constructor instantiation and Aware callbacks to BeanPostProcessor before/after initialization (where AOP proxies wrap) and graceful @PreDestroy shutdown.',
    theoryDefinition:
      'Every Spring singleton bean traverses a deterministic lifecycle: instantiation and property population, Aware interface callbacks, BeanPostProcessor pre/post initialization hooks (including @PostConstruct and InitializingBean), AOP proxy wrapping, and container-managed destruction.',
    hinglishContent: `Spring interviews ka ek high-frequency architectural sawal hai: **"Ek Spring Bean create hone se destroy hone tak exactly kaun-kaun se lifecycle steps se guzarta hai, aur AOP proxy kis stage par banta hai?"** Upar diagram me exact sequence number-wise dekhiye.

1. **Exact 7-Step Creation & Shutdown Sequence**:
- **Step 1 — Instantiation**: JVM bean ka constructor call karke object allocate karti hai.
- **Step 2 — Populate Properties**: Dependencies (constructor args already done, ab setter aur \`@Value\` / \`@Autowired\` fields) inject hoti hain.
- **Step 3 — Aware Callbacks**: Agar bean ne \`BeanNameAware\`, \`BeanFactoryAware\`, ya \`ApplicationContextAware\` implement kiya hai to Spring unhe callbacks deta hai (modern apps me directly constructor DI prefer karte hain instead of Aware).
- **Step 4 — \`BeanPostProcessor.postProcessBeforeInitialization()\`**: Har bean instance par run hota hai. Yahin par **\`CommonAnnotationBeanPostProcessor\`** aapka **\`@PostConstruct\`** method execute karta hai!
- **Step 5 — Initialization Callbacks**: Agar bean ne \`InitializingBean\` implement kiya hai to \`afterPropertiesSet()\` chalta hai, phir \`@Bean(initMethod = "init")\` method chalta hai.
- **Step 6 — \`BeanPostProcessor.postProcessAfterInitialization()\`**: **Sabse crucial step!** \`AnnotationAwareAspectJAutoProxyCreator\` (AOP, \`@Transactional\`, \`@Async\`, \`@Cacheable\`) yahin par real bean ko **JDK/CGLIB Proxy** me wrap karke container ko return karta hai!
- **Step 7 — Destruction**: Jab \`ctx.close()\` ya JVM shutdown hook chalta hai: **\`@PreDestroy\`** -> \`DisposableBean.destroy()\` -> \`@Bean(destroyMethod = "close")\`.

2. **Constructor vs \`@PostConstruct\` vs \`ApplicationReadyEvent\`**:
- Constructor ke andar \`@Autowired\` / \`@Value\` setter fields null hoti hain, lekin \`@PostConstruct\` me saari injected dependencies ready milti hain.
- **Production Pitfall**: \`@PostConstruct\` me heavy DB migration ya external HTTP calls karne se app startup timeout ho sakta hai (Kubernetes readiness probe fail!). Heavy warmup ko \`@EventListener(ApplicationReadyEvent.class)\` me rakhein.
- Remember **BFPP vs BPP**: \`BeanFactoryPostProcessor\` sirf ek baar **metadata (\`BeanDefinition\`)** par chalta hai before beans exist, jabki \`BeanPostProcessor\` **har live bean instance** par chalta hai. Standalone Java main me \`ctx.registerShutdownHook()\` lagana zaroori hai taaki \`@PreDestroy\` gracefully fire ho. Ek extra tip: custom \`SmartLifecycle\` beans \`getPhase()\` ke zariye graceful startup aur Kubernetes \`SIGTERM\` shutdown ordering control karte hain (pehle Kafka consumers stop karo, phir DB pools close karo)!`,
    englishInterview: `Knowing the exact Spring Bean lifecycle is vital when debugging proxy wrapping, null properties during initialization, or resource leaks at shutdown. After the container loads BeanDefinitions and runs BeanFactoryPostProcessors, each singleton bean follows a strict sequence.

First, Spring instantiates the object via its constructor and populates setter and field dependencies. Next, it invokes any implemented Aware callbacks such as BeanNameAware and ApplicationContextAware. Then the bean passes through BeanPostProcessor.postProcessBeforeInitialization, which is where CommonAnnotationBeanPostProcessor executes @PostConstruct methods once all dependencies are injected. Afterward, InitializingBean.afterPropertiesSet and custom @Bean initMethod callbacks run.

Crucially, AOP, @Transactional, and @Async proxies are created during BeanPostProcessor.postProcessAfterInitialization via auto-proxy creators, wrapping the initialized target object before placing it in the singleton cache. On graceful context shutdown via close() or registerShutdownHook(), Spring triggers @PreDestroy, DisposableBean.destroy, and custom destroyMethod hooks in order.

A key architectural distinction is BeanFactoryPostProcessor versus BeanPostProcessor: BFPPs transform BeanDefinition metadata before any bean instance exists, whereas BPPs wrap or customize actual bean instances. In production, I keep @PostConstruct lightweight and fast—moving external warmup work to ApplicationReadyEvent listeners so Kubernetes startup probes remain reliable—implement SmartLifecycle when phased shutdown ordering is required, and remember that Spring never invokes @PreDestroy on prototype-scoped beans.`,
    codeExample: `import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import org.springframework.beans.factory.BeanNameAware;
import org.springframework.beans.factory.config.BeanPostProcessor;
import org.springframework.context.annotation.*;

public class BeanLifecycleDemo {
    static class AuditWorker implements BeanNameAware {
        private String assignedName;
        AuditWorker() { System.out.println("1. Constructor"); }
        @Override public void setBeanName(String name) { this.assignedName = name; System.out.println("2. BeanNameAware: " + name); }
        @PostConstruct void init() { System.out.println("4. @PostConstruct ready for: " + assignedName); }
        @PreDestroy void cleanup() { System.out.println("6. @PreDestroy cleanup executed"); }
    }

    @Configuration
    static class LifecycleConfig implements BeanPostProcessor {
        @Bean AuditWorker auditWorker() { return new AuditWorker(); }
        @Override
        public Object postProcessBeforeInitialization(Object bean, String name) {
            if (bean instanceof AuditWorker) System.out.println("3. BPP BeforeInit");
            return bean;
        }
        @Override
        public Object postProcessAfterInitialization(Object bean, String name) {
            if (bean instanceof AuditWorker) System.out.println("5. BPP AfterInit (Proxy step)");
            return bean;
        }
    }

    public static void main(String[] args) {
        try (var ctx = new AnnotationConfigApplicationContext(LifecycleConfig.class)) {
            // Input: AnnotationConfigApplicationContext initializing AuditWorker + BeanPostProcessor
            ctx.getBean(AuditWorker.class);
        }
        // Output:
        // 1. Constructor
        // 2. BeanNameAware: auditWorker
        // 3. BPP BeforeInit
        // 4. @PostConstruct ready for: auditWorker
        // 5. BPP AfterInit (Proxy step)
        // 6. @PreDestroy cleanup executed
    }
}`,
    diagramImage: `${IMG_BASE}spring-02-bean-lifecycle-bpp.svg`,
    diagramCaption:
      '7-step Spring Bean Lifecycle showing Aware hooks, @PostConstruct, BeanPostProcessor AOP proxy wrapping, and @PreDestroy',
    tags: ['spring-core', 'bean-lifecycle', 'beanpostprocessor', 'postconstruct'],
    updatedAt: '2026-11-29',
    createdAt: 1764215900000,
  },
  {
    id: 'blog-spring-03-bean-scopes-proxies',
    title: '03. Bean Scopes (Singleton vs Prototype) & Scoped Proxy Lookup Injection Trap',
    course: 'Spring Core',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Differentiate Spring Singleton (per container) vs GoF Singleton (per ClassLoader), handle Prototype destruction responsibility, and solve the Singleton-injects-Prototype bug cleanly using ObjectProvider or ScopedProxyMode.',
    theoryDefinition:
      'Spring bean scopes control instance multiplicity and lifecycle boundaries (singleton per ApplicationContext, prototype per lookup, and web request/session scopes), requiring ObjectProvider or scoped CGLIB proxies whenever a longer-lived singleton consumes a shorter-lived collaborator.',
    hinglishContent: `Spring ki default scope **\`singleton\`** hoti hai, lekin iska matlab GoF (Gang of Four) singleton se thoda alag hai — aur jab ek \`singleton\` service ke andar \`prototype\` ya \`request\`-scoped bean inject kiya jata hai, tab ek classic hidden production bug paida hota hai!

1. **Spring Singleton vs GoF Singleton**:
GoF Singleton poore JVM ClassLoader me ek static instance hota hai. **Spring Singleton ek \`ApplicationContext\` (IoC container) ke andar per bean-name ek instance hota hai.** Agar aap 2 alag Spring contexts banayein, dono me apna-apna singleton instance hoga. By default saare Spring controllers aur services **stateless** hone chahiye kyunki hazaron HTTP threads ek hi singleton instance par concurrent calls karte hain — agar aapne singleton bean me mutable instance variable (jaise \`private int count;\` ya \`List\`) rakha, to instant **Thread-Safety race bug** aa jayega!

2. **\`prototype\` Scope & Destruction Trap**:
\`@Scope("prototype")\` mark karne par har \`getBean()\` ya injection point par ek brand-new instance create hota hai. Lekin dhyan rakhein: **Spring Prototype beans create karke client ko saunp deta hai aur reference bhool jata hai — matlab Spring prototype beans par \`@PreDestroy\` KABHI call nahi karta!** Unhe manually close karna caller ki zimmedari hai.

3. **Classic Scope Mismatch Bug (Singleton -> Prototype / Request)**:
Maan lijiye aapke paas \`OrderService\` (Singleton) hai jo constructor me \`TaskContext\` (Prototype ya Request scope) inject karta hai:
\`\`\`java
@Service
class OrderService {
    private final TaskContext ctx; // BUG: injected ONCE when Singleton was built!
}
\`\`\`
Kyunki \`OrderService\` startup par sirf ek baar construct hua, usme \`TaskContext\` ka wahi pehla instance **permanently freeze** ho jayega! Har user request usi ek instance par overwrite karegi — total data corruption!

4. **3 Clean Fixes**:
- **Fix 1 (Cleanest — \`ObjectProvider<T>\`)**: Constructor me \`ObjectProvider<TaskContext>\` inject karein aur method ke andar \`provider.getObject()\` call karein. Har baar fresh prototype/request bean milega, aur zero CGLIB proxy overhead hai.
- **Fix 2 (\`ScopedProxyMode.TARGET_CLASS\`)**: \`@RequestScope\` ya \`@Scope(value = "prototype", proxyMode = ScopedProxyMode.TARGET_CLASS)\` lagayein. Spring real bean ki jagah ek proxy stub inject karta hai jo har method call par container se live bean fetch karta hai.
- **Fix 3 (\`@Lookup\`)**: Method par \`@Lookup\` lagane se Spring CGLIB subclass generate karke fresh \`getBean()\` return karta hai.`,
    englishInterview: `Spring supports singleton (default), prototype, and web-aware scopes such as request, session, and application. Unlike a Gang-of-Four singleton that guarantees one instance per ClassLoader, a Spring singleton is unique per bean name per ApplicationContext. Because multiple request threads invoke the same singleton bean concurrently, singleton services and controllers must remain stateless or protect mutable state properly.

A prototype-scoped bean produces a fresh instance on every injection point or getBean call. Crucially, Spring relinquishes lifecycle tracking after delivering a prototype bean, meaning @PreDestroy callbacks are never invoked on prototype beans and callers must release heavy resources manually.

A common production bug happens when a long-lived singleton injects a prototype or request-scoped collaborator directly via its constructor: dependency resolution runs once when the singleton starts, silently caching that single collaborator instance across all subsequent requests.

To resolve scope mismatch cleanly, my preferred solution is injecting ObjectProvider<T> (an improvement over ObjectFactory) and calling getObject() per execution, which avoids proxy magic and preserves testability. Alternatively, for web scopes like @RequestScope, Spring enables ScopedProxyMode.TARGET_CLASS by default so the singleton holds a lightweight CGLIB proxy that delegates dynamically to the active request's underlying bean; @Lookup method injection is a third CGLIB-based option.`,
    codeExample: `import org.springframework.beans.factory.ObjectProvider;
import org.springframework.context.annotation.*;
import java.util.concurrent.atomic.AtomicInteger;

public class BeanScopesAndProxyTrapDemo {
    static class JobTicket {
        private static final AtomicInteger SEQ = new AtomicInteger(100);
        final int id = SEQ.incrementAndGet();
    }

    static class ReportRunner {
        private final ObjectProvider<JobTicket> ticketProvider; // avoids stale singleton freeze
        ReportRunner(ObjectProvider<JobTicket> ticketProvider) { this.ticketProvider = ticketProvider; }
        int runOnce() { return ticketProvider.getObject().id; }
    }

    @Configuration
    static class ScopeConfig {
        @Bean @Scope("prototype") JobTicket jobTicket() { return new JobTicket(); }
        @Bean ReportRunner reportRunner(ObjectProvider<JobTicket> p) { return new ReportRunner(p); }
    }

    public static void main(String[] args) {
        try (var ctx = new AnnotationConfigApplicationContext(ScopeConfig.class)) {
            var runner1 = ctx.getBean(ReportRunner.class);
            var runner2 = ctx.getBean(ReportRunner.class);

            // Input: 2 getBean calls on singleton ReportRunner invoking prototype JobTicket via ObjectProvider
            System.out.println("Same singleton runner? " + (runner1 == runner2));
            System.out.println("First ticket id: " + runner1.runOnce());
            System.out.println("Second ticket id: " + runner1.runOnce());
            // Output:
            // Same singleton runner? true
            // First ticket id: 101
            // Second ticket id: 102
        }
    }
}`,
    diagramImage: `${IMG_BASE}spring-03-bean-scopes-proxies.svg`,
    diagramCaption:
      'Spring Singleton vs Prototype lifecycle rules and resolving scope mismatch via ObjectProvider or ScopedProxyMode',
    tags: ['spring-core', 'bean-scopes', 'prototype', 'objectprovider', 'scoped-proxy'],
    updatedAt: '2026-11-29',
    createdAt: 1764215800000,
  },
  {
    id: 'blog-spring-04-autowiring-qualifiers',
    title: '04. Component Scanning, @Configuration CGLIB Proxies, @Primary/@Qualifier & Circular Deps',
    course: 'Spring Core',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Resolve autowiring ambiguity (@Primary, @Qualifier, Map<String, Service> strategy injection), master @Configuration Full Mode vs Lite Mode CGLIB proxying, and fix circular dependencies cleanly.',
    theoryDefinition:
      'Spring resolves @Autowired dependencies primarily by type then by qualifier/name, safeguards @Bean inter-method singleton semantics through @Configuration CGLIB proxying (proxyBeanMethods = true), and detects cyclic dependency graphs at startup.',
    hinglishContent: `Spring annotations roz use karne ke baad bhi 3 deep concepts aksar interview me confuse karte hain: **Autowiring Ambiguity**, **\`@Configuration\` Full vs Lite mode**, aur **Circular Dependencies (3-Level Cache)**!

1. **Stereotypes & Autowiring Ambiguity Resolution**:
\`@Component\` generic bean stereotype hai; \`@Service\`, \`@Repository\`, aur \`@Controller\` uski specializations hain (bonus: **\`@Repository\`** persistence technology-specific SQL exceptions ko Spring ke unified unchecked \`DataAccessException\` me translate karta hai!). Jab ek interface ke 2 implementations (\`StripeGateway\` aur \`RazorpayGateway\`) hon, Spring \`NoUniqueBeanDefinitionException\` throw karta hai:
- **\`@Primary\`**: Default fallback bean mark karein.
- **\`@Qualifier("razorpay")\`**: Specific injection point par exact bean pick karein.
- **Strategy Pattern Injection (Senior Trick!)**: Constructor me directly \`Map<String, PaymentGateway>\` ya \`List<PaymentGateway>\` inject kar lijiye — Spring saare beans automatically inject kar dega! Zero \`if-else\` switch boilerplate!

2. **\`@Configuration\` Full Mode vs Lite Mode (\`proxyBeanMethods = false\`)**:
Dekhiye ye amazing internal trick:
\`\`\`java
@Configuration
public class AppConfig {
    @Bean Repo repo() { return new Repo(); }
    @Bean Service service() { return new Service(repo()); } // inter-bean method call!
}
\`\`\`
Normal Java me \`repo()\` do baar call hone par 2 objects banenge, lekin \`@Configuration\` (**\`proxyBeanMethods = true\`** default) par Spring is class ka ek **CGLIB subclass proxy** banata hai! Jab \`service()\` \`repo()\` call karta hai, proxy intercept karke already-created Singleton \`repo\` bean return karta hai. Agar aapne \`@Bean\` methods \`@Component\` class ke andar likhin (ya \`proxyBeanMethods = false\` set kiya — ise **Lite Mode** kehte hain), to koi CGLIB proxy nahi banegi aur \`repo()\` directly call karne par naya non-managed instance ban jayega! Agar inter-bean direct calls nahi hain (bas parameters me inject kar rahe hain), to \`proxyBeanMethods = false\` startup fast aur memory light banata hai.

3. **Circular Dependencies (A <-> B) & 3-Level Cache**:
Spring Boot 2.6+ ne circular dependencies **by default block** kar di hain! Constructor cycle (\`A(B)\` aur \`B(A)\`) kabhi resolve nahi ho sakti aur \`BeanCurrentlyInCreationException\` deti hai. Purane setter/field cycles ko Spring **3-Level Singleton Cache** (\`singletonObjects\`, \`earlySingletonObjects\`, \`singletonFactories\` ObjectFactory) se solve karta tha — par wo architecture smell hai. **Real Production Fix**: Shared logic ko teesri \`Service C\` me extract karein, ya \`ApplicationEvent\` use karein, ya edge case me ek parameter par \`@Lazy\` lagayein (flag \`allow-circular-references=true\` enable karna avoid karein).`,
    englishInterview: `Spring autowiring first resolves dependencies by type and falls back to qualifiers or parameter names when multiple candidates exist. If ambiguity remains, Spring throws NoUniqueBeanDefinitionException unless disambiguated by marking a default with @Primary or targeting a specific bean via @Qualifier. For dynamic strategy selection, injecting Map<String, Strategy> or List<Strategy> automatically collects every active implementation without manual switch logic. Also note that @Repository adds a PersistenceExceptionTranslationPostProcessor benefit beyond @Component semantics.

A critical distinction in Java config is @Configuration Full Mode versus Lite Mode. With default proxyBeanMethods = true, Spring wraps @Configuration classes in a CGLIB subclass proxy so calling one @Bean method from another intercepts and returns the managed singleton instance from the container. Placing @Bean methods inside a plain @Component or setting proxyBeanMethods = false uses Lite Mode—skipping CGLIB proxying for faster startup, but meaning inter-method calls instantiate raw unmanaged objects unless dependencies are passed as method parameters.

Circular dependencies arise when Bean A requires Bean B and vice versa. Constructor-based cycles fail immediately with BeanCurrentlyInCreationException, whereas legacy setter/field cycles relied on Spring's three-level singleton cache (including singletonFactories to expose early AOP proxies). Since Spring Boot 2.6 disables circular references by default, the clean fix is refactoring shared collaborators into a third service, decoupling via ApplicationEvents, or applying @Lazy selectively.`,
    codeExample: `import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.annotation.*;
import java.util.Map;

public class QualifiersAndConfigProxyDemo {
    interface Notifier { String send(String msg); }

    @Configuration
    static class NotificationConfig {
        @Bean @Primary Notifier emailNotifier() { return m -> "EMAIL:" + m; }
        @Bean @Qualifier("sms") Notifier smsNotifier() { return m -> "SMS:" + m; }

        @Bean AlertHub alertHub(Notifier primary, Map<String, Notifier> all) {
            return new AlertHub(primary, all);
        }
    }

    static class AlertHub {
        final Notifier primary;
        final Map<String, Notifier> strategies;
        AlertHub(Notifier primary, Map<String, Notifier> strategies) {
            this.primary = primary; this.strategies = strategies;
        }
    }

    public static void main(String[] args) {
        try (var ctx = new AnnotationConfigApplicationContext(NotificationConfig.class)) {
            var hub = ctx.getBean(AlertHub.class);
            // Input: @Primary emailNotifier + @Qualifier("sms") smsNotifier injected into AlertHub
            System.out.println("Primary output: " + hub.primary.send("Down"));
            System.out.println("SMS strategy output: " + hub.strategies.get("smsNotifier").send("OTP"));
            // Output:
            // Primary output: EMAIL:Down
            // SMS strategy output: SMS:OTP
        }
    }
}`,
    diagramImage: `${IMG_BASE}spring-04-autowiring-qualifiers.svg`,
    diagramCaption:
      'Autowiring ambiguity resolution (@Primary/@Qualifier/Map), @Configuration CGLIB proxyBeanMethods, and Circular Dependency fixes',
    tags: ['spring-core', 'autowiring', 'configuration', 'cglib', 'circular-dependency'],
    updatedAt: '2026-11-29',
    createdAt: 1764215700000,
  },
  {
    id: 'blog-spring-05-profiles-env-properties',
    title: '05. Profiles, Environment, @Value vs @ConfigurationProperties & Property Precedence',
    course: 'Spring Core',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Control environment-specific wiring with @Profile, master Spring property override precedence (CLI args > Env Vars > external YAML), and adopt immutable @ConfigurationProperties Java Records with fail-fast validation.',
    theoryDefinition:
      'Spring Environment unifies active Profiles and hierarchical PropertySources into a single lookup abstraction, while @ConfigurationProperties provides type-safe, relaxed-bound, Bean-Validated configuration trees superior to scattered @Value fields.',
    hinglishContent: `Real-world Java apps local laptop, staging, aur production me alag-alag credentials, timeouts aur implementations use karti hain. Spring ye cleanly **\`@Profile\`**, **\`Environment\`**, aur **\`@ConfigurationProperties\`** ke zariye handle karta hai.

1. **\`@Profile\` & Active Environment**:
\`@Profile("prod")\` ya negative expression \`@Profile("!dev")\` mark karke aap beans ya poori \`@Configuration\` classes ko sirf specific environments me register karte hain (e.g., local me \`MockS3Storage\`, prod me \`AwsS3Storage\`). Activate karne ke liye CLI flag \`--spring.profiles.active=prod,aws\` ya OS env var \`SPRING_PROFILES_ACTIVE=prod\` pass karte hain. \`Environment.getActiveProfiles()\` programmatically check bhi kar sakta hai.

2. **PropertySource Override Precedence (High -> Low)**:
Jab same key multiple jagah ho (jaise \`server.port\` ya \`db.url\`), Spring kis ko jeetata hai? Ye order interview aur Kubernetes debugging me bahut kaam aata hai:
1. Command-line arguments (\`--app.timeout=5s\`) — **Highest priority**
2. OS Environment variables (\`APP_TIMEOUT=5s\`) — Docker/K8s secrets yahin se override karte hain!
3. External \`application-{profile}.yml\` / \`application.yml\` (current working dir / \`/config\`)
4. Packaged JAR ke andar \`classpath:application-{profile}.yml\`
5. \`@PropertySource\` annotations aur default inline properties.

3. **\`@Value\` vs \`@ConfigurationProperties\` (Why Records Win)**:
- **\`@Value("\${mail.port:25}")\`**: 1-2 simple flags ya SpEL expressions (\`#{...}\`) ke liye theek hai. Lekin isme **relaxed binding** weak hai, nested \`List\`/\`Map\` binding mushkil hai, aur aap group par Bean Validation (\`@NotBlank\`, \`@Min\`) nahi laga sakte. **Trap**: Kabhi bhi \`static\` field par \`@Value\` directly mat lagaiye — wo hamesha \`null\` reh jayegi!
- **\`@ConfigurationProperties(prefix = "mail")\`**: Enterprise standard!
  - **Relaxed Binding**: YAML me \`max-retries\`, Java me \`maxRetries\`, aur OS Env me \`MAIL_MAX_RETRIES\` — teeno automatically map hote hain!
  - **Immutable Java 16+ Records**: \`@Validated @ConfigurationProperties("mail") public record MailProps(@NotBlank String host, @Min(1) int port, Duration timeout) {}\` — Spring startup par hi invalid/blank property milte hi app fail-fast kar dega, aur \`"5s"\` ko cleanly \`java.time.Duration\` me convert kar dega! Saath hi \`spring-boot-configuration-processor\` add karne par IDE autocomplete \`spring-configuration-metadata.json\` bhi automatic generate ho jata hai, aur Kubernetes ConfigMap reload patterns ke saath cleanly work karta hai.`,
    englishInterview: `Spring separates environment selection from configuration binding through the Environment abstraction and Profiles. Annotating beans or @Configuration classes with @Profile("prod") or negations like @Profile("!test") ensures environment-specific collaborators are only registered when matching profiles are activated via spring.profiles.active or Spring Boot config-data imports.

When multiple property sources define the same key, Spring resolves values in strict precedence: command-line arguments override OS environment variables, which override external profile-specific configuration files, which in turn override packaged classpath YAML files and @PropertySource defaults. This layered hierarchy allows immutable Docker/JAR artifacts to receive runtime secrets and overrides cleanly across Kubernetes environments without rebuilding binaries.

For reading properties into code, I distinguish @Value from @ConfigurationProperties. @Value("\${key:default}") suits isolated scalar flags or SpEL expressions, though injecting @Value directly into static fields fails silently as null. However, @Value scatters keys across services, lacks rich validation, and struggles with complex nested structures.

In production systems, I strongly prefer @ConfigurationProperties—ideally backed by immutable Java Records with @Validated Jakarta constraints like @NotBlank and @Min. It supports relaxed binding across kebab-case YAML, camelCase Java, and UPPER_SNAKE_CASE environment variables, auto-converts rich types like Duration and DataSize, generates IDE metadata, and enforces fail-fast validation at startup before broken configuration reaches production traffic.`,
    codeExample: `import org.springframework.context.annotation.*;
import org.springframework.core.env.*;
import java.util.Map;

public class ProfilesAndEnvPrecedenceDemo {
    interface MailClient { String mode(); }

    @Configuration
    @PropertySource("classpath:missing-optional.properties") // ignored if ignoreResourceNotFound=true
    static class EnvConfig {
        @Bean @Profile("dev") MailClient devMail(Environment env) {
            return () -> "DEV-SANDBOX timeout=" + env.getProperty("mail.timeout", "2s");
        }
        @Bean @Profile("prod") MailClient prodMail(Environment env) {
            return () -> "PROD-SMTP timeout=" + env.getProperty("mail.timeout", "10s");
        }
    }

    public static void main(String[] args) {
        try (var ctx = new AnnotationConfigApplicationContext()) {
            ctx.getEnvironment().setActiveProfiles("prod");
            ctx.getEnvironment().getPropertySources().addFirst(
                new MapPropertySource("cliOverride", Map.of("mail.timeout", "5s"))
            );
            ctx.register(EnvConfig.class);
            ctx.refresh();

            // Input: activeProfile="prod" + highest-precedence MapPropertySource mail.timeout="5s"
            System.out.println("Bean output: " + ctx.getBean(MailClient.class).mode());
            System.out.println("Dev bean exists? " + ctx.containsBean("devMail"));
            // Output:
            // Bean output: PROD-SMTP timeout=5s
            // Dev bean exists? false
        }
    }
}`,
    diagramImage: `${IMG_BASE}spring-05-profiles-env-properties.svg`,
    diagramCaption:
      'Spring Profiles, PropertySource override precedence, and @Value vs @ConfigurationProperties Java Record validation',
    tags: ['spring-core', 'profiles', 'environment', 'configurationproperties', 'value'],
    updatedAt: '2026-11-29',
    createdAt: 1764215600000,
  },
];
