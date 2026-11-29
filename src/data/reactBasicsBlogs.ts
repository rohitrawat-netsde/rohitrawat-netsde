import type { BlogPost } from './blogsPortal';

export const REACT_BASICS_BLOGS: BlogPost[] = [
  {
    id: 'blog-react-01-jsx-props-state',
    title: '01. React Fundamentals: JSX Transformation, Props vs State & Unidirectional Flow',
    course: 'React JS',
    level: 'Beginner',
    status: 'Published',
    summary:
      'JSX compiler ke baad plain JS object kaise banta hai, Props vs State ka core difference, Unidirectional Data Flow, aur automatic XSS escaping.',
    theoryDefinition:
      'React uses JSX (JavaScript XML) as declarative syntax compiled at build time into _jsx() calls returning immutable React Element objects ({ $$typeof, type, props, key }). Data flows strictly one-way from parent to child via read-only Props, while State holds mutable component-owned memory whose setter functions schedule re-renders cleanly without manual DOM mutations.',
    hinglishContent: `React seekhte waqt sabse pehla mental model clear hona chahiye ki browser seedha JSX nahi samajhta aur React me data sirf ek direction (top-to-bottom) kyun flow karta hai!

Diagram ke teeno boxes ko dhyan se dekho:

1. **JSX Compilation Pipeline (Build Time -> Runtime):**
Jab aap \`<Button label="Save" />\` likhte ho, toh Vite, Babel, ya SWC build time par usey \`_jsx(Button, { label: "Save" })\` function call me convert kar dete hain (React 17+ New JSX Transform ke baad har file me \`import React from 'react'\` likhna zaroori nahi raha!). Runtime par yeh call ek simple immutable JavaScript object banata hai: \`{ $$typeof: Symbol(react.transitional.element), type: Button, props: { label: "Save" } }\`. Yahi lightweight object Virtual DOM ka base brick hai!

2. **Props vs State (Golden Rule):**
- **Props (Read-Only Input):** Bilkul function arguments jaisi hoti hain jo Parent component Child ko deta hai. Child kabhi \`props.price = 0\` mutate nahi kar sakta — React strict unidirectional data flow follow karta hai taaki bug dhundhna aasan rahe.
- **State (\`useState\`):** Component ki apni private memory hoti hai. Jab user button click karta hai aur \`setCount\` chalta hai, tab React component function ko dobara invoke karta hai aur sirf changed DOM patch karta hai!
- **Derived State Rule:** Jo value existing props ya state se calculate ho sakti hai (jaise \`filteredItems\` ya \`cartTotal\`), uske liye extra \`useState\` aur \`useEffect\` kabhi mat banao — seedha render ke andar compute karo! Agar do sibling components ko same state share karni ho toh state ko unke closest common parent me move karo (**Lifting State Up**).

3. **Auto XSS Escaping & Component Purity:**
JSX ke andar \`{userInput}\` likhne par React string ko automatically HTML escape kar deta hai — yani attacker \`<script>alert(1)</script>\` type kare toh browser text dikhayega, script run nahi karega! (Lekin \`dangerouslySetInnerHTML\` lagane se pehle **DOMPurify** sanitization mandatory hai). Har component **Pure Function** hona chahiye: render body me API calls ya random side effects direct mat likho.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"JSX is syntactic sugar over plain JavaScript, not HTML strings inside JS. During bundling via Vite, Babel, or SWC, JSX elements are compiled using the React 17+ automatic JSX runtime into _jsx() calls that produce lightweight, immutable React Element descriptor objects containing $$typeof, type, key, and props.

React enforces unidirectional one-way data flow: data travels downward from parent to child through read-only props, while child components notify parents upward by invoking callback functions passed via props. In contrast, state is mutable memory owned locally by a component; updating state through its setter schedules an asynchronous re-render. Whenever multiple siblings need the same synchronized data, I apply Lifting State Up to their nearest common parent, and I compute derived values directly during render rather than duplicating state unnecessarily.

Finally, JSX provides default XSS protection by escaping interpolated strings cleanly before writing text nodes to the DOM, avoiding injection unless dangerouslySetInnerHTML is explicitly used without sanitization. Keeping render functions pure — free of side effects — guarantees predictable updates, easy debugging, and safe concurrent rendering."`,
    codeExample: `// 1. JSX Input -> Compiled React Element Output
// Input JSX:
const element = <button className="btn" disabled={false}>Save</button>;

// Output Object created by _jsx('button', { className: 'btn', disabled: false, children: 'Save' }):
// {
//   type: 'button',
//   key: null,
//   props: { className: 'btn', disabled: false, children: 'Save' }
// }

// 2. Lifting State Up + Derived Total (No redundant state!)
import { useState } from 'react';

function CartCounter() {
  const [qty, setQty] = useState(2);
  const unitPrice = 499;
  const total = qty * unitPrice; // Derived directly — no extra useState!

  return (
    <button type="button" onClick={() => setQty((q) => q + 1)}>
      Qty: {qty} | Total: Rs.{total}
    </button>
  );
}
// Initial Output: "Qty: 2 | Total: Rs.998"
// After 1 Click Output: "Qty: 3 | Total: Rs.1497"`,
    diagramImage: 'images/react-01-jsx-props-state.svg',
    diagramCaption:
      'JSX Build-Time Transform -> Immutable React Element, Props vs State ownership, and Unidirectional Top-Down Flow.',
    tags: ['React JS', 'JSX', 'Props', 'State', 'Data Flow'],
    updatedAt: '2026-11-28',
    createdAt: 1764208000000,
  },
  {
    id: 'blog-react-3-vdom-perf',
    title: '02. Virtual DOM, Fiber Architecture, O(n) Reconciliation & Keys',
    course: 'React JS',
    level: 'Advanced',
    status: 'Published',
    summary:
      'State update se lekar Fiber Render Phase, O(n) Diffing Algorithm, stable key prop kyun zaroori hai, aur Commit Phase DOM patching ka complete breakdown.',
    theoryDefinition:
      'React separates UI updates into an interruptible Render Phase — where React invokes components to construct a lightweight Fiber tree and diffs it against the current committed tree in O(n) heuristic time — and a synchronous Commit Phase that flushes minimal patches to the real browser DOM. Stable element key props let list reconciliation match moved or deleted instances without corrupting local state.',
    hinglishContent: `React ki sabse badi strength yeh hai ki har chhoti state change par poora browser DOM rebuild nahi hota! Lekin jab list ke items jumble hone lagein ya input focus gayab hone lage, tab samajh aata hai ki React ka **Fiber Reconciliation** aur **\`key\`** prop kaise kaam karta hai!

Diagram ke 3 phases ko crystal clear tarike se samjhein:

1. **Step 1 — Trigger & Render Phase (Fiber Tree Construction):**
Jab aap \`setState\` ya Redux dispatch karte ho, React seedha real DOM ko touch nahi karta! Pehle **Render Phase** chalta hai jahan component functions call hote hain aur memory me ek **Work-In-Progress Fiber Tree** (linked list of work units) banta hai. Render Phase **pure aur interruptible** hota hai — yani React 18+ me high-priority user typing aane par heavy background tree calculation pause karke baad me resume kar sakta hai!

2. **Step 2 — Diffing Algorithm O(n) & Stable Keys Trap:**
Do trees ko exact compare karne me normally O(n^3) time lagta, par React 2 smart assumptions se isko **O(n)** me solve karta hai:
- **Rule A (Element Type Change):** Agar parent \`<div>\` se \`<span>\` ban gaya, toh React purana poora subtree destroy (unmount) karke scratch se naya banata hai.
- **Rule B (List Keys):** Arrays render karte waqt React \`key\` prop dekh kar match karta hai ki kaunsa element shift hua aur kaunsa delete! Agar aapne lazy hokar \`key={index}\` lagaya aur list sort/prepend/filter kar di, toh saare indexes shift ho jaate hain — React galat row me purani checkbox/input state reuse kar deta hai! Isliye dynamic lists me **hamesha unique stable ID (\`key={item.id}\`)** lagao! (Bonus: kisi component par \`key={resetVersion}\` change karne se aap uski poori state cleanly reset bhi kar sakte ho!).

3. **Step 3 — Commit Phase (Minimal Real DOM Patches):**
Diffing se jo exact mutations nikalte hain (sirf ek text node ya class change), React **Commit Phase** me unhe synchronously ek saath real DOM par apply karta hai aur phir \`useLayoutEffect\` (paint se pehle) aur \`useEffect\` (paint ke baad) execute karta hai.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"React decouples state updates from costly browser DOM mutations through a two-stage pipeline built on the Fiber architecture: the Render Phase and the Commit Phase.

During the Render Phase, state, prop, or context changes trigger React to build a work-in-progress Fiber tree and reconcile it against the previous committed tree using an O(n) heuristic diffing algorithm instead of O(n^3) general tree comparison. Two core heuristics make diffing fast: first, elements with different types tear down and remount the entire subtree cleanly; second, sibling arrays rely on the 'key' prop to track identity across insertions, deletions, and reordering.

Using array index as a key in dynamic or sortable lists breaks identity matching when items shift — React reuses DOM instances and local state like uncontrolled inputs on the wrong items and wastes DOM writes. Therefore, I always assign stable unique backend IDs as keys, and occasionally change a component's key intentionally when a full state reset is desired.

Finally, in the synchronous Commit Phase, React flushes only the minimal computed DOM diffs in a single batch, updates refs, runs useLayoutEffect before browser paint, and schedules passive useEffect callbacks afterward."`,
    codeExample: `// Input: Dynamic Sortable List demonstrating why index keys corrupt local input state
// Suppose initial list = [{ id: 't1', label: 'Task A' }, { id: 't2', label: 'Task B' }]
// User types "Done!" inside Task A's <input>, then prepends { id: 't0', label: 'Urgent' } at index 0.

import { useState } from 'react';

interface Task {
  id: string;
  label: string;
}

export function ReconciliationDemo() {
  const [tasks, setTasks] = useState<Task[]>([
    { id: 't1', label: 'Task A' },
    { id: 't2', label: 'Task B' },
  ]);

  const prependUrgent = () =>
    setTasks((prev) => [{ id: 't0', label: 'Urgent' }, ...prev]);

  return (
    <div>
      <button type="button" onClick={prependUrgent}>Prepend Urgent</button>
      <ul>
        {/* WRONG with key={index}: "Done!" input text stays stuck at index 0 ("Urgent")! */}
        {/* CORRECT with key={task.id}: React inserts 't0' at top & preserves 't1' input state */}
        {tasks.map((task) => (
          <li key={task.id}>
            <span>{task.label}: </span>
            <input defaultValue="" placeholder="notes" />
          </li>
        ))}
      </ul>
    </div>
  );
}
// Output after Prepend Urgent:
// Li[0] (t0): "Urgent:" + empty input ""
// Li[1] (t1): "Task A:" + preserves "Done!"`,
    diagramImage: 'images/react-virtual-dom-reconciliation.jpg',
    diagramCaption:
      'React Render Phase (Fiber Tree) -> O(n) Heuristic Diffing with Stable Keys -> Synchronous Minimal DOM Commit Phase.',
    tags: ['React JS', 'Virtual DOM', 'Fiber', 'Reconciliation', 'Keys'],
    updatedAt: '2026-11-28',
    createdAt: 1764207900000,
  },
  {
    id: 'blog-react-1',
    title: '03. Core Hooks Deep Dive: useState Batching, Stale Closures & useEffect Cleanup',
    course: 'React JS',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Hooks internal call-order linked list rule, useState functional updater (c => c + 1), stale closure trap, StrictMode double-run, aur AbortController cleanup.',
    theoryDefinition:
      'React Hooks let function components hold state and synchronize with external systems by attaching metadata slots in strict call order onto each Fiber node. State setters queue updates for the next render (requiring functional updaters when computing from prior state), while useEffect executes asynchronously after browser paint and must return deterministic cleanup functions to cancel timers, subscriptions, and stale network requests.',
    hinglishContent: `Hooks React ka daily toolkit hain — lekin \`useState\` batching, **Stale Closures**, aur \`useEffect\` cleanup traps par interviews me sabse zyada candidates phans jaate hain!

Diagram ke 3 sections ko step-by-step samjhein:

1. **Hooks Linked-List Order Rule (Conditional Hooks Ban Kyun Hain?):**
React internally component ke naam se state save nahi karta — balki har Fiber node par Hooks ek **ordered Linked List** slots (\`Hook 0 -> Hook 1 -> Hook 2\`) me store hote hain! Agar aapne \`if (isAdmin) { useState(...) }\` likh diya aur condition toggle hui, toh Hook index shift ho kar galat state read karega! Isliye **Top-Level Hooks Only** — kabhi loop ya \`if\` ke andar Hook call mat karo!

2. **Functional Updater & Stale Closure Trap:**
Har render apne saath props aur state ki ek frozen **JavaScript Closure snapshot** banata hai:
- Agar aap ek click me 2 baar \`setCount(count + 1); setCount(count + 1);\` likho aur current \`count = 0\`, toh dono lines \`0 + 1\` dekhengi aur answer **1** aayega, 2 nahi! Sahi tarika hai functional updater \`setCount((c) => c + 1)\` jo React queue ki latest state read karta hai!
- Same tarah \`useEffect(..., [])\` ke andar \`setInterval\` me \`count\` read karoge toh wo hamesha mount wali initial value \`0\` par freeze rahega (**Stale Closure**) jab tak functional updater ya dependency use na karo.

3. **\`useEffect\` Timing, \`AbortController\` & React 18 StrictMode:**
\`useEffect\` browser ke screen **paint karne ke BAAD** asynchronously chalta hai taaki UI freeze na ho (agar DOM width measure karke turant position badalni ho toh flicker rokne ke liye \`useLayoutEffect\` lagate hain jo paint se pehle synchronously chalta hai).
Har subscription, timer, ya API fetch me cleanup return karo — khaas kar fast tab switch ya search typing par **Fetch Race Condition** rokne ke liye \`AbortController\` use karo! Development me React 18+ StrictMode intentionally **Mount -> Cleanup -> Remount** chalata hai taaki aapko turant dikhe ki aapne cleanup bhool toh nahi diya!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Under the hood, React tracks Hooks on each Fiber node as a sequentially ordered linked list tied strictly to call order — which is why Hooks must only be called at the top level of function components or custom hooks, never inside conditionals or loops.

Each render forms an isolated closure over its state and props snapshot. Calling setCount(count + 1) multiple times in the same event handler reads the same stale snapshot, whereas functional updates setCount(prev => prev + 1) operate reliably against React's queued state. Similarly, timers or listeners inside empty-dependency effects capture initial render values unless updated functionally or wired through dependencies.

useEffect is meant strictly for synchronizing with external systems — network requests, WebSockets, DOM event listeners, and timers — executing asynchronously after browser paint. Returning a cleanup function ensures previous effects tear down cleanly before re-running or unmounting, which React 18 Development StrictMode intentionally verifies by double-invoking setup and cleanup. For asynchronous fetches, I attach an AbortController in cleanup to prevent out-of-order race conditions, and I use useLayoutEffect solely when synchronous DOM measurements must occur before paint to prevent visual flicker."`,
    codeExample: `import { useEffect, useState } from 'react';

// 1. Batched State Update + Stale-Safe AbortController Fetch
export function ProfileViewer({ userId }: { userId: number }) {
  const [clicks, setClicks] = useState(0);
  const [name, setName] = useState('Loading...');

  // Input: user switches from userId=1 to userId=2 rapidly before request #1 resolves
  useEffect(() => {
    const controller = new AbortController();

    async function loadUser() {
      try {
        const res = await fetch(\`/api/users/\${userId}\`, { signal: controller.signal });
        const data = (await res.json()) as { name: string };
        setName(data.name);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') setName('Error');
      }
    }

    loadUser();
    // Cleanup aborts request #1 automatically so old response NEVER overwrites userId=2!
    return () => controller.abort();
  }, [userId]);

  const handleDoubleIncrement = () => {
    setClicks((c) => c + 1);
    setClicks((c) => c + 1); // Uses updater queue -> +2 instead of stale +1!
  };

  return <button onClick={handleDoubleIncrement}>{name} ({clicks})</button>;
}
// Output after 1 click: clicks = 2
// Output on fast userId 1 -> 2 switch: userId=1 aborted, displays userId=2's name cleanly.`,
    diagramImage: 'images/react-03-hooks-lifecycle.svg',
    diagramCaption:
      'Hooks Linked-List Slots, Functional Updater Queue, Stale Closures, StrictMode Double-Run & Post-Paint Cleanup Order.',
    tags: ['React JS', 'useState', 'useEffect', 'Cleanup', 'Stale Closure'],
    updatedAt: '2026-11-28',
    createdAt: 1764207800000,
  },
  {
    id: 'blog-react-04-memo-lazy',
    title: '04. Performance Hooks & Code Splitting: useMemo, useCallback, React.memo & React.lazy',
    course: 'React JS',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Referential equality kyun toot-ti hai, React.memo + useCallback + useMemo kab lagana hai, React.lazy + Suspense route splitting, aur kab memoization waste hoti hai.',
    theoryDefinition:
      'React compares React.memo props and Hook dependency arrays by shallow Object.is referential equality. Inline arrow functions or object literals created on every parent re-render break memoization unless stabilized with useCallback (memoizing function identity) and useMemo (memoizing computed values or object references). Additionally, React.lazy paired with Suspense performs route-level and component-level code splitting to shrink initial JavaScript payloads.',
    hinglishContent: `Performance tuning me adhe log bina Profiler dekhe har jagah \`useMemo\` aur \`useCallback\` thok dete hain, aur aadhe log sirf \`React.memo\` lagakar khush ho jaate hain jabki wo kaam hi nahi kar raha hota!

Diagram ke teeno boxes se sachchai samjhein:

1. **\`React.memo\` Kyun Break Hota Hai? (Referential Equality Trap):**
Socho aapne \`const HeavyRow = React.memo(Row)\` wrap kar diya. Lekin Parent component jab bhi re-render hota hai, JavaScript memory me har \`onClick={() => handleEdit(id)}\` ya \`style={{ color: 'red' }}\` ka **naya memory reference** ban jata hai!
Jab \`React.memo\` check karta hai \`Object.is(prevProps.onClick, nextProps.onClick)\`, result aata hai **FALSE** — aur \`HeavyRow\` phir bhi re-render ho jata hai! Matlab akela \`React.memo\` tabhi chalega jab aap function props par **\`useCallback\`** aur object/array props par **\`useMemo\`** lagayein!

2. **\`useMemo\` vs \`useCallback\` (1-Line Mental Model):**
- **\`useMemo(() => fn(), deps)\`:** Function ko call karke uski **Return Value** (filtered array, heavy total, ya memoized config object) cache karta hai.
- **\`useCallback(fn, deps)\`:** Function ko call nahi karta — poori **Function Reference** hi cache karta hai taaki child \`React.memo\` ko wahi purana pointer mile (factually \`useCallback(fn, d)\` is equivalent to \`useMemo(() => fn, d)\`).

3. **\`React.lazy\`, List Virtualization & Over-Memoization Warning:**
- **Code Splitting:** Admin Dashboard, PDF viewer, ya Recharts graphs ko main initial bundle me load mat karo! \`const AdminPage = lazy(() => import('./AdminPage'))\` + \`<Suspense fallback={<Skeleton />}>\` lagao taaki initial route par sirf zaroori JavaScript download ho aur FCP/LCP metrics super fast rahein.
- **Virtualization:** Agar 10,000 table rows hain toh memo se kaam nahi chalega — **\`@tanstack/react-virtual\`** lagao jo viewport ke andar screen par dikhne wali sirf 15 rows DOM me mount karta hai!
- **Structural Optimization First:** Aksar \`useMemo\` lagane se zyada cleanly aap fast badalne wali state (e.g. timer ya live search box) ko ek chhote leaf child component me move kar sakte ho ya \`{children}\` composition use karke siblings ke wasted re-renders zero kar sakte ho. Plus React 19 ka **React Compiler** build-time par automatic memoization karke manual \`useMemo\` clutter kam kar deta hai.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"In React, wrapping a component in React.memo only skips re-rendering when all props remain shallowly equal under Object.is. However, JavaScript recreates inline functions and object literals on every render, breaking referential equality and silently invalidating React.memo. That is why React.memo usually pairs with useCallback to stabilize function references passed to memoized children or effect dependencies, and useMemo to cache expensive derived computations or preserve object/array references.

That said, I avoid premature memoization because dependency checking adds memory and comparison overhead on trivial calculations. My workflow is to profile bottlenecks first using React DevTools Profiler and Flamegraph. Before adding hooks, I apply structural optimizations — colocate fast-changing state inside leaf components so heavy siblings never re-render, or pass static subtrees as children props.

For large datasets of thousands of rows, memoization is insufficient, so I adopt windowing/virtualization libraries like TanStack Virtual. Finally, to reduce initial JavaScript bundle size and improve LCP, I split heavy routes and charts dynamically using React.lazy wrapped in Suspense fallback boundaries."`,
    codeExample: `import { Suspense, lazy, memo, useCallback, useMemo, useState } from 'react';

// 1. Route / Heavy Component Code Splitting (separate JS chunk)
const AnalyticsChart = lazy(() => import('./AnalyticsChart'));

// 2. Memoized Child skips re-renders unless 'label' or 'onSelect' ref changes
const PillButton = memo(function PillButton({
  label,
  onSelect,
}: {
  label: string;
  onSelect: (tag: string) => void;
}) {
  return <button onClick={() => onSelect(label)}>{label}</button>;
});

export function CatalogOptimizer({ prices }: { prices: number[] }) {
  const [selected, setSelected] = useState('All');
  const [clicks, setClicks] = useState(0);

  // Stable function reference across unrelated 'clicks' renders
  const handleSelect = useCallback((tag: string) => {
    setSelected(tag);
  }, []);

  // Heavy derived math cached unless 'prices' array changes
  const totalValue = useMemo(
    () => prices.reduce((sum, p) => sum + p, 0),
    [prices]
  );

  return (
    <div>
      <button onClick={() => setClicks((c) => c + 1)}>Unrelated Clicks: {clicks}</button>
      <PillButton label="React" onSelect={handleSelect} />
      <p>Selected={selected} | Total={totalValue}</p>
      <Suspense fallback={<span>Loading chart chunk...</span>}>
        <AnalyticsChart />
      </Suspense>
    </div>
  );
}
// Input: prices = [100, 250, 150], user clicks "Unrelated Clicks" 5 times
// Output: Total=500 computed ONCE; PillButton does NOT re-render on clicks changes.`,
    diagramImage: 'images/react-04-memo-lazy.svg',
    diagramCaption:
      'Referential Equality Trap breaking React.memo, useMemo vs useCallback mental model, React.lazy + Suspense & Virtualization.',
    tags: ['React JS', 'useMemo', 'useCallback', 'React.memo', 'React.lazy'],
    updatedAt: '2026-11-28',
    createdAt: 1764207700000,
  },
  {
    id: 'blog-react-05-ref-reducer',
    title: '05. Ref & Complex State Hooks: useRef (DOM + Mutable Box), useReducer & useId',
    course: 'React JS',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'useRef vs useState farq, DOM focus/scroll refs, forwardRef vs React 19 direct ref prop, useImperativeHandle, useReducer state machine, aur SSR-safe useId.',
    theoryDefinition:
      'useRef creates a mutable { current } container that persists identically across component renders without triggering re-renders upon mutation, serving both imperative DOM handles (focus, measure, media playback) and non-visual instance state (timer IDs, previous values). React 19 allows ref as a standard function prop without forwardRef. For complex interdependent transitions, useReducer centralizes state updates into a pure reducer function with a permanently stable dispatch identity.',
    hinglishContent: `\`useState\` ke alawa React me teen bohot powerful hooks hain jo codebase ko clean aur bug-free banate hain: **\`useRef\`**, **\`useReducer\`**, aur **\`useId\`**!

Diagram ke 3 pillars ko detail me dekhein:

1. **\`useRef\` Ke Do Roop (DOM Handle + Silent Mutable Box):**
\`useRef(init)\` memory me ek plain object \`{ current: init }\` deta hai jiska reference component ke poori life same rehta hai. Sabse bada farq: **\`ref.current = 99\` karne par component re-render NAHI hota!**
- **Use Case A (DOM Access):** \`<input ref={inputRef} />\` par \`inputRef.current?.focus()\` ya video play/pause karna. (Rule: kabhi \`ref.current\` ko render JSX ke andar read/write mat karo — sirf event handlers ya \`useEffect\` me use karo!).
- **Use Case B (Instance Box):** \`setInterval\` ka timer ID, previous state value, ya WebSocket object rakhna jiske badalne par UI update nahi chahiye!

2. **\`forwardRef\`, \`useImperativeHandle\` & React 19 Direct \`ref\`:**
React 18 tak parent se child custom \`<CustomInput>\` ko ref bhejne ke liye component ko \`forwardRef((props, ref) => ...)\` me wrap karna padta tha — aur agar child se sirf \`.focus()\` aur \`.clear()\` methods expose karne hon (poora \`<input>\` node chhupa kar) toh \`useImperativeHandle\` lagta tha. **React 19 Good News:** Ab \`ref\` normal prop ban gaya hai — seedha \`function CustomInput({ ref, ...props })\` likho, \`forwardRef\` deprecated ho raha hai!

3. **\`useReducer\` (Complex State Machine) & \`useId\`:**
- Jab aapke component me 4-5 connected states hon (\`loading\`, \`data\`, \`error\`, \`page\`, \`retryCount\`), toh multiple \`useState\` lagane se impossible states aa sakti hain (jaise \`loading=true\` aur \`error="Failed"\` ek saath!). **\`useReducer\`** saare transitions ek pure \`(state, action) => nextState\` reducer me daal kar illegal states band kar deta hai — plus React guarantee deta hai ki **\`dispatch\` function ka reference hamesha stable** rehta hai!
- **\`useId()\`:** SSR/Hydration mismatches aur duplicate IDs se bachne ke liye har \`<label htmlFor={id}>\` + \`<input id={id} />\` ko unique deterministic ID deta hai (list \`key\` ke liye kabhi use mat karna!).`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"useRef returns a mutable { current } object whose identity persists across the entire component lifetime without triggering re-renders when modified. I use it for two main purposes: first, imperative DOM operations such as programmatically focusing inputs, scrolling containers, or integrating third-party canvas/video libraries; second, holding mutable non-UI values like timeout IDs, AbortControllers, or previous render snapshots cleanly outside React's render cycle.

Up through React 18, forwarding refs to child components required wrapping them in forwardRef, optionally pairing with useImperativeHandle to expose only controlled methods like focus or reset instead of the raw DOM node. In React 19, ref is passed directly as a regular prop to function components cleanly.

When state transitions involve multiple interdependent fields — such as multi-step wizards or async workflows with loading, error, data, and pagination flags — I prefer useReducer over scattered useState calls. A pure reducer prevents impossible state combinations, centralizes business rules for easy unit testing, and provides a dispatch function with guaranteed referential stability. Lastly, I use useId to generate collision-free, hydration-safe accessibility IDs for labels and ARIA attributes, never as list keys."`,
    codeExample: `import { useId, useReducer, useRef } from 'react';

type State = { status: 'idle' | 'loading' | 'success'; count: number };
type Action = { type: 'START' } | { type: 'DONE'; add: number };

function statsReducer(state: State, action: Action): State {
  switch (action.type) {
    case 'START':
      return { ...state, status: 'loading' };
    case 'DONE':
      return { status: 'success', count: state.count + action.add };
  }
}

export function RefAndReducerBox() {
  const inputRef = useRef<HTMLInputElement>(null); // Imperative DOM ref
  const silentClicksRef = useRef(0);               // Mutable box (no re-render)
  const fieldId = useId();                         // Hydration-safe label ID
  const [state, dispatch] = useReducer(statsReducer, { status: 'idle', count: 0 });

  const handleTrackAndFocus = () => {
    silentClicksRef.current += 1;                  // Does NOT re-render component
    inputRef.current?.focus();
    dispatch({ type: 'DONE', add: 1 });            // Triggers 1 deterministic render
  };

  return (
    <div>
      <label htmlFor={fieldId}>Query</label>
      <input id={fieldId} ref={inputRef} />
      <button onClick={handleTrackAndFocus}>
        StateCount={state.count} | Status={state.status}
      </button>
    </div>
  );
}
// Input: User clicks button twice
// Output: silentClicksRef.current = 2 (no extra renders), UI shows "StateCount=2 | Status=success"`,
    diagramImage: 'images/react-05-ref-reducer.svg',
    diagramCaption:
      'useRef (DOM + Mutable Box) vs useState, React 19 direct ref prop, hydration-safe useId & useReducer state machine.',
    tags: ['React JS', 'useRef', 'useReducer', 'useId', 'forwardRef'],
    updatedAt: '2026-11-28',
    createdAt: 1764207600000,
  },
];
