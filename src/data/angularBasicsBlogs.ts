import type { BlogPost } from './blogsPortal';

export const ANGULAR_BASICS_BLOGS: BlogPost[] = [
  {
    id: 'blog-ng-01-fundamentals-standalone',
    title: '01. Angular Architecture: Standalone Components, @if/@for & ViewEncapsulation',
    course: 'Angular',
    level: 'Beginner',
    status: 'Published',
    summary:
      'NgModule se Standalone Components migration, Angular 17+ built-in Control Flow (@if / @for track), AOT compiler, aur ViewEncapsulation CSS scoping modes.',
    theoryDefinition:
      'Modern Angular architecture replaces heavy NgModule declarations with self-contained Standalone Components bootstrapped via bootstrapApplication(). Templates are compiled Ahead-of-Time (AOT) into deterministic JavaScript render instructions using built-in control flow blocks (@if, @for with mandatory track expressions, @switch) for superior diffing speed and ViewEncapsulation modes (Emulated, None, ShadowDom) to scope component CSS rules reliably.',
    hinglishContent: `Angular 14 se 19 ke beech framework bilkul modern aur lightweight ho chuka hai! Pehle har chhote component ke liye \`NgModule\` ki boilerplate files banani padti thin, par ab **Standalone Components** modern Angular ka default standard ban chuka hai.

Diagram ke teeno architecture blocks ko step-by-step samjhein:

1. **\`NgModule\` (Legacy) vs Standalone Architecture (Angular 19 Default):**
Purane Angular me har component kisi \`NgModule\` ke \`declarations: []\` array me register hota tha — jisse bundle size badhta tha aur lazy loading heavy rehti thi! Naye Standalone system me \`@Component({ selector: 'app-hero', imports: [RouterLink], template: '...' })\` khud apni dependencies import karta hai (Angular 19 me \`standalone: true\` implicit default ho chuka hai!). Poori app \`bootstrapApplication(AppComponent, appConfig)\` se cleanly start hoti hai aur single component bhi \`loadComponent()\` se lazy-load ho sakta hai!

2. **Built-In Template Control Flow (\`@if\`, \`@for\` + Mandatory \`track\`):**
Angular 17+ ne purane \`*ngIf\` aur \`*ngFor\` ko replace karke built-in compiler syntax diya hai:
- **\`@if (user(); as u) { ... } @else { ... }\`:** Koi extra \`CommonModule\` import nahi chahiye, type narrowing automatic hoti hai, aur syntax super readable hai!
- **\`@for (item of items(); track item.id) { ... } @empty { No data }\`:** Yahan **\`track\` expression mandatory** hai! Pehle developers \`trackBy\` function lagana bhool jaate the jisse list update par poora DOM recreate hota tha. Ab \`track item.id\` lagane se Angular 90% tak faster minimal DOM diffing karta hai!

3. **ViewEncapsulation Modes & AOT Compiler:**
Component CSS baaki app ko break na kare iske liye 3 encapsulation modes hain:
- **\`Emulated\` (Default):** Angular har HTML element par unique synthetic attribute (\`_ngcontent-abc\`) lagata hai taaki CSS sirf usi component me apply ho.
- **\`None\`:** Styles globally \`<head>\` me inject ho jaati hain (shared theme override ke liye, dhyan se use karein!).
- **\`ShadowDom\`:** Native browser Shadow Root API use karta hai strict Web Component isolation ke liye! Aur **AOT (Ahead-of-Time)** build compile time par hi HTML template typos aur type errors pakad leta hai.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Modern Angular simplifies application architecture by defaulting to Standalone Components rather than wrapping every feature inside NgModules. Components directly declare their own template dependencies in their imports array, boot cleanly with bootstrapApplication(), and support effortless route-level code splitting via loadComponent() or loadChildren() without extra wrapper modules, allowing tighter bundle tree-shaking during Ahead-of-Time compilation.

For template logic, Angular's built-in control flow (@if, @else, @switch, and @for) replaces structural directives *ngIf and *ngFor directly inside the template compiler, eliminating CommonModule imports and providing cleaner TypeScript type narrowing. Most importantly, @for enforces a mandatory track key (such as track item.id) plus a native @empty block, preventing expensive full-DOM list teardowns when arrays update and boosting runtime rendering throughput substantially.

For styling isolation, Angular offers three ViewEncapsulation strategies: Emulated (the default) attaches scoped attributes like _ngcontent-* onto elements; None emits global styles without scoping; and ShadowDom attaches styles natively via browser Shadow DOM APIs. Paired with AOT compilation catching template bindings at build time rather than runtime, Angular delivers strong predictability for large teams."`,
    codeExample: `import { Component, ViewEncapsulation, signal } from '@angular/core';

interface Product { id: number; name: string; }

@Component({
  selector: 'app-catalog',
  encapsulation: ViewEncapsulation.Emulated,
  template: \`
    @if (products().length > 0) {
      @for (p of products(); track p.id) {
        <p>#{{ p.id }} - {{ p.name }}</p>
      }
    } @else {
      <p>Empty inventory</p>
    }
  \`,
})
export class CatalogComponent {
  // Input: Signal holding 2 Product objects
  products = signal<Product[]>([
    { id: 101, name: 'Monitor' },
    { id: 102, name: 'Keyboard' },
  ]);
}
// Output HTML (Emulated attribute scoped):
// <p _ngcontent-ng-c1>#101 - Monitor</p>
// <p _ngcontent-ng-c1>#102 - Keyboard</p>`,
    diagramImage: 'images/angular-01-fundamentals-standalone.svg',
    diagramCaption:
      'NgModule vs Standalone Architecture, Built-In Control Flow (@if/@for track) & ViewEncapsulation Scoping Modes.',
    tags: ['Angular', 'Standalone', 'Control Flow', 'ViewEncapsulation', 'AOT'],
    updatedAt: '2026-11-28',
    createdAt: 1764209000000,
  },
  {
    id: 'blog-ng-02-binding-signals-io',
    title: '02. Data Binding, Signal input()/output()/model() & Content Projection',
    course: 'Angular',
    level: 'Beginner',
    status: 'Published',
    summary:
      '4 template binding syntaxes, classic @Input/@Output vs Angular 17.3+ input()/output()/model() signals, Two-way banana-in-a-box, aur multi-slot ng-content.',
    theoryDefinition:
      'Angular connects component TypeScript models and HTML templates through four binding primitives: string interpolation {{ }}, property binding [prop], event binding (event), and two-way binding [(prop)]. Modern Angular (17.3+) introduces Signal-based component APIs — input(), output(), model(), and viewChild() — offering read-only reactivity, cleaner computed derivation, and effortless two-way binding, paired with <ng-content> multi-slot projection and <ng-template> lazy rendering.',
    hinglishContent: `Angular templates me data aur user events ke beech seamless bridge kaise banta hai, aur purane \`@Input()\`/\`@Output()\` decorators naye Signal APIs se kaise replace ho rahe hain — yeh har Angular interview ka core topic hai!

Diagram ke 3 columns ko depth me samjhein:

1. **4 Template Data Binding Syntaxes + XSS Shield:**
- **Interpolation (\`{{ title }}\`):** TypeScript expression ko text me dikhata hai (one-way TS -> HTML).
- **Property Binding (\`[disabled]="isLoading"\`):** DOM element properties ya Child component inputs par boolean/object bind karta hai! Notice: agar attribute string nahi dynamic object pass karna ho toh square brackets \`[prop]\` compulsory hain.
- **Event Binding (\`(click)="onSubmit($event)"\`):** DOM actions ko TS methods par bhejta hai (one-way HTML -> TS).
- **Two-Way Binding (\`[(ngModel)]="query"\` — Banana-in-a-box):** Yeh shortcut hai \`[ngModel]="query" (ngModelChange)="query = $event"\` ka! Plus Angular \`[innerHTML]\` par automatically **DomSanitizer** lagakar malicious \`<script>\` XSS tags strip kar deta hai.

2. **Classic \`@Input()\`/\`@Output()\` vs Signal \`input()\` / \`output()\` / \`model()\`:**
Pehle hume \`@Input({ required: true }) count!: number;\` likh kar changes track karne ke liye \`ngOnChanges\` likhna padta tha! Naye **Signal Inputs** (\`count = input.required<number>()\`) **read-only Signal** return karte hain — yani \`doubleCount = computed(() => this.count() * 2)\` seedha reactively update hota hai bina \`ngOnChanges\` boilerplate ke!
- **\`saved = output<string>()\`:** Lighter, strongly typed emitter without Node/RxJS EventEmitter overhead.
- **\`checked = model(false)\`:** Ek hi line me Two-Way bindable signal deta hai (\`<app-toggle [(checked)]="isOn" />\`)! Same tarah \`viewChild()\` signal DOM queries cleanly handle karta hai.

3. **Content Projection (\`<ng-content>\`) & \`ng-template\` Lazy Initialization:**
Reusable Modal, Dialog, ya Card container banane ke liye \`<ng-content />\` (single slot) ya \`<ng-content select="[card-header]" />\` (CSS multi-slot projection) use karte hain taaki parent template cleanly child layout ke andar inject ho sake! Lekin ek subtle trap yaad rakhna: agar aapne \`<app-tab-body><app-heavy-chart /></app-tab-body>\` ko simply CSS \`display: none\` se chhupaya toh \`HeavyChart\` page load par hi instantiate hokar API call maar dega! Isliye hidden/conditional tab content ko \`<ng-template>\` ke andar rakh kar \`*ngTemplateOutlet\` se tabhi render karein jab user us tab ko open kare, aur projected nodes ko TypeScript me read karne ke liye \`contentChild()\` / \`@ContentChild\` lagayein!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Angular provides four core binding mechanisms between component logic and the template: interpolation for stringified rendering, square-bracket property binding for passing non-string expressions or objects to DOM properties and component inputs, parenthesis event binding for reacting to user actions, and two-way 'banana-in-a-box' syntax combining both. By default, Angular sanitizes dynamic HTML or URL bindings automatically via DomSanitizer to protect against XSS vulnerabilities.

Architecturally, Angular 17.3 onward streamlines parent-child communication with Signal-based authoring APIs. Instead of mutable @Input() properties that require ngOnChanges boilerplate to derive computed values, input() and input.required() expose read-only Signals that plug directly into computed() expressions and effects. Similarly, output() replaces heavy EventEmitter setups, viewChild() replaces @ViewChild queries, and model() creates writable Signals wired seamlessly for native two-way [(prop)] parent bindings.

For reusable layout wrappers like cards, dialogs, or tab groups, I use single-slot and CSS-selector multi-slot <ng-content select='...'> content projection, pairing hidden conditional slots with <ng-template> and *ngTemplateOutlet whenever projected subtrees should initialize lazily rather than eagerly."`,
    codeExample: `import { Component, computed, input, model, output } from '@angular/core';

@Component({
  selector: 'app-counter-badge',
  template: \`
    <button type="button" (click)="increment()">
      {{ label() }}: {{ qty() }} (Double={{ doubled() }})
    </button>
    <ng-content select="[hint]" />
  \`,
})
export class CounterBadgeComponent {
  label = input<string>('Items');              // Read-only Signal input
  qty = model<number>(1);                       // Two-way bindable Signal: [(qty)]
  limitReached = output<number>();              // Signal-age output emitter
  doubled = computed(() => this.qty() * 2);     // Auto-updates without ngOnChanges!

  increment() {
    this.qty.update((n) => n + 1);
    if (this.qty() >= 5) this.limitReached.emit(this.qty());
  }
}
// Input: <app-counter-badge label="Cart" [(qty)]="cartQty"><span hint>Max 5</span></app-counter-badge> (User clicks twice)
// Output: "Cart: 3 (Double=6)" rendered; parent cartQty automatically synced to 3 via model()!`,
    diagramImage: 'images/angular-02-binding-signals-io.svg',
    diagramCaption:
      'Template Binding Matrix, Classic @Input/@Output vs Signal input()/output()/model() & Multi-Slot ng-content Projection.',
    tags: ['Angular', 'Data Binding', 'Signals', 'Content Projection', 'Input Output'],
    updatedAt: '2026-11-28',
    createdAt: 1764208900000,
  },
  {
    id: 'blog-ng-03-lifecycle-destroyref',
    title: '03. Component Lifecycle Hooks, NG0100 Trap, afterNextRender & DestroyRef',
    course: 'Angular',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Angular lifecycle exact sequence (ngOnChanges -> ngOnInit -> AfterViewInit -> Destroy), NG0100 ExpressionChanged error fix, afterRender/afterNextRender, aur DestroyRef cleanup.',
    theoryDefinition:
      'Angular invokes lifecycle hooks in deterministic order: constructor() for Dependency Injection, ngOnChanges() on input binding updates, ngOnInit() once for initial setup, ngDoCheck(), ngAfterContentInit/Checked for projected content, ngAfterViewInit/Checked once child views mount, SSR-safe afterNextRender()/afterRender() hooks post-paint, and ngOnDestroy() / DestroyRef callbacks for cleanup. Mutating parent bindings synchronously inside AfterViewInit triggers Dev-mode error NG0100.',
    hinglishContent: `Angular me kab HTTP API call karni chahiye, kab DOM chart initialize karna chahiye, aur interview-famous \`ExpressionChangedAfterItHasBeenCheckedError (NG0100)\` kyun aata hai — yeh sab lifecycle timing par depend karta hai!

Diagram ke lifecycle flow aur dono deep-dive boxes ko dekhein:

1. **Exact Execution Order (\`constructor\` se \`DestroyRef\` tak):**
- **\`constructor()\`:** Sabse pehle class instantiate hoti hai — par yaad rakho yahan \`@Input()\` values **ABHI BIND NAHI HUI HOTIN!** Constructor ya field initializers sirf \`inject()\` dependency setup ke liye rakho!
- **\`ngOnChanges(changes)\`:** Pehli baar inputs aane par (\`ngOnInit\` se pehle!) aur jab bhi parent \`@Input\` reference badalta hai tab chalta hai (Note: \`input()\` Signals aane ke baad iski zaroorat kaafi kam ho gayi hai).
- **\`ngOnInit()\`:** Sirf **EK baar** chalta hai jab saare initial inputs set ho chuke hote hain — **HTTP data loading yahin start karein!**
- **\`ngAfterContentInit\` -> \`ngAfterViewInit\`:** Pehle projected \`<ng-content>\` ready hota hai, phir component ka apna template DOM aur child views mount hote hain (DOM measurement ya D3/Chart.js attach karne ki jagah — par **Angular 17+ SSR apps me \`afterNextRender()\`** use karo kyunki yeh Node server par skip hokar sirf browser DOM par run hota hai!).

2. **\`NG0100: ExpressionChangedAfterItHasBeenCheckedError\` Trap & Fix:**
Angular Development mode me har change detection ke baad ek verification second pass chalata hai! Agar aapne \`ngAfterViewInit()\` me directly parent bound property (\`this.isLoaded = true\`) mutate kar di, toh first check par value \`false\` thi aur second check par \`true\` nikli — turant **NG0100 Error** aayega! Iska proper fix hai state ko pehle \`ngOnInit\` ya **Signals / \`computed()\`** me derive karna (na ki hacks lagakar \`setTimeout\` se chhupana!).

3. **Modern Cleanup: \`DestroyRef\` & \`takeUntilDestroyed()\`:**
Pehle har component me \`destroy$ = new Subject<void>()\` aur \`ngOnDestroy()\` likhna padta tha! Ab **Angular 16–19** me seedha constructor ya field injection context ke andar \`.pipe(takeUntilDestroyed())\` ya \`inject(DestroyRef).onDestroy(() => cleanup())\` likho — isse timers, WebSockets, DOM listeners, aur RxJS subscription leaks bina kisi extra boilerplate ke deterministically cleanup ho jaate hain!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Angular executes lifecycle hooks in a predictable sequence. The constructor runs first purely for Dependency Injection setup while @Input properties are still undefined. ngOnChanges executes before ngOnInit and whenever bound @Input object references change. ngOnInit runs once after initial inputs are populated, making it the canonical place for initialization and API loading — though modern Signal inputs often replace ngOnChanges logic declaratively with computed().

Following initialization, ngDoCheck tracks custom change detection logic, ngAfterContentInit and ngAfterContentChecked verify projected <ng-content> slots, and ngAfterViewInit runs once the component's own template and ViewChild DOM nodes finish mounting. In SSR-enabled Angular 17+ apps, I prefer afterNextRender() and afterRender() over ngAfterViewInit for third-party DOM manipulation because they execute safely on browser DOM after hydration without crashing on Node servers.

A classic pitfall is NG0100 (ExpressionChangedAfterItHasBeenCheckedError), triggered in Dev mode when code mutates a bound template property synchronously inside ngAfterViewInit after verification pass checks have captured its prior value. Rather than wrapping updates in setTimeout hacks, I compute derived state cleanly beforehand or adopt reactive Signals. Finally, for teardown cleanup, DestroyRef and takeUntilDestroyed() eliminate repetitive ngOnDestroy subject boilerplate."`,
    codeExample: `import { Component, DestroyRef, afterNextRender, inject, OnInit, signal } from '@angular/core';
import { interval } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-live-ticker',
  template: \`<p>Status={{ status() }} | Ticks={{ ticks() }}</p>\`,
})
export class LiveTickerComponent implements OnInit {
  private destroyRef = inject(DestroyRef);
  status = signal('Booting');
  ticks = signal(0);

  constructor() {
    // 1. Browser-only DOM safe hook (skipped cleanly on SSR server)
    afterNextRender(() => this.status.set('Browser DOM Ready'));

    // 2. Auto-unsubscribed subscription tied cleanly to DestroyRef (no ngOnDestroy needed!)
    interval(1000)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.ticks.update((t) => t + 1));
  }

  ngOnInit() {
    this.status.set('Initialized'); // Input bindings guaranteed ready here
  }
}
// Input: Component mounts in browser and stays open for 3 seconds, then navigates away
// Output: Status shifts "Initialized" -> "Browser DOM Ready", Ticks: 0->1->2->3, interval stops cleanly on route leave!`,
    diagramImage: 'images/angular-03-lifecycle-destroyref.svg',
    diagramCaption:
      'Angular Lifecycle Timeline, Constructor vs ngOnInit, NG0100 Verification Error & DestroyRef / takeUntilDestroyed().',
    tags: ['Angular', 'Lifecycle Hooks', 'DestroyRef', 'NG0100', 'afterNextRender'],
    updatedAt: '2026-11-28',
    createdAt: 1764208800000,
  },
  {
    id: 'blog-ng-04-directives-pipes',
    title: '04. Directives (Attribute, Structural, HostDirective) & Pure vs Impure Pipes',
    course: 'Angular',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Attribute vs Structural Directives, Angular 15+ hostDirectives composition API, Pure Pipes referential caching vs Impure Pipe trap, aur template method call anti-pattern.',
    theoryDefinition:
      'Angular directives attach reusable behavior to DOM elements: Attribute Directives alter appearance or interaction (using ElementRef, Renderer2, and host metadata bindings), while Structural Directives manipulate DOM layout via TemplateRef and ViewContainerRef. Modern hostDirectives enables reusable directive composition without class inheritance. Similarly, Pipes transform display values declaratively; default pure Pipes memoize results by referential equality and stay vastly faster than impure Pipes or inline template method calls.',
    hinglishContent: `Angular HTML ko clean rakhne aur business logic reuse karne ke do powerful tools hain: **Directives** aur **Pipes** — aur performance interviews me **Pure vs Impure Pipe** aur template function calls par har baar sawaal banta hai!

Diagram ke 3 sections ko step-by-step samjhein:

1. **Directives: Attribute, Structural & Modern \`hostDirectives\` Composition:**
- **Attribute Directive (\`[appHighlight]\`):** Element ke attributes, CSS classes, ya mouse events modify karti hai. Best practice: SSR/XSS safety ke liye seedha \`el.nativeElement.style\` badalne ke bajaye \`Renderer2\` ya decorator ke andar **\`host: { '(mouseenter)': 'onEnter()' }\`** metadata use karo (Angular team ab \`@HostListener\` ki jagah \`host\` metadata prefer karti hai!).
- **Structural Directive (\`*appHasRole\`)**: DOM elements ko conditionally add/remove karti hai \`TemplateRef\` aur \`ViewContainerRef\` ke through (Notice: ek element par do structural \`*\` directives ek saath nahi lag sakti!).
- **\`hostDirectives\` (Angular 15+):** Pehle shared tooltip/permission logic ke liye TypeScript inheritance (\`extends BaseClass\`) karni padti thi! Ab \`@Component({ hostDirectives: [TooltipDirective] })\` se seedha composition kar sakte ho!

2. **Pure Pipes (Default) vs Impure Pipes (\`pure: false\`) Trap:**
Har Angular pipe by default **\`pure: true\`** hota hai!
- **Pure Pipe:** \`transform()\` sirf tab dobara chalega jab **primitive value badle** OR **object/array ka memory reference badle**! **Trap Alert:** Agar aapne \`items.push(newItem)\` karke array ko mutate kar diya, toh pure pipe update NAHI dikhayega kyunki array pointer same hai — hamesha immutable spread \`items = [...items, newItem]\` use karo!
- **Impure Pipe (\`pure: false\`):** Har single Angular change detection cycle (har click, mousemove, scroll, ya async tick!) par dobara execute hota hai — badi lists me yeh app slow kar deta hai! Angular ka built-in \`async\` pipe intentionally impure hai taaki Observable emissions aur destroy cleanup automatic track kar sake.

3. **Template Method Call Anti-Pattern (\`{{ calcScore(row) }}\`):**
HTML template ke andar kabhi \`<td>{{ calcTax(item) }}</td>\` mat call karo, kyunki har chhote click par poore table ki sabhi rows ke liye woh function bar-bar run hoga! Uski jagah **Pure Custom Pipe** (\`{{ item | tax }}\`) ya Signal **\`computed()\`** lagao taaki calculation automatically cached rahe!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Angular distinguishes three directive categories: Components (directives with templates), Attribute Directives that enhance existing element behavior via host bindings and Renderer2 for SSR-safe styling, and Structural Directives that create or destroy embedded views dynamically via TemplateRef and ViewContainerRef. When sharing reusable behaviors like tooltips or keyboard shortcuts across components without fragile inheritance hierarchies, I leverage Angular's hostDirectives composition array and declare host bindings cleanly inside the decorator's host property.

For template formatting and derived display transformations, Angular Pipes provide two execution models: pure (default) and impure (pure: false). Pure pipes run transform() only when primitive arguments change or object/array references change, making them ideal for memoized formatting — provided state arrays are updated immutably rather than via in-place push mutations. Conversely, impure pipes execute on every single change detection pass, which quickly degrades UI frame rates on lists and should be avoided outside special stateful pipes like Angular's built-in AsyncPipe.

Crucially, I never invoke regular TypeScript helper methods directly inside template interpolations because Angular must re-evaluate them every change detection cycle; replacing template function calls with pure Pipes or memoized computed() Signals preserves clean 60fps performance."`,
    codeExample: `import { Directive, ElementRef, Pipe, PipeTransform, inject, input } from '@angular/core';

// 1. Attribute Directive using modern 'host' metadata + ElementRef
@Directive({
  selector: '[appBadgeColor]',
  host: { '(mouseenter)': 'highlight(true)', '(mouseleave)': 'highlight(false)' },
})
export class BadgeColorDirective {
  appBadgeColor = input<string>('#38bdf8');
  private el = inject(ElementRef<HTMLElement>);

  highlight(active: boolean) {
    this.el.nativeElement.style.borderColor = active ? this.appBadgeColor() : 'transparent';
  }
}

// 2. Pure Pipe (cached unless 'price' or 'rate' inputs change)
@Pipe({ name: 'withGst', pure: true })
export class WithGstPipe implements PipeTransform {
  transform(price: number, gstPercent = 18): number {
    return Number((price * (1 + gstPercent / 100)).toFixed(2));
  }
}
// Input: {{ 1000 | withGst:18 }} inside template re-evaluated across 10 unrelated clicks
// Output: Returns 1180; WithGstPipe.transform() executes ONCE (cached on unchanged inputs)!`,
    diagramImage: 'images/angular-04-directives-pipes.svg',
    diagramCaption:
      'Directive Types + hostDirectives Composition, Pure Pipe Reference Caching vs Impure Trap & Avoiding Template Method Calls.',
    tags: ['Angular', 'Directives', 'Pipes', 'hostDirectives', 'Performance'],
    updatedAt: '2026-11-28',
    createdAt: 1764208700000,
  },
  {
    id: 'blog-ng-05-di-injectors',
    title: '05. Dependency Injection: Hierarchical Injectors, Resolution Modifiers & inject()',
    course: 'Angular',
    level: 'Advanced',
    status: 'Published',
    summary:
      'ElementInjector vs EnvironmentInjector resolution tree, providedIn root tree-shaking, @Optional/@Self/@SkipSelf/@Host modifiers, InjectionToken, aur functional inject().',
    theoryDefinition:
      'Angular Dependency Injection resolves dependencies across two parallel hierarchies: the ElementInjector tree (formed by component and directive providers) and the EnvironmentInjector tree (lazy route providers bubbling up to the root application and platform injectors). Services marked with providedIn: "root" remain app-wide singletons while staying fully tree-shakeable if unused. Resolution modifiers (@Optional, @Self, @SkipSelf, @Host), InjectionToken<T>, multi providers, and the functional inject() API support clean architectural decoupling.',
    hinglishContent: `Angular ka **Hierarchical Dependency Injection (DI)** enterprise architecture ki jaan hai! Interviewers aksar poochte hain ki agar ek service ko \`providedIn: 'root'\` me diya aur saath hi kisi Child Component ke \`providers: []\` me bhi daal diya, toh kaunsa instance milega?

Diagram ke 3 blocks ko crystal clear samjhein:

1. **Two Injector Trees & Exact Resolution Order:**
Jab koi component \`inject(CartService)\` mangta hai, Angular 2 steps me lookup chalata hai:
- **Step 1 — \`ElementInjector\` Tree:** Sabse pehle apne element ke \`providers: []\` dekhta hai -> nahi mila toh parent element -> up to Root component DOM. (Agar kisi component ke \`providers: []\` me service register ki, toh har instance of that component aur uske children ko apna isolated naya instance milta hai aur component destroy hote hi service destroy ho jaati hai!).
- **Step 2 — \`EnvironmentInjector\` Tree:** Agar DOM elements me nahi mila toh Route injector -> App **Root Injector** -> Platform Injector par jaata hai! **Tree-Shaking Bonus:** \`@Injectable({ providedIn: 'root' })\` lagane par service singleton toh banti hai, lekin agar poore project me kisi ne inject nahi kiya toh Webpack/esbuild us code ko production bundle se **delete** kar deta hai!

2. **Resolution Modifiers & Functional \`inject()\`:**
Angular 14+ me constructor injection ki jagah **\`private api = inject(ApiService);\`** likhna best practice hai — kyunki \`inject()\` normal functions, functional Guards, aur Interceptors ke andar bhi chalta hai! Modifiers option object me passes hote hain (\`inject(Logger, { optional: true })\`):
- **\`optional: true\`:** Service na mile toh crash (\`NullInjectorError\`) ke bajaye \`null\` deta hai.
- **\`self: true\`:** Sirf apne element par hi dhundhega (upar bubble nahi karega).
- **\`skipSelf: true\`:** Apne aap ko chhod kar seedha parent se dhundhega (parent-child state sync me bohot kaam aata hai!).
- **\`host: true\`:** Lookup ko current view host component boundary par rok deta hai.

3. **\`InjectionToken<T>\`, Provider Recipes & \`viewProviders\`:**
TypeScript **Interfaces** JavaScript compile hone par gayab ho jaate hain — isliye non-class config object ya string URL inject karne ke liye **\`new InjectionToken<Config>('APP_CONFIG')\`** banate hain! Custom swap ke liye 4 recipes hain: \`useClass\` (mock swap), \`useValue\` (constant JSON), \`useFactory\` (runtime conditional creation), aur \`useExisting\` (existing singleton par alias banana — naya object nahi banata!).`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Angular resolves dependencies by walking two hierarchical trees in order: first bubbling up the ElementInjector tree from the requesting directive or component to ancestors, and if unresolved, falling back up the EnvironmentInjector hierarchy from lazy route injectors to the root application and platform injectors. Registering services with @Injectable({ providedIn: 'root' }) creates an app-wide singleton that remains completely tree-shakeable from final production bundles if unreferenced, whereas scoping a service inside a component's providers array creates a fresh instance per component subtree tied to that component's lifecycle.

Today, I strongly prefer the functional inject() API over verbose constructor parameter injection because it enables strongly typed DI inside standalone functional guards, HTTP interceptors, and composable utility functions. Lookup behavior can be customized via resolution modifiers: optional prevents NullInjectorError crashes by returning null, self restricts lookup to the host element, skipSelf starts at the parent injector, and host caps lookup at the host component view boundary.

For primitives, environment objects, or TypeScript interfaces — which vanish at JavaScript runtime — I define InjectionToken constants paired with useValue, useClass, useFactory, or useExisting provider recipes, and multi: true for extensible plugin chains like interceptors."`,
    codeExample: `import { Injectable, InjectionToken, inject } from '@angular/core';

export interface AppConfig { apiUrl: string; retries: number; }
export const APP_CONFIG = new InjectionToken<AppConfig>('APP_CONFIG', {
  providedIn: 'root',
  factory: () => ({ apiUrl: 'https://api.example.com', retries: 2 }),
});

@Injectable({ providedIn: 'root' })
export class TelemetryService {
  log(msg: string) { return \`[LOG] \${msg}\`; }
}

// Functional helper using modern inject() + optional resolution modifier
export function buildRequestBanner(): string {
  const cfg = inject(APP_CONFIG);
  const logger = inject(TelemetryService, { optional: true });
  return \`\${logger?.log('Init') ?? 'NoLogger'} -> URL=\${cfg.apiUrl} (Retries=\${cfg.retries})\`;
}
// Input: Component calls buildRequestBanner() inside injection context
// Output: "[LOG] Init -> URL=https://api.example.com (Retries=2)"`,
    diagramImage: 'images/angular-05-di-injectors.svg',
    diagramCaption:
      'Two-Tree DI Resolution (Element -> Environment), Modifiers (optional/self/skipSelf/host), Provider Recipes & InjectionToken.',
    tags: ['Angular', 'Dependency Injection', 'inject()', 'InjectionToken', 'Modifiers'],
    updatedAt: '2026-11-28',
    createdAt: 1764208600000,
  },
];
