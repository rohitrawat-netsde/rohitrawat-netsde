import type { BlogPost } from './blogsPortal';

export const ANGULAR_ADVANCED_BLOGS: BlogPost[] = [
  {
    id: 'blog-ng-06-rxjs-operators',
    title: '06. RxJS Mastery: Subjects, Flattening Operators (switch/merge/concat/exhaust) & Leaks',
    course: 'Angular',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Cold Observable vs Subject/BehaviorSubject/ReplaySubject, switchMap vs mergeMap vs concatMap vs exhaustMap exact difference, combineLatest/forkJoin aur memory leak fixes.',
    theoryDefinition:
      'RxJS models asynchronous event streams using lazy unicast Observables and multicast Subjects (Subject, BehaviorSubject holding current state, ReplaySubject caching N prior values). Flattening operators map outer emissions into inner streams deterministically: switchMap cancels obsolete inner work, mergeMap runs concurrently, concatMap serializes sequentially, and exhaustMap drops overlapping emissions until completion. Pairing AsyncPipe, toSignal(), or takeUntilDestroyed() eliminates subscription leaks.',
    hinglishContent: `RxJS Angular ka heart hai — par galat flattening operator chunn lene se live search me purana API data naye result ko overwrite kar sakta hai, ya Payment button double-click hone par 2 orders lag sakte hain!

Diagram ke teeno boxes ko crystal clear samjhein:

1. **Cold Observable vs Hot Subjects Matrix:**
- **Observable:** Lazy aur Unicast hota hai! Jab tak \`.subscribe()\` na karo, kuch run nahi hota — aur 2 jagah \`http.get().subscribe()\` lagane par **2 alag network HTTP calls** jaati hain! (Isko ek shared call banane ke liye \`shareReplay({ bufferSize: 1, refCount: true })\` lagate hain).
- **\`Subject\`:** Multicast event bus hai — sirf future values emit karta hai (koi initial value nahi hoti).
- **\`BehaviorSubject(init)\`:** Hamesha **latest 1 value hold** karta hai — naye subscriber ko subscribe karte hi turant current value milti hai (Auth user state me bohot use hota hai!).
- **\`ReplaySubject(N)\`:** Naye subscriber ko pichli **N emissions** replay kar deta hai.

2. **4 Higher-Order Flattening Operators (Top Interview Question!):**
Nested subscribe (\`a$.subscribe(x => b(x).subscribe(...))\`) **strict anti-pattern** hai — uski jagah hamesha in 4 operators me se sahi chuno:
- **\`switchMap\` (Cancel Previous):** Purani in-flight HTTP call **abort** karke sirf latest run karta hai! **Use Case:** Typeahead Live Search Box (\`debounceTime(300) + distinctUntilChanged() + switchMap()\`).
- **\`mergeMap\` (Run Parallel):** Kisi ko cancel nahi karta — sab concurrent chalata hai! **Use Case:** Bulk delete 5 selected checkboxes at once.
- **\`concatMap\` (FIFO Queue):** Pehle #1 poora hone ka wait karta hai, tab #2 start hota hai! **Use Case:** Ordered step-by-step DB updates jahan sequence zaroori ho.
- **\`exhaustMap\` (Ignore Busy Clicks):** Jab tak current API chal rahi ho, saare naye clicks ignore karta hai! **Use Case:** Login ya **Place Order / Pay** button par double-submit prevention! Plus parallel joins ke liye \`forkJoin\` (wait for all HTTP calls to complete) vs \`combineLatest\` (live form filters) use karein.

3. **Memory Leaks Rokne Ke 3 Rules:**
Jab bhi \`interval\`, \`fromEvent\`, ya \`ActivatedRoute.params\` subscribe karo: ya toh template me **\`obs$ | async\`**, Signals ke liye **\`toSignal(obs$)\`**, ya manual subscribe par **\`.pipe(takeUntilDestroyed(this.destroyRef))\`** lagana mandatory hai!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"In Angular, Observables are lazy unicast producers — subscribing twice triggers two separate executions unless shared via operators like shareReplay({ bufferSize: 1, refCount: true }). In contrast, Subjects are multicast: Subject emits future events only, BehaviorSubject requires an initial value and immediately replays the latest emission to new subscribers, and ReplaySubject caches the last N items.

To avoid callback-style nested subscribes and race conditions, I choose one of four flattening operators depending on concurrency semantics: switchMap cancels previous inner subscriptions whenever a new outer emission arrives, ideal for typeahead search boxes paired with debounceTime and distinctUntilChanged; mergeMap runs inner streams concurrently without cancellation for independent parallel actions like bulk deletes; concatMap queues inner streams sequentially to guarantee strict ordering; and exhaustMap ignores incoming triggers while an inner request is active, preventing double form submissions or duplicate payments. For combining multiple streams, I use forkJoin for one-time parallel HTTP batches and combineLatest when reacting dynamically to multiple ongoing streams.

Finally, to prevent memory leaks on non-completing streams, I bind streams declaratively via AsyncPipe or toSignal(), or enforce cleanup deterministically with takeUntilDestroyed(this.destroyRef)."`,
    codeExample: `import { of, Subject } from 'rxjs';
import { debounceTime, delay, distinctUntilChanged, switchMap } from 'rxjs/operators';

// Simulated Typeahead Search Stream preventing out-of-order HTTP race conditions
const searchInput$ = new Subject<string>();
const apiSearch = (q: string) => of(\`Results for "\${q}"\`).pipe(delay(50));

const results: string[] = [];
const sub = searchInput$
  .pipe(
    debounceTime(100),
    distinctUntilChanged(),
    switchMap((term) => apiSearch(term)) // Cancels stale query if newer term arrives!
  )
  .subscribe((res) => results.push(res));

// Input: User types "ang" -> immediately overwrites with "angular"
searchInput$.next('ang');
searchInput$.next('angular');
// After 160ms Output: results = ['Results for "angular"'] ("ang" aborted automatically!)
setTimeout(() => sub.unsubscribe(), 300);`,
    diagramImage: 'images/angular-06-rxjs-operators.svg',
    diagramCaption:
      'Cold Observable vs Subject Types, 4 Flattening Operators (switch/merge/concat/exhaust) & Leak-Free Subscriptions.',
    tags: ['Angular', 'RxJS', 'switchMap', 'exhaustMap', 'Subjects'],
    updatedAt: '2026-11-28',
    createdAt: 1764208500000,
  },
  {
    id: 'blog-ng-07-signals-interop',
    title: '07. Angular Signals (signal, computed, effect, linkedSignal) & RxJS Interop',
    course: 'Angular',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Writable signals (.set / .update), glitch-free lazy computed(), side-effect effect() rules, Angular 19 linkedSignal() & resource(), plus toSignal() / toObservable() interop.',
    theoryDefinition:
      'Angular Signals form a synchronous, glitch-free reactive dependency graph where writable signal() primitives track fine-grained template bindings and lazily evaluated, memoized computed() derivations. effect() executes side effects cleanly when tracked signals change (with untracked() preventing accidental dependency cycles). Angular 19 extends Signals with writable resettable linkedSignal() and declarative async resource()/rxResource(), bridging cleanly with RxJS streams via toSignal() and toObservable().',
    hinglishContent: `Angular 16 se 19 tak **Signals** ne state management ko bohot predictable aur fast bana diya hai — aur yahi modern Angular ke **Zoneless** future ki neev hai!

Diagram ke teeno pillars ko step-by-step samjhein:

1. **\`signal()\`, Glitch-Free \`computed()\` & \`effect()\` Rules:**
- **\`count = signal(1)\`:** Writable signal jise \`.set(5)\` ya \`.update(c => c + 1)\` se update karte hain (kabhi existing array/object ko andar push karke mutate mat karna — naya reference assign karo!).
- **\`double = computed(() => this.count() * 2)\`:** Yeh **Lazy aur Memoized** hota hai! Jab tak template ya code \`double()\` read na kare tab tak compute nahi hota, aur multiple dependencies ek saath badalne par bhi **Glitch-Free** tarike se sirf ek valid final state nikalta hai!
- **\`effect(() => ...)\`:** LocalStorage sync, Canvas draw, ya logging ke liye side effect chalata hai. **Golden Rule:** Effect ke andar doosre signals mutate karne se bacho (infinite loop risk!) — jab bhi derived state chahiye, \`effect\` ki jagah \`computed()\` lagao, aur agar kisi signal ko sirf read karna hai bina dependency banaye toh \`untracked(() => this.logTag())\` use karo!

2. **Angular 19 Game-Changers: \`linkedSignal()\` & \`resource()\`:**
- **\`linkedSignal()\`:** Socho product list me user ne \`Product A\` ka \`Size = "Large"\` select kiya — ab user ne \`Product B\` switch kiya! Agar \`selectedSize\` normal \`computed\` hota toh user manually size change nahi kar paata, aur normal \`signal\` hota toh Product B par aakar bhi purana size atka rehta! **\`linkedSignal(() => this.product().sizes[0])\`** writable bhi rehta hai AND parent \`product()\` badalte hi automatically reset ho jaata hai!
- **\`rxResource()\` / \`httpResource()\`:** Reactive signal inputs par automatic API reload, \`.isLoading()\`, aur \`.error()\` tracking bina manual RxJS boilerplate ke!

3. **Signals vs RxJS Interop (\`toSignal\` & \`toObservable\`):**
Signals **Synchronous UI state** aur instant derived totals me king hain; RxJS **Async Event Streams** (\`debounceTime\`, \`switchMap\` request cancellation, retry backoff, aur WebSockets) me king hai! Dono saath kaam karte hain: \`toSignal(http$, { initialValue: [] })\` automatically subscribe aur component destroy par **auto-unsubscribe** kar deta hai, jabki \`toObservable(searchSignal)\` signal changes ko seamlessly RxJS pipe operators me feed karta hai!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Angular Signals establish a synchronous, glitch-free reactive graph tracking exact producer-consumer dependencies at read time. Writable signals expose .set() and .update() methods for immutable updates, while computed() derives lazy, memoized values that automatically invalidate only affected downstream reads without redundant recalculation. For side effects like analytics or local storage persistence, effect() runs asynchronously after signal mutations; I prefer computed() over effect() for state derivation and wrap non-reactive reads inside untracked() to prevent feedback loops.

In Angular 19, linkedSignal solves a classic UI problem: providing a writable local signal whose value resets automatically whenever a parent source signal changes, while experimental resource and httpResource primitives unify async signal loading states, errors, and cancellations declaratively.

Signals complement rather than replace RxJS. I keep Signals for synchronous component and template state and fine-grained Zoneless rendering, while retaining RxJS for complex asynchronous orchestration involving timing, retries, WebSockets, or switchMap cancellation. Using @angular/core/rxjs-interop, toSignal() converts Observables into auto-unsubscribing signals cleanly, and toObservable() feeds user signal state directly into RxJS debounce pipelines."`,
    codeExample: `import { Component, computed, linkedSignal, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';

@Component({
  selector: 'app-product-picker',
  template: \`<p>{{ summary() }} | RxLen={{ nameLength() }}</p>\`,
})
export class ProductPickerComponent {
  product = signal({ name: 'Laptop', sizes: ['14-inch', '16-inch'] });

  // Writable signal that auto-resets to sizes[0] whenever 'product()' swaps!
  selectedSize = linkedSignal(() => this.product().sizes[0]);
  summary = computed(() => \`\${this.product().name} [\${this.selectedSize()}]\`);

  // Clean RxJS <-> Signal interop (auto-unsubscribes on destroy)
  nameLength = toSignal(
    toObservable(this.product).pipe(map((p) => p.name.length)),
    { initialValue: 0 }
  );
}
// Input: User picks "16-inch" -> Output: "Laptop [16-inch] | RxLen=6"
// Next Input: product.set({ name: 'Phone', sizes: ['128GB', '256GB'] }) -> Output resets cleanly: "Phone [128GB] | RxLen=5"`,
    diagramImage: 'images/angular-07-signals-interop.svg',
    diagramCaption:
      'Glitch-Free Signal Graph (signal/computed/effect), Angular 19 linkedSignal() & resource(), plus RxJS toSignal/toObservable Interop.',
    tags: ['Angular', 'Signals', 'computed', 'linkedSignal', 'RxJS Interop'],
    updatedAt: '2026-11-28',
    createdAt: 1764208400000,
  },
  {
    id: 'blog-ng-08-forms-validators',
    title: '08. Angular Forms: Reactive vs Template-Driven, Async Validators & ControlValueAccessor',
    course: 'Angular',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Template-Driven vs Strongly Typed Reactive Forms (NonNullableFormBuilder & FormArray), Sync/Cross-Field/Async Validators performance, aur ControlValueAccessor (CVA).',
    theoryDefinition:
      'Angular provides two form paradigms: asynchronous HTML-first Template-Driven Forms via FormsModule (suited for simple bindings) and synchronous, strictly typed Reactive Forms via ReactiveFormsModule (FormGroup, FormControl<T>, FormArray, NonNullableFormBuilder) offering predictable unit testing and dynamic controls. Validation chains run synchronous and cross-field group validators before firing debounced AsyncValidators to save API bandwidth, while ControlValueAccessor bridges custom UI components cleanly with Angular form directives.',
    hinglishContent: `Enterprise Angular projects me multi-tab forms, dynamic rows (\`FormArray\`), aur server-side email availability check roz milte hain!

Diagram ke teeno pillars ko step-by-step samjhein:

1. **Template-Driven vs Typed Reactive Forms (\`NonNullableFormBuilder\`):**
- **Template-Driven (\`[(ngModel)]\`):** Saara control HTML directives asynchronously banati hain — chhote 2-field login form ke liye theek hai, par dynamic arrays aur unit testing me mushkil hoti hai.
- **Typed Reactive Forms (Angular 14+ Standard):** Poora structure TypeScript class me synchronously control hota hai! \`form.controls.email.value\` ab **100% type-safe** hai (koi accidental \`any\` nahi!). **Pro Tip:** \`inject(NonNullableFormBuilder)\` use karo taaki \`form.reset()\` karne par fields \`null\` hone ke bajaye apni default string \`''\` value par wapas aayein! Dynamic rows (multiple phone numbers/addresses) ke liye \`FormArray\` best hai.

2. **Validators Order, Cross-Field Checks & \`updateOn\` Performance:**
Angular ka validation rule smart hai: pehle saare **Synchronous Validators** (\`required\`, \`minLength\`, \`pattern\`) chalte hain — jab tak sync validators pass na hon, **AsyncValidator** (API uniqueness check) fire hi nahi hota, jisse server calls bach jaate hain!
- **Cross-Field Validation** (jaise \`password === confirmPassword\`): Validator function single control par nahi, balki unke parent **\`FormGroup\`** par attach karte hain!
- Heavy async check ya validation spam rokne ke liye \`{ updateOn: 'blur' }\` ya \`timer(300).pipe(switchMap(...))\` lagao! Plus \`setValue()\` strictly saare keys mangta hai, jabki \`patchValue()\` partial JSON update safely accept karta hai.

3. **\`ControlValueAccessor\` (CVA) Architecture & Status Flags:**
Agar aapne custom \`<app-star-rating>\`, OTP input, ya custom DatePicker design-system component banaya hai aur chahte ho ki uspar direct parent form ka \`formControlName="rating"\` ya \`[(ngModel)]\` seamlessly kaam kare, toh us component me **\`ControlValueAccessor\`** interface implement karte hain (\`NG_VALUE_ACCESSOR\` token register karke):
- **\`writeValue(val)\`:** Form model se UI view me value write karne ke liye.
- **\`registerOnChange(fn)\` & \`registerOnTouched(fn)\`:** User interaction par parent Reactive Form ko dirty/touched signals bhejne ke liye.
- **\`setDisabledState(isDisabled)\`:** Parent form disable hone par child control disable karne ke liye! Plus Angular har form aur control par status flags (\`valid\`, \`invalid\`, \`pending\`, \`pristine\`, \`dirty\`, \`touched\`) track karta hai — submit click par validation messages turant dikhane ke liye hamesha \`form.markAllAsTouched()\` zaroor call karein!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Angular supports both Template-Driven and Reactive Forms. While Template-Driven forms assemble directives asynchronously in HTML for lightweight inputs, I standardize on strictly typed Reactive Forms using FormGroup, FormControl, FormArray, and NonNullableFormBuilder for enterprise features. Synchronous TypeScript model definitions make dynamic arrays, conditional field rules, valueChanges streams, and isolated Jest/Jasmine unit testing straightforward, while NonNullableFormBuilder ensures form.reset() restores initial typed defaults instead of resetting fields to null.

For validation architecture, Angular executes synchronous and parent-group cross-field validators (such as password confirmation or date-range checks) first, running registered AsyncValidators only when all sync checks pass — minimizing unnecessary backend API checks, especially when paired with updateOn: 'blur' or debounced switchMap streams. Between update helpers, setValue enforces an exact full-form shape match whereas patchValue cleanly applies partial edits.

Whenever building reusable design-system controls like custom date pickers or star ratings that plug natively into Angular form directives, I implement the ControlValueAccessor interface (writeValue, registerOnChange, registerOnTouched, and setDisabledState) registered under NG_VALUE_ACCESSOR."`,
    codeExample: `import { Component, inject } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, ValidationErrors, Validators } from '@angular/forms';

function passwordMatchValidator(group: AbstractControl): ValidationErrors | null {
  const pass = group.get('password')?.value;
  const confirm = group.get('confirmPassword')?.value;
  return pass === confirm ? null : { mismatch: true };
}

@Component({ selector: 'app-signup', template: '' })
export class SignupFormComponent {
  private fb = inject(NonNullableFormBuilder);

  form = this.fb.group(
    {
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required],
    },
    { validators: passwordMatchValidator }
  );

  checkSubmit(payload: { email: string; password: string; confirmPassword: string }) {
    this.form.setValue(payload);
    return { valid: this.form.valid, errors: this.form.errors };
  }
}
// Input: checkSubmit({ email: 'dev@test.com', password: 'secret1', confirmPassword: 'wrong' })
// Output: { valid: false, errors: { mismatch: true } }`,
    diagramImage: 'images/angular-08-forms-validators.svg',
    diagramCaption:
      'Template-Driven vs NonNullable Reactive Forms, Sync -> Async Validator Gate, Cross-Field Groups & ControlValueAccessor.',
    tags: ['Angular', 'Reactive Forms', 'Validators', 'ControlValueAccessor', 'FormArray'],
    updatedAt: '2026-11-28',
    createdAt: 1764208300000,
  },
  {
    id: 'blog-ng-09-change-detection-zoneless',
    title: '09. Change Detection Mastery: Zone.js Default vs OnPush vs Modern Zoneless',
    course: 'Angular',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Zone.js Default dirty checking overhead, OnPush ke exact 5 triggers, Angular 17+ Local Signal Change Detection, cdr.markForCheck vs detectChanges, aur Zoneless Angular 18/19.',
    theoryDefinition:
      'Angular historically relied on Zone.js monkey-patching browser async APIs to trigger Default change detection top-to-bottom across the entire component tree. Setting ChangeDetectionStrategy.OnPush restricts checks strictly to immutable @Input reference changes, internal template events, AsyncPipe emissions, tracked Signal updates, or explicit markForCheck() calls. Modern Angular 17+ supports targeted Local Change Detection for Signals inside OnPush subtrees and experimental Zoneless mode eliminating Zone.js bundle weight completely.',
    hinglishContent: `Angular app agar badi hone par lag karne lage toh 90% wajah hoti hai default Change Detection tree traversal — ya \`OnPush\` ko galat tarike se mutate kar dena!

Diagram ke teeno columns ko depth me samjhein:

1. **\`Default\` Strategy (Zone.js Whole-Tree Check):**
By default Angular **\`Zone.js\`** load karta hai jo browser ke \`click\`, \`setTimeout\`, \`Promise\`, aur \`fetch\` ko monkey-patch kar deta hai! Har chhote timer ya scroll event ke baad Zone Angular ko signal deta hai aur Angular **Root AppComponent se lekar neeche ke SAARE components** check karta hai (\`CheckAlways\`) — chahe woh widget bilkul unrelated hi kyun na ho!

2. **\`ChangeDetectionStrategy.OnPush\` Ke Exact 5 Triggers:**
Enterprise apps me har component par **\`OnPush\`** lagana golden rule hai! \`OnPush\` component ko Angular sirf tab check karta hai jab in 5 me se koi ek kaam ho:
1. Parent se pass hue **\`@Input()\` ya \`input()\` ka reference** change ho (immutable update zaroori hai — \`obj.name = 'X'\` mutate karoge toh UI update NAHI hoga!).
2. Us component (ya uske child) ke andar koi **DOM Event** (\`(click)\`, \`(input)\`) fire ho.
3. Template me **\`obs$ | async\`** pipe naya value emit kare (yeh internal \`markForCheck()\` chalata hai).
4. Template me read kiya hua **Signal (\`count()\`)** update ho! (Angular 17+ me **Local Change Detection** aaya hai — Signal badalne par parent ancestors skip karke sirf wahi OnPush component update hota hai!).
5. Manually \`this.cdr.markForCheck()\` call ho! (Notice: \`markForCheck()\` next cycle ke liye dirty mark karta hai, jabki \`detectChanges()\` immediately synchronous check chalata hai — sirf rare third-party chart callbacks me use karein).

3. **Zoneless Angular 18/19 (\`provideExperimentalZonelessChangeDetection()\`):**
Ab Angular bina \`zone.js\` ke bhi natively run ho sakta hai! **Enterprise Benefits:** 15KB+ chhota initial JavaScript bundle, clean crisp native \`async/await\` stack traces debugging ke waqt, noticeably faster startup TTI/LCP, aur wasteful global timers ya scroll events par zero useless change detection passes — kyunki render scheduler notifications ab strictly Signals updates, AsyncPipe emissions, DOM Events, aur explicit \`markForCheck()\` calls se hi trigger hote hain!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Historically, Angular relied on Zone.js to monkey-patch browser asynchronous APIs such as timers, promises, and event listeners, prompting a full top-down dirty-check walk across every component on every async tick under the Default strategy.

In production applications, I enforce ChangeDetectionStrategy.OnPush so Angular skips unaffected component subtrees unless one of five conditions occurs: an @Input reference changes immutably, a DOM event originates inside that component subtree, an AsyncPipe receives a new emission, a read Signal notifies the template, or ChangeDetectorRef.markForCheck() is explicitly invoked. Importantly, mutating nested @Input objects in place fails referential checks under OnPush, so immutable state updates are essential, while markForCheck() queues a safe upcoming check along ancestor paths rather than detectChanges() forcing an immediate synchronous run.

With Signals and Angular 17+ Local Change Detection, modifying a signal inside an OnPush tree updates only that localized component view without marking parents dirty. Taking this further, Angular 18 and 19 enable Zoneless execution via provideExperimentalZonelessChangeDetection(), eliminating Zone.js bundle weight and monkey-patching overhead while preserving native async/await debugging."`,
    codeExample: `import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

@Component({
  selector: 'app-zoneless-row',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <p>Score={{ score() }} | Tags={{ tags().join(',') }}</p>
    <button (click)="addTag('perf')">Add Immutable Tag</button>
  \`,
})
export class ZonelessRowComponent {
  score = signal(95);
  tags = signal<string[]>(['angular']);

  addTag(next: string) {
    // Immutable update creates new array ref -> cleanly notifies OnPush / Zoneless view!
    this.tags.update((list) => [...list, next]);
    this.score.update((s) => s + 1);
  }
}
// Input: User clicks button once under OnPush + Zoneless scheduler
// Output: Only this view refreshes locally: "Score=96 | Tags=angular,perf" (sibling trees skipped!)`,
    diagramImage: 'images/angular-09-change-detection-zoneless.svg',
    diagramCaption:
      'Zone.js Default Whole-Tree Traversal vs OnPush 5 Exact Triggers vs Modern Zoneless & Local Signal Change Detection.',
    tags: ['Angular', 'Change Detection', 'OnPush', 'Zoneless', 'Zone.js'],
    updatedAt: '2026-11-28',
    createdAt: 1764208200000,
  },
  {
    id: 'blog-ng-10-routing-interceptors-ssr',
    title: '10. Enterprise Production: Routing, Functional Guards/Interceptors, @defer, SSR & Testing',
    course: 'Angular',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Lazy loadComponent + canMatch guard, withComponentInputBinding(), Functional HttpInterceptorFn, @defer viewport lazy blocks, SSR Hydration Event Replay, aur HttpTestingController.',
    theoryDefinition:
      'Enterprise Angular routing pairs standalone lazy loading (loadComponent / loadChildren) and withComponentInputBinding() with modern functional Guards (CanActivateFn returning boolean or UrlTree, and canMatch preventing unauthorized chunk downloads) plus functional HttpInterceptorFn chains for JWT auth and 401 refresh. Template-level @defer blocks enable viewport/idle chunk splitting, while SSR with provideClientHydration(withEventReplay()) reuses server DOM safely without flicker and pairs cleanly with TestBed + HttpTestingController tests.',
    hinglishContent: `Production-grade Angular architecture me routing security, API token handling, bundle splitting, SSR hydration, aur automated testing sab ek saath cleanly wire hone chahiye!

Diagram ke teeno blocks ko carefully dekhein:

1. **Standalone Lazy Routing, \`withComponentInputBinding\` & Functional Guards:**
Ab har lazy feature ke liye \`NgModule\` nahi chahiye — route config me direct **\`loadComponent\`** ya **\`loadChildren\`** lagao! Plus \`provideRouter(routes, withComponentInputBinding())\` enable karne par URL route parameter (\`:id\`) ya query param bina \`ActivatedRoute\` subscribe kiye seedha component ke **\`id = input<string>()\`** Signal me bind ho jaata hai!
- **\`CanActivateFn\` (Functional Guard):** Class boilerplate khatam! Seedha \`inject(AuthService)\` call karo aur fail hone par boolean \`false\` ki jagah \`router.createUrlTree(['/login'])\` return karo taaki clean redirect ho.
- **\`canMatch\` vs \`canActivate\`:** \`canActivate\` route bundle download karne ke BAAD check karta hai; **\`canMatch\`** role check fail hone par admin ka JavaScript chunk **download hi hone nahi deta!**

2. **Functional HTTP Interceptors (\`HttpInterceptorFn\`) & \`@defer\` Blocks:**
\`provideHttpClient(withInterceptors([authInterceptor]))\` me clean arrow function interceptor lagakar har API request par immutable \`req.clone({ setHeaders: { Authorization: ... } })\` se Bearer JWT lagate hain aur \`catchError\` me 401 token refresh handle karte hain!
- **\`@defer\` (Angular 17+ Built-In Lazy View):** Heavy Admin Charts ko \`@defer (on viewport; prefetch on idle) { <HeavyChart /> } @placeholder { <Skeleton /> } @loading (after 100ms; minimum 300ms) { Loading... }\` me wrap karte hi Angular us component ka alag JS chunk bana deta hai aur tabhi load karta hai jab user scroll karke wahan pahunche!

3. **SSR Non-Destructive Hydration, Event Replay & Testing:**
Pehle SSR browser load par DOM destroy karke rebuild karta tha (screen flicker!). **\`provideClientHydration(withEventReplay())\`** server HTML nodes ko **in-place reuse** karta hai AND **Event Replay** agar user ne JS hydrate hone se pehle kisi button par click kar diya toh us click ko replay bhi karta hai! Plus \`TransferState\` duplicate GET API calls rokta hai. Unit testing me \`TestBed\` + \`provideHttpClientTesting()\` + \`HttpTestingController.expectOne()\` use karein aur browser-only \`window\`/\`document\` access ko SSR server crashes se bachane ke liye hamesha \`afterNextRender()\` ya \`isPlatformBrowser\` me safely wrap rakhein!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"In modern enterprise Angular routing, I load routes lazily via standalone loadComponent and loadChildren arrays and enable withComponentInputBinding() so path parameters, query strings, and resolved data bind directly into component input() signals without manual ActivatedRoute subscriptions. Authorization uses lightweight functional CanActivateFn guards returning a UrlTree redirect rather than legacy class services, and I use canMatch whenever restricted admin JS bundles must not even be downloaded by unauthorized roles.

HTTP pipelines run through provideHttpClient(withInterceptors([...])) using composable functional HttpInterceptorFn middleware to clone requests with Bearer JWT tokens, map correlation headers, and coordinate single-flight 401 refresh retries cleanly. Inside heavy pages, @defer (on viewport; prefetch on idle) with @placeholder and minimum-timed @loading blocks splits third-party charting or editor components out of the main bundle effortlessly.

Finally, for SSR performance, I enable provideClientHydration(withEventReplay()) alongside TransferState so server-rendered HTML attaches without flicker, early user clicks buffer and replay after boot, browser globals stay guarded via afterNextRender() or isPlatformBrowser, and service HTTP layers are verified reliably in unit tests using TestBed paired with provideHttpClientTesting() and HttpTestingController."`,
    codeExample: `import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';
import { CanMatchFn, Router, Routes } from '@angular/router';

// 1. Functional canMatch Guard prevents downloading Admin JS chunk unless authorized
export const adminMatchGuard: CanMatchFn = () => {
  const isAdmin = sessionStorage.getItem('role') === 'Admin';
  return isAdmin ? true : inject(Router).createUrlTree(['/login']);
};

// 2. Functional HTTP Interceptor attaching immutable Authorization header
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const cloned = req.clone({ setHeaders: { Authorization: 'Bearer jwt-token-123' } });
  return next(cloned);
};

export const APP_ROUTES: Routes = [
  { path: 'admin', canMatch: [adminMatchGuard], loadComponent: () => import('./admin.page') },
];
// Input A: Guest with role='User' visits /admin -> Output A: Redirected to /login; admin chunk NEVER fetched!
// Input B: Admin sends GET /api/orders -> Output B: Interceptor injects header "Authorization: Bearer jwt-token-123"`,
    diagramImage: 'images/angular-10-routing-interceptors-ssr.svg',
    diagramCaption:
      'Lazy Standalone Routes + canMatch, Functional HttpInterceptorFn, @defer Viewport Split & SSR Hydration with Event Replay.',
    tags: ['Angular', 'Routing', 'Guards', 'Interceptors', '@defer', 'SSR Hydration'],
    updatedAt: '2026-11-28',
    createdAt: 1764208100000,
  },
];
