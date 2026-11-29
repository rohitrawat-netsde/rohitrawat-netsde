import type { BlogPost } from './blogsPortal';

export const JS_ADVANCED_BLOGS: BlogPost[] = [
  {
    id: 'blog-js-07-strings-regex',
    title: '07. String Complete Guide: Methods, Template Literals & Regex Basics',
    course: 'JavaScript',
    level: 'Beginner',
    status: 'Published',
    summary:
      'JS immutable UTF-16 strings, slice vs substring, replace vs replaceAll, split/join conversion, padding, aur stateful Regex /g flag trap ka poora guide inputs-outputs ke saath.',
    theoryDefinition:
      'JavaScript strings are immutable sequences of 16-bit UTF-16 code units, so every transformation returns a newly allocated string. Core APIs cover slicing (slice with negative index support, at(-1)), normalization (trim, padStart, toLowerCase), pattern matching (includes, startsWith, replaceAll, matchAll), and array interop (split and join). Because astral Unicode characters like emojis use surrogate pairs (taking 2 UTF-16 units), spreading strings ([...str]) counts user-perceived code points safely.',
    hinglishContent: `JavaScript me har interview logic question ya form validation (email, slug, phone mask, palindrome) Strings par based hota hai. Sabse pehli baat yaad rakho: C# aur Java ki tarah JavaScript strings bhi **100% Immutable** hote hain! Agar aap str[0] = 'X' karoge toh original string change nahi hogi (strict mode me TypeError aayega).

Diagram ke teeno blocks ko example ke saath samjhein:

1. Slicing & Negative Indexing ('slice' vs 'substring' vs 'at'):
- 'str.slice(0, 4)' index 0 se 3 tak ka substring deta hai, aur **'slice(-3)'** piche se aakhri 3 characters nikalta hai! 'substring' negative index ko 0 maan leta hai, isliye production me hamesha **'slice()'** use karo. Aakhri character ke liye 'str.at(-1)' sabse clean hai.

2. Search, Padding & String <-> Array:
- Check karne ke liye indexOf !== -1 se zyada readable hai **'includes()'**, **'startsWith()'**, aur **'endsWith()'**.
- Invoice numbers ya OTP formatting ('"00042"') ke liye **'padStart(5, '0')'** aur clean whitespace hatane ke liye **'trim()'**.
- String ko words me todne ke liye 'str.split(' ')' aur wapas string banane ke liye 'arr.join('-')' (slug generator ka classic combo!).
- 'replace('-', ' ')' sirf **pehla match** badalta hai jabki **'replaceAll('-', ' ')'** saare occurrences replace karta hai!

3. Template Literals, Regex '/g' Trap & Emoji Length:
- Backticks me '\${expression}' clean multi-line strings banata hai aur tagged template literals SQL/styled-components me sanitization ke kaam aate hain.
- Ek bada Regex interview trap: agar aapne '/\d+/g' (global flag) regex object banaya aur bar-bar '.test()' chalaya, toh stateful 'regex.lastIndex' aage badh jaata hai aur agle call par 'false' aa sakta hai! Validation ke liye '.test()' regex par '/g' mat lagao, aur multiple matches nikalne ke liye '[...str.matchAll(regex)]' use karo.
- Surrogate pairs ki wajah se ''A🚀'.length' 3 deta hai jabki '[...'A🚀'].length' sahi 2 characters ginta hai! Alphabetical sorting ke liye plain '<' '>' ke bajaye 'strA.localeCompare(strB)' use karein taaki accented characters aur case ordering accurate rahe.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"In JavaScript, strings are immutable sequences of UTF-16 code units, meaning every manipulation method allocates and returns a fresh string without modifying the original value.

For extracting parts of strings, I prefer slice() over substring() because slice supports negative offsets cleanly without swapping arguments implicitly. Similarly, str.at(-1) retrieves the last character idiomatically, while padStart and trim handle common formatting and sanitization needs. To convert between strings and arrays — such as building URL slugs or parsing CSV lines — split and join are the standard pair. Notice also the difference between replace, which swaps only the first literal match, and replaceAll, which handles every occurrence cleanly.

For regular expressions, two subtle details frequently surface in debugging: first, a global RegExp (/g) maintains a mutable lastIndex cursor across repeated .test() calls, leading to alternating true/false bugs — so I omit /g for stateless validation tests and use matchAll() when extracting multiple matches cleanly along with named capture groups. Second, astral Unicode symbols like emojis occupy two UTF-16 code units, so spreading a string into [...str] counts true Unicode code points accurately rather than raw storage length."`,
    codeExample: `// 1. Slicing, Padding, Slug Conversion (String <-> Array)
// Input: rawTitle = "  Learn JS Strings!  ", invoiceNo = "42"
const rawTitle = '  Learn JS Strings!  ';
const slug = rawTitle.trim().toLowerCase().replaceAll(' ', '-');
console.log('Slug:', slug);                        // Output: Slug: learn-js-strings!
console.log('Invoice:', '42'.padStart(5, '0'));    // Output: Invoice: 00042
console.log('Slice -8:', slug.slice(-8));          // Output: Slice -8: strings!

// 2. replace vs replaceAll
const dateStr = '2026-11-28';
console.log('replace:', dateStr.replace('-', '/'));       // Output: replace: 2026/11-28
console.log('replaceAll:', dateStr.replaceAll('-', '/')); // Output: replaceAll: 2026/11/28

// 3. Regex Validation vs matchAll Extraction + Unicode Emoji Length
const nums = [...'Order #104 and #209'.matchAll(/#(\d+)/g)].map((m) => m[1]);
console.log('Extracted IDs:', nums);               // Output: Extracted IDs: [ '104', '209' ]
console.log('UTF-16 vs Spread length:', 'A🚀'.length, [...'A🚀'].length);
// Output: UTF-16 vs Spread length: 3 2`,
    diagramImage: 'images/js-07-strings-regex.svg',
    diagramCaption:
      'Immutable UTF-16 string indexing, slice/replaceAll/split-join methods, regex matchAll, and Unicode spread length.',
    tags: ['JavaScript', 'Strings', 'Regex', 'slice', 'Template Literals'],
    updatedAt: '2026-11-28',
    createdAt: 1764203600000,
  },
  {
    id: 'blog-js-08-event-loop',
    title: '08. Asynchronous JS: Event Loop, Call Stack, Microtask vs Macrotask Queue',
    course: 'JavaScript',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Single-threaded JavaScript non-blocking async I/O kaise chalata hai: Web APIs, Call Stack, high-priority Microtask Queue (Promises) aur Macrotask Queue (setTimeout) ka exact execution order.',
    theoryDefinition:
      'Although JavaScript executes user code on a single main Call Stack, the browser or Node.js runtime delegates timers, network requests, and DOM events to asynchronous Web/runtime APIs. When completed, callbacks enter either the high-priority Microtask Queue (Promise reactions, await continuations, queueMicrotask) or the Macrotask / Task Queue (setTimeout, setInterval, UI events). After each Call Stack turn empties, the Event Loop drains the entire Microtask Queue completely — including newly queued microtasks — before rendering a frame or executing the next single Macrotask.',
    hinglishContent: `JavaScript interview ka sabse famous output puzzle Event Loop par hi aata hai: "Agar ek saath console.log, setTimeout(..., 0), aur Promise.resolve().then(...) likh dein toh output order kya hoga?"

Diagram ke teeno columns ko step-by-step trace karein:

1. Sabse Pehle Sync Code (Call Stack):
JavaScript khud single-threaded hai — ek hi Call Stack hai. Jitne bhi normal synchronous statements aur Promise constructor ke **andar** ka executor body '(resolve) => { ... }' hain, wo SABSE PEHLE Stack par turant run hote hain!

2. Phir Web APIs & Do Alag Queues:
- **'setTimeout(fn, 0)'**, 'setInterval', ya mouse click events browser ke Web API timer complete hone ke baad **Macrotask (Task) Queue** me jaate hain.
- **'Promise.then/catch/finally'**, 'await' ke baad wali lines, aur 'queueMicrotask()' **Microtask Queue** me jaate hain.

3. Event Loop Ka Golden Priority Rule:
Jaise hi Call Stack bilkul khaali hota hai, Event Loop ek strict order follow karta hai:
- **Priority 1:** Sabse pehle **poori Microtask Queue** khali ki jaati hai! Agar ek Promise '.then()' ke andar ek aur nested Promise '.then()' ban raha hai, toh wo bhi pehle chalega!
- **Priority 2:** Jab Microtask Queue 0 ho jaye, tab browser zaroorat hone par UI paint/render karta hai aur **Macrotask Queue me se sirf EK task** utha kar Call Stack par daalta hai — phir uske baad dubara Microtask Queue check karta hai!

Warning: Agar aap recursive 'queueMicrotask' ya endless resolved Promises banaoge toh Macrotask Queue ('setTimeout') aur browser UI click/scroll events **starve (freeze)** ho jayenge!

4. Real Interview Trick Question — 'async/await' Inside Event Loop:
Jab aap kisi 'async function' me 'await fetchData()' likhte ho, toh 'await' ke upar ki saari lines turant synchronously chalti hain, aur 'await' ke **neeche ki saari lines** engine automatically ek Promise '.then()' callback ki tarah **Microtask Queue** me wrap kar deta hai! Node.js me iske saath 'process.nextTick()' Microtasks se bhi pehle run hota hai, jabki browser me sirf Microtask aur Macrotask queues hoti hain. Har interview me yeh trace karke dikhana aapka answer alag level par le jaata hai.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Even though JavaScript executes code on a single-threaded Call Stack, browser and Node.js runtimes achieve non-blocking concurrency through the Event Loop and asynchronous host APIs.

When async operations like timers or fetch calls start, the runtime handles them outside the Call Stack and enqueues completion callbacks into one of two queues. Promise callbacks (.then, .catch, .finally), continuations after await, MutationObserver, and queueMicrotask go into the high-priority Microtask Queue. Timers like setTimeout, setInterval, and DOM UI events go into the Macrotask (Task) Queue.

The Event Loop follows a strict turn order: first, all synchronous code executes until the Call Stack is completely empty. Second, before painting the screen or picking up any Macrotask, the Event Loop drains the entire Microtask Queue — including any new microtasks scheduled during that drain phase. Third, once microtasks are empty, the browser may render a frame and executes a single Macrotask from the task queue, repeating the cycle.

That is why a resolved Promise callback always runs before setTimeout(..., 0), and why recursive microtasks can starve timers and UI responsiveness."`,
    codeExample: `// Classic Event Loop Output Puzzle (Input Execution Flow):
console.log('1: Sync Start');

setTimeout(() => {
  console.log('5: Macrotask (setTimeout 0ms)');
}, 0);

const p = new Promise((resolve) => {
  console.log('2: Sync inside Promise executor!');
  resolve('ok');
});

p.then(() => {
  console.log('4: Microtask (Promise.then)');
  queueMicrotask(() => console.log('4b: Nested Microtask before Macrotask!'));
});

console.log('3: Sync End');

// Exact Guaranteed Output Order:
// 1: Sync Start
// 2: Sync inside Promise executor!
// 3: Sync End
// 4: Microtask (Promise.then)
// 4b: Nested Microtask before Macrotask!
// 5: Macrotask (setTimeout 0ms)`,
    diagramImage: 'images/js-08-event-loop.svg',
    diagramCaption:
      'Event Loop priority cycle: Sync Call Stack drains first -> ALL Microtasks (Promises/await) -> Render / 1 Macrotask (setTimeout).',
    tags: ['JavaScript', 'Event Loop', 'Microtask Queue', 'Macrotask', 'Async JS'],
    updatedAt: '2026-11-28',
    createdAt: 1764203500000,
  },
  {
    id: 'blog-js-09-promises-async',
    title: '09. Promises, Async/Await & Combinators (all, allSettled, race, any)',
    course: 'JavaScript',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Promise state machine (Pending/Fulfilled/Rejected), async/await error handling with try-catch, sequential waterfall vs Promise.all speed boost, aur charo combinators ka difference.',
    theoryDefinition:
      'A Promise represents the eventual completion or failure of an asynchronous operation, transitioning once from Pending to either Fulfilled (resolved value) or Rejected (error reason). Async/await provides readable synchronous-style syntax built directly over Promises and generators, while try/catch handles rejected awaits. For orchestrating multiple concurrent Promises, JavaScript offers four combinators — Promise.all (all must succeed), Promise.allSettled (collects every outcome), Promise.race (first settled wins), and Promise.any (first fulfillment wins).',
    hinglishContent: `Callback Hell se bachne ke liye JavaScript me Promises aur phir ES2017 me 'async/await' aaya. Lekin bahut developers 'await' use karte waqt apni API ko 3x slow kar dete hain aur combinators me confuse rehte hain!

Diagram ke teeno blocks ko example ke saath samjhein:

1. Promise State Machine (Sirf Ek Baar Settle Hota Hai):
Promise ke 3 states hote hain: **Pending**, **Fulfilled** (success), ya **Rejected** (error). Ek baar Promise resolve ya reject ho gaya toh wo immutable ho jaata hai — dubara resolve() call karne ka koi asar nahi hota! Cleanup (jaise loading spinner band karna) hamesha '.finally()' ya 'try { ... } finally { ... }' me rakhte hain.

2. Sequential Waterfall Bug vs Parallel 'Promise.all':
Agar dashboard par aapko 'fetchProfile()' (300ms) aur 'fetchNotifications()' (300ms) dono chahiye jo ek dusre par dependent NAHI hain, aur aapne line-by-line 'await' likh diya — toh pehli 300ms ruk kar dusri shuru hogi (Total = **600ms**!). Inhe 'await Promise.all([fetchProfile(), fetchNotifications()])' me daalne par dono parallel start hoti hain aur total time sirf **300ms** lagta hai!

3. 4 Promise Combinators Ka Exact Difference:
- **'Promise.all([p1, p2])':** Sab pass hone chahiye; agar EK bhi reject hua toh poora result turant reject ho jayega (Fail-Fast — dependent dashboard data ke liye best).
- **'Promise.allSettled([p1, p2])':** Chahe koi fail ho ya pass, yeh rukta nahi — har promise ka '{ status: 'fulfilled', value }' ya '{ status: 'rejected', reason }' array deta hai (bulk notification/email sending ke liye best!).
- **'Promise.race([fetchData, timeout(3000)])':** Jo sabse pehle settle ho (chahe resolve ya reject) wahi jeetega — API request timeout implement karne ke liye classic use case!
- **'Promise.any([cdn1, cdn2])':** Jo sabse pehle **SUCCESS (Fulfill)** ho wo return karta hai; fail hone walon ko ignore karta hai jab tak sab fail na ho jayein ('AggregateError'). Har network call ke saath real production apps me 'AbortController' signal pass karna bhi best practice hai taaki user page leave kare toh pending request cancel ho sake.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"A Promise is an immutable placeholder object representing an eventual async outcome. Once a pending Promise transitions to fulfilled or rejected, its state never changes again, preventing duplicate callback invocation bugs. Async/await builds syntactic sugar over Promises: an async function always returns a Promise, await suspends only that async function's execution via the Microtask Queue until settled, and rejections are caught cleanly with try/catch/finally.

A crucial real-world performance mistake with async/await is introducing accidental sequential waterfalls — awaiting independent API calls one after another instead of starting them concurrently via Promise.all.

Knowing the four combinators allows precise orchestration:
- Promise.all waits for all inputs to fulfill and rejects immediately if any single input rejects — ideal for required parallel data dependencies.
- Promise.allSettled waits for every Promise to finish regardless of failure and returns an outcome report array — ideal for batch jobs or partial UI cards.
- Promise.race adopts the outcome of whichever Promise settles first, whether fulfilled or rejected, making it great for enforcing network timeouts alongside AbortController.
- Promise.any resolves with the very first fulfilled value, ignoring earlier rejections unless all inputs fail with an AggregateError — ideal for redundant CDN or replica fallback."`,
    codeExample: `// Inputs: two resolved promises (fast/slow) + one rejected promise
const okFast = Promise.resolve('User OK');
const okSlow = new Promise((res) => setTimeout(() => res('Orders OK'), 20));
const failOne = Promise.reject('Analytics Down');

async function demoCombinators() {
  // 1. Promise.all (Fail-fast when Analytics rejects)
  try {
    await Promise.all([okFast, failOne]);
  } catch (err) {
    console.log('1. all failed fast:', err);       // Output: 1. all failed fast: Analytics Down
  }

  // 2. Promise.allSettled (Collects all outcomes safely)
  const report = await Promise.allSettled([okFast, failOne, okSlow]);
  console.log('2. allSettled statuses:', report.map((r) => r.status));
  // Output: 2. allSettled statuses: [ 'fulfilled', 'rejected', 'fulfilled' ]

  // 3. Promise.any (First fulfilled wins even if failOne rejected first!)
  const firstSuccess = await Promise.any([failOne, okFast]);
  console.log('3. any winner:', firstSuccess);     // Output: 3. any winner: User OK

  // 4. Promise.race (First settled, resolve OR reject)
  const firstSettled = await Promise.race([okSlow, okFast]);
  console.log('4. race winner:', firstSettled);    // Output: 4. race winner: User OK
}
demoCombinators();`,
    diagramImage: 'images/js-09-promises-async.svg',
    diagramCaption:
      'Promise state transitions, side-by-side behavior of Promise.all/allSettled/race/any, and sequential vs parallel await timing.',
    tags: ['JavaScript', 'Promises', 'Async Await', 'Promise.allSettled', 'Concurrency'],
    updatedAt: '2026-11-28',
    createdAt: 1764203400000,
  },
  {
    id: 'blog-js-10-dom-delegation',
    title: '10. DOM Manipulation, Event Bubbling, Capturing & Event Delegation',
    course: 'JavaScript',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Browser DOM event propagation ke 3 phases (Capturing -> Target -> Bubbling), stopPropagation vs preventDefault, aur 1 parent listener se hazaron items handle karne ka Event Delegation pattern.',
    theoryDefinition:
      'DOM events propagate through the document tree in three phases: Capturing (window down to the target parent), Target (the exact element interacted with), and Bubbling (bubbling back up from target to window, where most listeners register by default). Leveraging bubbling, Event Delegation attaches a single listener on a common ancestor and inspects event.target.closest(...) to handle dynamically created child elements efficiently with O(1) listener memory overhead.',
    hinglishContent: `Socho aapke e-commerce page par 1,000 product cards hain aur har card me ek "Add to Cart" button hai. Agar aapne loop laga kar 1,000 'addEventListener' lagaye, toh browser ki memory double hogi — aur jaise hi API se pagination ke naye 20 cards aayenge, un par click kaam hi nahi karega! Iska solution hai **Event Bubbling & Event Delegation**.

Diagram ke dono panels ko step-by-step samjhein:

1. DOM Event Propagation Ke 3 Phases:
Jab aap kisi button par click karte ho, toh event teen stages se guzarta hai:
- **Phase 1 — Capturing Phase (Upar se Neeche):** Event 'window -> document -> ul -> li -> button' tak neeche aata hai. Normally listeners capturing par nahi chalte jab tak aap 3rd argument '{ capture: true }' pass na karo.
- **Phase 2 — Target Phase:** Event exact element ('e.target') par pahunchta hai jis par user ne click kiya!
- **Phase 3 — Bubbling Phase (Neeche se Upar — Default):** Ab event 'button -> li -> ul -> body -> document' wapas upar bubble karta hai! Isi wajah se child button click karne par parent '<ul>' ka click handler bhi trigger ho jata hai.
- Tip: **'e.target'** wo asli element hai jahan click hua (jaise button ke andar ka '<span>' icon), aur **'e.currentTarget'** wo element hai jis par listener laga hai ('<ul>'). 'e.stopPropagation()' bubbling rokta hai, jabki 'e.preventDefault()' default form submit ya link redirect rokta hai!

2. Event Delegation Pattern (Production Best Practice):
1,000 buttons par listener lagane ke bajaye hum **sirf 1 listener parent '<ul>' par lagate hain**! Click bubble hokar '<ul>' tak aata hai, aur hum 'const btn = e.target.closest('button[data-id]');' check karte hain. 'closest()' isliye zaroori hai taaki agar button ke andar chhota '<svg>' icon clicked hua tab bhi sahi parent '<button>' mil jaye! Isse memory O(1) rehti hai aur dynamically added rows bhi bina re-binding ke automatically kaam karte hain.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"When a user interacts with a DOM element, the browser dispatches the event through three phases: the Capturing phase descending from window down to the target's parent, the Target phase at the clicked element itself, and the Bubbling phase rising back up through ancestors to window. By default, addEventListener handlers execute during the Bubbling phase unless the capture option is explicitly set to true.

Inside a listener, event.target identifies the exact deepest element that originated the event, whereas event.currentTarget identifies the element to which the listener is attached. Also, stopPropagation halts upward bubbling (or further capture), while preventDefault suppresses native browser actions like form submission or anchor navigation without stopping event propagation.

Event Delegation exploits event bubbling by attaching a single handler on a shared parent container rather than binding hundreds of listeners to individual rows. Inside the parent handler, calling event.target.closest(selector) safely resolves clicks on nested child icons or spans inside buttons. This cuts memory overhead to O(1) and handles dynamically inserted DOM elements automatically. Notice that events like focus and blur do not bubble, so delegated handlers use focusin and focusout instead."`,
    codeExample: `// Event Bubbling Simulation & Delegation Pattern (Pure JS Logic Demo)
function simulateDelegatedClick(eventPath, selectorAttr) {
  // Simulates target -> parent bubbling & closest() lookup
  for (const node of eventPath) {
    if (node.dataset && node.dataset[selectorAttr]) {
      return { matchedButtonId: node.dataset[selectorAttr], handledAt: 'parent-ul' };
    }
  }
  return { matchedButtonId: null, handledAt: 'ignored' };
}

// Input 1: User clicks nested <span> icon inside <button data-id="42">
const clickIconPath = [
  { tag: 'SPAN', dataset: {} },
  { tag: 'BUTTON', dataset: { id: '42' } },
  { tag: 'LI', dataset: {} },
  { tag: 'UL', dataset: {} },
];
console.log('Click on icon:', simulateDelegatedClick(clickIconPath, 'id'));
// Output: Click on icon: { matchedButtonId: '42', handledAt: 'parent-ul' }

// Input 2: User clicks empty space inside <ul> outside any button
const clickEmptyPath = [{ tag: 'UL', dataset: {} }];
console.log('Click outside:', simulateDelegatedClick(clickEmptyPath, 'id'));
// Output: Click outside: { matchedButtonId: null, handledAt: 'ignored' }`,
    diagramImage: 'images/js-10-dom-delegation.svg',
    diagramCaption:
      'Capturing -> Target -> Bubbling phases and O(1) Event Delegation pattern using e.target.closest() on parent containers.',
    tags: ['JavaScript', 'DOM', 'Event Delegation', 'Bubbling', 'Capturing'],
    updatedAt: '2026-11-28',
    createdAt: 1764203300000,
  },
  {
    id: 'blog-js-11-debounce-throttle',
    title: '11. Debouncing, Throttling, Memoization & Currying (Performance Patterns)',
    course: 'JavaScript',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Search bars aur scroll events par unnecessary API/DOM floods rokne ke liye Debounce vs Throttle implementations, aur Closures par base Memoization + Currying utilities.',
    theoryDefinition:
      'Debouncing and Throttling are closure-backed rate-limiting techniques that control high-frequency UI events. Debouncing delays execution until a quiet cooldown period elapses after the last event (ideal for search-as-you-type), whereas Throttling guarantees execution at most once per fixed time interval regardless of how rapidly events fire (ideal for scroll, resize, and drag tracking). Closures similarly power Memoization (caching pure function outputs by argument key) and Currying (transforming multi-argument functions into unary chains for composition).',
    hinglishContent: `Front-end interviews me coding machine test ka sabse common question: "Ek custom 'debounce()' ya 'throttle()' function likh kar dikhao!" Yeh dono utilities user experience ko smooth banati hain aur backend servers ko bekar API floods se bachati hain.

Diagram ke teeno sections ko crystal clear samjhein:

1. Debouncing ("Jab Ruko Tab Chalaunga"):
Socho user search box me **"JavaScript"** type kar raha hai — 10 letters! Agar aap har keystroke par 'fetch('/api/search?q=...')' bhejoge toh server par **10 API calls** jayengi aur purane slow responses aakar naya result overwrite bhi kar sakte hain! Debounce me har keystroke par purana 'clearTimeout(timerId)' cancel hota hai aur ek naya 'setTimeout(..., 300)' lagta hai. Jab tak user type karta rahega timer reset hota rahega; jaise hi user 300ms ke liye rukega, **sirf EK final API call** jayegi! Search inputs aur auto-save drafts ke liye best.

2. Throttling ("Har Fixed Interval Me Sirf Ek Baar"):
Ab socho user 5 seconds tak lagatar page scroll kar raha hai ya button fast click kar raha hai! Yahan Debounce lagaya toh scroll karte waqt kuch update hi nahi dikhega jab tak haath na ruke! Throttle ek fixed rate limit lagata hai — jaise har 300ms me max 1 baar 'now - lastCall >= limit' check karke run karo. Scroll progress bar, window resize, aur payment button double-submit protection ke liye Throttle best hai!

3. Memoization & Currying (Same Closure Power):
- **Memoization:** Agar koi heavy pure calculation same input '(40)' ke saath baar-baar call ho rahi hai, toh ek 'Map' cache closure me rakh kar dubara calculate karne ke bajaye O(1) me cached answer return karo! Multiple arguments ke liye 'JSON.stringify(args)' ya nested WeakMaps use kar sakte hain.
- **Currying:** 'add(a, b)' ko 'add(a)(b)' me todna taaki reusable configured functions ('const withTax = applyTax(0.18)') cleanly compose ho sakein. Yaad rakhein: custom debounce/throttle me 'fn.apply(this, args)' likhna zaroori hai taaki object methods par call karne par original 'this' context aur saare arguments preserve rahein!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Debouncing and Throttling are two essential rate-limiting patterns implemented via JavaScript closures to protect performance during rapid user events.

Debouncing delays invocation until a specified quiet window passes with no new triggers. Each incoming event clears the previous timer and schedules a fresh timeout, so the callback executes only once after activity pauses — making it ideal for search autocomplete, filter inputs, and auto-saving forms.

Throttling enforces a maximum execution frequency, guaranteeing the function runs at most once every N milliseconds during continuous bursts. Unlike debouncing, throttling delivers steady periodic updates while activity is ongoing, making it ideal for scroll tracking, drag handlers, and preventing duplicate checkout clicks. In production React code, I also pair debounced API fetches with AbortController so stale responses cannot race ahead of newer queries.

Using the same lexical closure mechanism, Memoization caches pure computation results in a Map keyed by serialized arguments for O(1) repeated cache hits without recomputation, while Currying transforms multi-parameter functions into composable single-argument chains for partial application and clean functional pipelines across event handlers and utilities."`,
    codeExample: `// 1. Custom Debounce & Throttle
function debounce(fn, delayMs) {
  let timerId;
  return function (...args) {
    clearTimeout(timerId);
    timerId = setTimeout(() => fn.apply(this, args), delayMs);
  };
}

function throttle(fn, limitMs) {
  let lastRun = 0;
  return function (...args) {
    const now = Date.now();
    if (now - lastRun >= limitMs) {
      lastRun = now;
      fn.apply(this, args);
    }
  };
}

// 2. Memoization + Currying Demo with Input & Output
function memoize(fn) {
  const cache = new Map();
  return (x) => {
    if (cache.has(x)) return \`CACHE_HIT:\${cache.get(x)}\`;
    const res = fn(x);
    cache.set(x, res);
    return \`COMPUTED:\${res}\`;
  };
}

const slowSquare = memoize((n) => n * n);
// Inputs: slowSquare(12) twice
console.log(slowSquare(12));                      // Output: COMPUTED:144
console.log(slowSquare(12));                      // Output: CACHE_HIT:144

const multiply = (a) => (b) => a * b;
const double = multiply(2);
console.log('Curried double(15):', double(15));   // Output: Curried double(15): 30`,
    diagramImage: 'images/js-11-debounce-throttle.svg',
    diagramCaption:
      'Event timelines for Debounce cooldown vs Throttle fixed-interval firing, plus closure-backed Memoization and Currying.',
    tags: ['JavaScript', 'Debounce', 'Throttle', 'Memoization', 'Currying'],
    updatedAt: '2026-11-28',
    createdAt: 1764203200000,
  },
  {
    id: 'blog-js-12-modules-weakmap',
    title: '12. ES6 Modules, Error Handling, Map/WeakMap & Browser Storage',
    course: 'JavaScript',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'ES Modules vs CommonJS (Tree Shaking), try/catch/finally traps, Map vs WeakMap garbage collection safety, aur localStorage vs sessionStorage vs HttpOnly Cookies security.',
    theoryDefinition:
      'Modern JavaScript applications use static ES Modules (import/export) rather than CommonJS (require), enabling Vite and Rollup to perform dead-code Tree Shaking and dynamic code splitting. Data structures like Map and Set extend key flexibility beyond plain objects, while WeakMap and WeakSet hold weak references to object keys so Garbage Collection can reclaim unreferenced DOM nodes or metadata automatically. Alongside structured Error handling (try/catch/finally and custom Error subclasses), web apps choose carefully between localStorage, sessionStorage, and HttpOnly Cookies based on persistence and XSS/CSRF security tradeoffs.',
    hinglishContent: `Ek strong JavaScript interview finish karne ke liye bundler modules, memory leaks, proper error handling, aur browser security basics bilkul crystal clear hone chahiye.

Diagram ke charo quadrants ko step-by-step samjhein:

1. ES Modules (ESM) vs CommonJS (CJS):
Purane Node projects me 'require()' (CommonJS) synchronous aur dynamic load hota tha. Modern React/Vite apps **ES Modules ('import'/'export')** use karte hain — jinka structure static hota hai, isliye Vite build ke time unused exports ko **Tree-Shaking** se automatically delete karke bundle chhota kar deta hai! Named exports ('export { sum }') tree-shaking ke liye best hote hain, aur dynamic 'import('./Chart')' lazy code-splitting karta hai.

2. 'Map' vs 'WeakMap' & 'Set' (Memory Leak Prevention):
Plain object me keys sirf strings/symbols hoti hain, jabki **'Map'** me functions, numbers, ya objects bhi key ban sakte hain aur insertion order preserved rehta hai. Lekin agar aap kisi DOM node ko 'Map' me key banakar store karoge aur DOM remove ho jaye, toh strong reference ki wajah se Garbage Collector use clean nahi kar payega (Memory Leak!). **'WeakMap'** sirf object keys leta hai aur **weak reference** rakhta hai — object delete hote hi GC automatically cache free kar deta hai!

3. Error Handling ('try / catch / finally'):
Custom errors 'class ApiError extends Error' se HTTP status/context preserve hota hai. Important detail: **'finally' block har haal me chalta hai** — chahe 'try' ke andar 'return' bhi likh diya ho! Aur yaad rahe synchronous 'try/catch' future 'setTimeout' callback ke andar ka error catch nahi kar sakta jab tak 'await' wrapped na ho.

4. Browser Storage Security ('localStorage' vs 'sessionStorage' vs 'Cookies'):
'localStorage' tab/browser band hone par bhi data rakhta hai (~5MB per origin), 'sessionStorage' sirf ek single browser tab ki lifetime tak rehta hai. Dono synchronously JS se readable hain — isliye XSS (Cross-Site Scripting) attack hone par chori ho sakte hain! Sensitive auth/refresh JWT tokens ke liye **'HttpOnly; Secure; SameSite' Cookies** sabse safe hoti hain kyunki JavaScript 'document.cookie' unhe padh hi nahi sakta aur server requests ke saath automatic send hoti hain.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Modern frontend architectures rely on static ES Modules (import/export) instead of CommonJS require() because static dependency graphs enable Vite and Rollup to perform Tree Shaking, removing dead exports and splitting lazy chunks via dynamic import().

For key-value storage, Map improves over plain objects by accepting arbitrary key types, preserving insertion order cleanly, and exposing O(1) size lookup, while Set provides fast O(n) array deduplication. When associating metadata with transient objects or DOM elements, WeakMap and WeakSet hold weak references so keys do not block Garbage Collection — preventing memory leaks, though this makes them non-iterable.

For error handling, subclassing Error preserves stack traces and domain metadata like HTTP status codes, while finally blocks guarantee cleanup execution even when try returns early. Finally, regarding browser persistence, both localStorage and sessionStorage offer ~5MB client storage (persistent vs per-tab) but remain accessible to JavaScript, making them vulnerable to XSS token theft. Consequently, sensitive authentication session tokens belong in HttpOnly, Secure, SameSite cookies rather than web storage."`,
    codeExample: `// 1. Set Deduplication & Map vs WeakMap
const rawTags = ['react', 'js', 'react', 'sql', 'js'];
console.log('Unique Set:', [...new Set(rawTags)]);
// Output: Unique Set: [ 'react', 'js', 'sql' ]

const metaCache = new WeakMap();
let domNode = { tag: 'DIV', id: 'hero' };
metaCache.set(domNode, { renderedAt: 101 });
console.log('WeakMap hit:', metaCache.get(domNode));
// Output: WeakMap hit: { renderedAt: 101 }
domNode = null; // Object eligible for GC cleanup automatically!

// 2. Custom Error & finally Execution Order
class ValidationError extends Error {
  constructor(message, field) {
    super(message);
    this.name = 'ValidationError';
    this.field = field;
  }
}

function parsePort(input) {
  try {
    if (!Number.isInteger(input) || input <= 0) {
      throw new ValidationError('Invalid port', 'port');
    }
    return input;
  } catch (err) {
    return \`Handled \${err.name} on \${err.field}\`;
  } finally {
    console.log('Finally cleanup always runs!');
  }
}

// Inputs: parsePort(-5) and parsePort(8080)
console.log('Invalid input:', parsePort(-5));
// Output:
// Finally cleanup always runs!
// Invalid input: Handled ValidationError on port
console.log('Valid input:', parsePort(8080));
// Output:
// Finally cleanup always runs!
// Valid input: 8080`,
    diagramImage: 'images/js-12-modules-storage-weakmap.svg',
    diagramCaption:
      'ESM Tree Shaking vs CommonJS, Map vs WeakMap GC safety, custom Error finally guarantee, and Web Storage vs HttpOnly Cookies.',
    tags: ['JavaScript', 'ES Modules', 'WeakMap', 'Error Handling', 'Web Storage'],
    updatedAt: '2026-11-28',
    createdAt: 1764203100000,
  },
];
