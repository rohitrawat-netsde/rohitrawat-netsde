import type { BlogPost } from './blogsPortal';

export const REACT_ADVANCED_BLOGS: BlogPost[] = [
  {
    id: 'blog-react-06-patterns-boundaries',
    title: '06. Custom Hooks & Patterns: Children Composition, Compound Components & Error Boundaries',
    course: 'React JS',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Custom Hooks stateful logic reuse karte hain (state nahi), Children Composition re-render bachata hai, Compound Components API, aur Error Boundaries crash isolation.',
    theoryDefinition:
      'Custom Hooks extract reusable stateful logic (naming convention use*) where each caller receives isolated Fiber state slots, superseding HOCs and Render Props for cleaner composition. Component patterns such as Children Composition prevent unnecessary subtree re-renders, while Compound Components share implicit parent Context across declarative sub-tags. Error Boundaries (getDerivedStateFromError / componentDidCatch) catch synchronous render/lifecycle errors in descendant trees to render resilient fallback UIs.',
    hinglishContent: `Senior React codebases me duplicate logic hatane aur 20-prop components se bachne ke liye teen architectural patterns sabse zyada use hote hain: **Custom Hooks**, **Composition / Compound Components**, aur **Error Boundaries**!

Diagram ke 3 boxes ko depth me samjhein:

1. **Custom Hooks (\`useDebounce\`, \`useLocalStorage\`):**
Custom Hook koi magic API nahi — bas ek plain JavaScript function hai jiska naam **\`use\`** se start hota hai (taaki React linter Hooks rules check kar sake) aur jo andar React hooks call karta hai!
**Interview Classic Question:** "Agar Dashboard aur Navbar dono ek hi \`useFetchUser()\` custom hook call karein, toh kya dono ki state share hoti hai?" **Bilkul NAHI!** Custom Hooks **stateful LOGIC share karte hain, STATE nahi!** Har caller component ko apni independent Fiber state milti hai. (Aur hamesha hook ke andar \`useEffect\` cleanup return karna zaroori hai).

2. **\`{children}\` Composition & Compound Components:**
- **Re-Render Shield:** Agar ek Wrapper div me mouse-move state badal rahi hai aur aapne \`<MouseTracker><HeavyChart /></MouseTracker>\` ko \`children\` prop ke through pass kiya, toh \`MouseTracker\` re-render hone par bhi \`HeavyChart\` **re-render NAHI hoga** kyunki \`children\` React element reference parent ne banaya tha aur wo change nahi hua!
- **Compound Pattern:** Ek Modal ya Tabs me 15 props (\`headerTitle\`, \`showCloseIcon\`, \`footerText\`) dene ki bajaye \`<Tabs><Tabs.List /><Tabs.Panel /></Tabs>\` API banao jahan parent \`TabsContext\` quietly child sub-components ko state deta hai!

3. **Error Boundaries (White Screen of Death Se Bachav):**
JavaScript error aate hi poora React tree unmount hokar blank white screen dikhata hai! **Error Boundary** ek Class Component hota hai (\`static getDerivedStateFromError\` fallback UI set karta hai, \`componentDidCatch\` Sentry/telemetry par error log karta hai — aaj bhi Error Boundary ka direct Hook equivalent nahi aaya, isliye production apps me \`react-error-boundary\` package with \`resetKeys\` aur Retry button use karte hain). **Important Catch:** Error Boundaries async \`setTimeout\`, \`onClick\` event handlers, ya Server errors ko nahi pakadte — yeh sirf **render phase aur lifecycle errors** ko cleanly isolate karke baaki dashboard ko working rakhte hain!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Custom Hooks allow clean extraction and reuse of stateful logic — such as debouncing, media queries, permissions, or fetch orchestration — without the wrapper nesting of Higher-Order Components or Render Props. Because Hooks attach state to the calling component's Fiber slots, custom hooks share logic rather than state itself; every consumer receives an isolated copy.

For UI structure, I rely on component composition via children props and the Compound Component pattern. Passing elements through children decouples parent layout state from child subtrees — avoiding unnecessary child re-renders naturally without memo wrappers. For complex widgets like Tabs, Accordions, or Modals, Compound Components pair a shared internal context with declarative sub-components, eliminating brittle prop explosion.

To prevent single UI bugs from crashing the entire app, I wrap independent route sections and third-party widgets in Error Boundaries using react-error-boundary. Error Boundaries catch errors thrown during rendering and lifecycle phases via getDerivedStateFromError and log them in componentDidCatch, displaying targeted recovery fallbacks with resetKeys. Since Error Boundaries do not catch event-handler or async promise errors, I handle those explicitly with try/catch or Action error states."`,
    codeExample: `import { Component, type ReactNode, useEffect, useState } from 'react';

// 1. Custom Hook: Reusable Debounce Logic with automatic timer cleanup
export function useDebouncedValue<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(id); // Cancels stale timer on rapid typing
  }, [value, delayMs]);
  return debounced;
}

// 2. Production Error Boundary isolating render crashes cleanly
export class SectionErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(err: Error) { console.error('Telemetry:', err.message); }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

// Input: useDebouncedValue("reac" -> "react", 300ms) inside SectionErrorBoundary
// Output: Only 1 "react" update fires after 300ms quiet window; child throw shows fallback instead of blank page.`,
    diagramImage: 'images/react-06-patterns-boundaries.svg',
    diagramCaption:
      'Custom Hook State Isolation, {children} Re-Render Shield + Compound Components & Error Boundary Catch Scope.',
    tags: ['React JS', 'Custom Hooks', 'Compound Components', 'Error Boundary'],
    updatedAt: '2026-11-28',
    createdAt: 1764207500000,
  },
  {
    id: 'blog-react-2',
    title: '07. Context API vs Redux Toolkit (createSlice, Immer, createSelector & RTK Query)',
    course: 'React JS',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Context API performance trap kab aata hai, Redux Toolkit createSlice + Immer immutable updates, createSelector memoization, aur Server vs Client state.',
    theoryDefinition:
      'React Context passes global values down the tree without prop drilling, yet broadcasts updates that re-render every subscribed consumer whenever the provider value reference changes. Redux Toolkit solves high-frequency client state management through configureStore, Immer-powered createSlice reducers, async thunks, and Reselect createSelector memoization so only components subscribing to changed slices or derived results re-render.',
    hinglishContent: `React interviews ka sabse common architectural sawaal: **"Context API hote hue hum Redux Toolkit ya Zustand kyun use karte hain?"**

Diagram ke teeno blocks ko clearly samjhein:

1. **Context API (Low-Frequency Dependency Injection) & Re-Render Trap:**
Context API actually koi state manager nahi hai — yeh ek **transport pipe** hai jo Auth User, Theme (Dark/Light), ya Language ko bina Prop Drilling ke deep children tak pahunchata hai.
**Performance Trap:** Agar aapne ek hi \`AppContext\` me \`user\`, \`theme\`, aur \`notificationsCount\` sab ek saath daal diye, toh har notification par Provider ka \`value={{ ... }}\` object naya banega aur **har consumer re-render hoga** — chahe wo component sirf \`theme\` hi kyun na padh raha ho! Fix: alag chhote contexts (\`AuthContext\`, \`ThemeContext\`) banao aur \`value\` ko \`useMemo\` se wrap karo!

2. **Redux Toolkit Flow (\`configureStore\` + \`createSlice\` + Immer):**
High-frequency global updates (shopping cart, admin task filters, pagination metadata, ya live telemetry) ke liye **Redux Toolkit** best architecture hai kyunki har UI component \`useAppSelector\` ke zariye sirf apni zaroori state field subscribe karta hai!
RTK flow: Button click -> \`dispatch(addTask(payload))\` -> **\`createSlice\`** reducer action handle karta hai -> Redux store atomically update hota hai. Andar **Immer** library hoti hai jo \`state.items.push(item)\` jaise clean code ko safely **immutable new object copy** me convert karti hai bina manual spread operators likhe!

3. **\`createSelector\` Optimization, Middleware & Server State Separation:**
Dhyan rahe: \`useAppSelector((s) => s.blogs.items.filter(...))\` likhne par har kisi aur unrelated slice ke update par \`.filter()\` ek **naya array reference** banayega aur component faltu re-render hoga! **\`createSelector\`** (Reselect) inputs ke references check karta hai — jab tak \`blogs\` ya \`filter\` change na ho, wahi exact cached array reference return karta hai! Plus Redux DevTools har action ka time-travel trace dikhata hai. Aur remote REST/GraphQL server API caching ke liye manual Redux thunks likhne ki bajaye **RTK Query** ya **TanStack React Query** (automatic request deduplication, caching, \`staleTime\`, aur background focus refetch) use karna modern production best practice hai!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"While React Context solves prop drilling cleanly, it is designed as a dependency injection transport rather than a high-frequency state engine. Any reference change on Context.Provider forces every component calling useContext to re-render, even if it only reads an unchanged property — so I split Contexts by domain, memoize provider values, and restrict Context to stable globals like theme, locale, or authenticated user identity.

For complex, frequently updated client state, I choose Redux Toolkit or lightweight stores like Zustand because selector subscriptions isolate re-renders strictly to affected components. Redux Toolkit eliminates traditional Redux boilerplate via configureStore and createSlice, leveraging Immer internally so concise draft mutations compile into safe immutable updates with full DevTools time-travel debugging.

A subtle Redux pitfall is returning unmemoized arrays from useSelector using .filter() or .map(), which breaks referential checks. I wrap derived filters and sorted pagination views in createSelector so outputs stay memoized until inputs truly change. Finally, I separate server cache state from client UI state using RTK Query or TanStack Query for automated caching, request deduplication, and background revalidation."`,
    codeExample: `import { configureStore, createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface Blog { id: string; course: string; title: string; }

const blogsSlice = createSlice({
  name: 'blogs',
  initialState: {
    items: [{ id: '1', course: 'React JS', title: 'Hooks' }] as Blog[],
    filterCourse: 'React JS',
  },
  reducers: {
    addBlog(state, action: PayloadAction<Blog>) {
      state.items.push(action.payload); // Immer safely creates immutable state!
    },
  },
});

const store = configureStore({ reducer: { blogs: blogsSlice.reducer } });
type RootState = ReturnType<typeof store.getState>;

// Memoized Reselect selector: returns identical reference unless items or filterCourse changes
const selectFilteredBlogs = createSelector(
  [(s: RootState) => s.blogs.items, (s: RootState) => s.blogs.filterCourse],
  (items, course) => items.filter((b) => b.course === course)
);

// Input: Dispatch addBlog({ id: '2', course: 'SQL', title: 'Joins' })
store.dispatch(blogsSlice.actions.addBlog({ id: '2', course: 'SQL', title: 'Joins' }));
const reactBlogsA = selectFilteredBlogs(store.getState());
const reactBlogsB = selectFilteredBlogs(store.getState());
// Output: reactBlogsA.length === 1 (SQL filtered out), reactBlogsA === reactBlogsB (memoized hit!)`,
    diagramImage: 'images/react-07-context-rtk.svg',
    diagramCaption:
      'Context Broadcast Re-Render Trap vs Redux Toolkit Unidirectional Store, Immer Drafts & Memoized createSelector.',
    tags: ['React JS', 'Context API', 'Redux Toolkit', 'createSelector', 'Immer'],
    updatedAt: '2026-11-28',
    createdAt: 1764207400000,
  },
  {
    id: 'blog-react-08-concurrent-18',
    title: '08. Concurrent React 18: Automatic Batching, useTransition, useDeferredValue & Suspense',
    course: 'React JS',
    level: 'Advanced',
    status: 'Published',
    summary:
      'React 18 createRoot() automatic batching, interruptible priority rendering with useTransition / useDeferredValue vs debounce, aur Streaming SSR Suspense.',
    theoryDefinition:
      'React 18 introduces concurrent rendering enabled via createRoot(), turning Fiber work into an interruptible priority scheduler. Automatic Batching groups multiple state updates inside timeouts, promises, and native handlers into a single render. Transition APIs (useTransition and useDeferredValue) mark heavy UI updates as low-priority non-blocking transitions so urgent typing and clicks stay responsive, while Suspense enables declarative loading boundaries and streaming server HTML with selective hydration.',
    hinglishContent: `React 18 ne sirf naye hooks nahi diye, React ka poora internal rendering engine **Synchronous Blocking se Concurrent Interruptible** bana diya!

Diagram ke teeno blocks se samjhein yeh kaise app ki speed badhata hai:

1. **Automatic Batching (\`createRoot\`) & \`flushSync\`:**
React 17 me agar aapne \`setTimeout\` ya \`fetch().then()\` ke andar \`setCount(c + 1); setDone(true);\` likha hota toh **2 alag re-renders** hote the (kyunki batching sirf React synthetic click handlers me thi!). React 18 \`createRoot()\` ke baad async Promises, timers, aur native event listeners me bhi saare updates **automatically 1 single re-render** me batch ho jaate hain! (Agar kabhi rare case me scroll/measure ke liye turant sync DOM update chahiye toh \`flushSync()\` lagate hain).

2. **Urgent vs Non-Urgent Renders (\`useTransition\` vs \`useDeferredValue\`):**
Socho ek search bar 20,000 rows ko filter karta hai:
- **Urgent Update:** \`setQuery(val)\` — cursor aur input box turant update hona chahiye!
- **Transition Update:** \`startTransition(() => setFilter(val))\` — Fiber is heavy list filter ko background me start karta hai; agar beech me user ne agla letter type kar diya toh React **purana heavy render cancel** karke pehle typing process karta hai! \`[isPending, startTransition] = useTransition()\` se smooth inline opacity/spinner bhi dikha sakte ho!
- **\`useDeferredValue(query)\`:** Jab aapke paas \`setState\` ka control na ho (value props ya store se aa rahi ho), tab value ko defer karke heavy child chart ko lag-free rakhte ho. **Debounce vs Transition:** Debounce artificial delay (300ms wait) karta hai, jabki Transition **zero delay** ke saath turant start hota hai aur hardware ki speed ke hisaab se adapt karta hai!

3. **\`<Suspense>\` & Streaming SSR Selective Hydration:**
Slow data widget ko \`<Suspense fallback={<Skeleton />}>\` me wrap karne par SSR server pehle page ka crisp shell bhej deta hai aur slow database chunk baad me asynchronously stream karta hai — plus user jis sidebar par pehle click kare React pehle **usi section ko hydrate** karta hai (**Selective Hydration**) aur user interaction bilkul lost nahi hoti instead of waiting for bulky JavaScript bundles to finish downloading across the entire document!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"React 18 shifted rendering from an uninterruptible synchronous loop to a concurrent priority scheduler when opting into createRoot().

First, Automatic Batching now coalesces multiple setState calls inside promises, setTimeout callbacks, and native DOM listeners into a single re-render instead of batching exclusively inside React event handlers as in React 17 — reserving flushSync only for rare imperative DOM read cases.

Second, Concurrent React distinguishes urgent updates (like typing or clicking) from heavy non-urgent transitions. Wrapping slow state transitions like filtering 20,000 rows inside useTransition's startTransition keeps the input responsive: if another keystroke arrives mid-render, Fiber interrupts the stale transition work and serves the keystroke immediately while tracking status via isPending. When I receive a fast-changing prop directly without owning its setter, I use useDeferredValue instead. Unlike fixed debounce timers, transitions begin rendering right away without artificial delay and scale naturally with device CPU.

Finally, Suspense boundaries pair with Streaming SSR to flush above-the-fold HTML immediately while streaming slow database sections later, using Selective Hydration to prioritize hydrating whichever Suspense boundary the user interacts with first."`,
    codeExample: `import { useState, useTransition } from 'react';

const BIG_LIST = Array.from({ length: 10000 }, (_, i) => \`Topic #\${i + 1}\`);

export function ConcurrentFilterBox() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<string[]>(BIG_LIST.slice(0, 50));
  const [isPending, startTransition] = useTransition();

  const handleSearch = (next: string) => {
    setQuery(next); // 1. Urgent update: keeps input typing instant (60fps)

    // 2. Non-urgent transition: Fiber yields if user types next letter mid-filter
    startTransition(() => {
      const q = next.toLowerCase();
      setResults(BIG_LIST.filter((x) => x.toLowerCase().includes(q)).slice(0, 50));
    });
  };

  return (
    <div>
      <input value={query} onChange={(e) => handleSearch(e.target.value)} />
      {isPending && <span> Updating list...</span>}
      <p>Matches shown: {results.length}</p>
    </div>
  );
}
// Input: Rapidly type "Topic #99" on low-end mobile CPU
// Output: Input updates instantly without frame drops; isPending flashes briefly -> shows matching items.`,
    diagramImage: 'images/react-08-concurrent-18.svg',
    diagramCaption:
      'React 18 Automatic Batching, Interruptible Priority (Urgent vs useTransition/useDeferredValue) & Streaming Suspense.',
    tags: ['React 18', 'Concurrent', 'useTransition', 'Suspense', 'Batching'],
    updatedAt: '2026-11-28',
    createdAt: 1764207300000,
  },
  {
    id: 'blog-react-09-react19-rsc-actions',
    title: '09. React 19 Modern Stack: Server Components (RSC), Actions, useOptimistic & use()',
    course: 'React JS',
    level: 'Advanced',
    status: 'Published',
    summary:
      'React Server Components vs use client islands, Form Actions + useActionState + useFormStatus, instant UI with useOptimistic, use() API, aur React Compiler.',
    theoryDefinition:
      'React 19 standardizes full-stack React around React Server Components (RSC) — zero-bundle components executed solely on the server with direct database access — bounded by explicit "use client" interactive islands. It adds native async Form Actions with useActionState, useFormStatus, and useOptimistic for instant rollback-safe UI feedback, introduces the flexible use() hook for unwrapping promises or reading context conditionally, eliminates forwardRef boilerplate, and pairs with the build-time React Compiler.',
    hinglishContent: `React 19 aur Next.js App Router ne React likhne ka tarika modernize kar diya hai — ab API boilerplate (\`isLoading\`, \`error\`, \`e.preventDefault()\`) aur heavy client bundles dono half ho jaate hain!

Diagram ke teeno blocks ko step-by-step dekhein:

1. **React Server Components (RSC) vs \`'use client'\` Islands:**
- **Server Component:** Sirf server par run hota hai! Iska **0 KB JavaScript** browser me download hota hai! Yeh directly PostgreSQL/SQL Server query aur secret env keys read kar sakta hai — lekin isme \`useState\`, \`useEffect\`, ya \`onClick\` nahi chalega.
- **\`'use client'\` Boundary:** Jahan user click, input state, ya browser API chahiye wahan \`'use client'\` lagao. **Pro Rule:** Poore page par \`'use client'\` mat lagao — sirf chhote leaf buttons/forms ko client island rakho taaki heavy markdown/chart libraries server par hi rahein!

2. **Form Actions, \`useActionState\`, \`useFormStatus\` & \`useOptimistic\`:**
Ab har form me manual \`loading\` state likhne ki zaroorat nahi!
- **\`[state, submitAction, isPending] = useActionState(asyncFn, init)\`:** Form submit hote hi automatic \`isPending = true\` deta hai, error/success state return karta hai, aur sequential submissions safely handle karta hai!
- **\`useFormStatus()\`:** Deep nested \`<SubmitButton />\` bina kisi prop ke parent \`<form>\` ka \`pending\` status read kar sakta hai!
- **\`useOptimistic(likes, updater)\`:** Like ya Comment dabate hi UI me **turant optimistic count** dikhta hai — agar backend API fail hui toh React automatically purani real value par **rollback** kar deta hai!

3. **\`use()\`, No \`forwardRef\`, Document Metadata & React Compiler:**
- **\`use(promiseOrContext)\`:** Yeh akela React API hai jo \`if\` condition ya early-return ke baad bhi \`Context\` padh sakta hai aur \`Promise\` ko \`Suspense\` ke saath cleanly unwrap karta hai bina extra \`useEffect\` boilerplate ke!
- Ab React 19 me function components seedhe \`{ ref }\` standard prop accept karte hain (bye-bye \`forwardRef\` wrapper), components ke andar direct \`<title>\` / \`<meta>\` tags document head me hoist ho jaate hain with stylesheet precedence control, aur **React Compiler** build time par components aur values ki automatic fine-grained memoization karke manual \`useMemo\` aur \`useCallback\` clutter ko kaafi had tak khatam kar deta hai!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"React 19 centers around full-stack ergonomics and reduced client JavaScript. With React Server Components (RSC), components execute strictly on the server with direct database or internal service access and ship zero component JavaScript to the browser, keeping heavy libraries server-side while pushing 'use client' boundaries outward strictly to interactive leaf islands.

For data mutations, React 19 elevates native Form Actions: passing an async function to a form's action prop integrates seamlessly with useActionState to track pending indicators, sequential execution, and validation state without manual boilerplate. Child buttons can read parent submission status via useFormStatus, while useOptimistic provides instantaneous feedback during mutations and automatically reconciles or rolls back if the server request fails.

Additionally, the new use() API unwraps promises directly inside Suspense boundaries and allows conditional Context reads inside render logic; function components accept ref as a standard prop, deprecating forwardRef; document metadata like title and meta tags hoist cleanly; and the build-time React Compiler automatically memoizes components and dependencies, lowering manual useMemo and useCallback maintenance."`,
    codeExample: `import { useActionState, useOptimistic } from 'react';
import { useFormStatus } from 'react-dom';

function SaveButton() {
  const { pending } = useFormStatus(); // Reads nearest parent <form> status directly!
  return <button type="submit" disabled={pending}>{pending ? 'Saving...' : 'Add Note'}</button>;
}

export function React19NotesForm({ onSave }: { onSave: (text: string) => Promise<void> }) {
  const [notes, setNotes] = useOptimistic<string[], string>([], (curr, next) => [...curr, next]);

  const [error, submitAction] = useActionState(async (_prev: string | null, fd: FormData) => {
    const text = String(fd.get('note') ?? '').trim();
    if (!text) return 'Note required';
    setNotes(text); // Instant optimistic UI before awaiting server
    await onSave(text);
    return null;
  }, null);

  return (
    <form action={submitAction}>
      <input name="note" placeholder="Write note..." />
      <SaveButton />
      {error && <p>{error}</p>}
      <ul>{notes.map((n, i) => <li key={i}>{n}</li>)}</ul>
    </form>
  );
}
// Input: User submits "Revise RSC" -> Output: SaveButton shows "Saving...", "Revise RSC" renders instantly via useOptimistic.`,
    diagramImage: 'images/react-09-react19-rsc-actions.svg',
    diagramCaption:
      'React Server Components vs use client Islands, Form Actions (useActionState/useOptimistic), use() API & React Compiler.',
    tags: ['React 19', 'Server Components', 'useActionState', 'useOptimistic', 'use()'],
    updatedAt: '2026-11-28',
    createdAt: 1764207200000,
  },
  {
    id: 'blog-react-10-forms-routing-testing',
    title: '10. Production Engineering: Forms, Routing, Security & Testing (Vitest + RTL)',
    course: 'React JS',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Controlled vs Uncontrolled forms (React Hook Form + Zod), BrowserRouter vs HashRouter GitHub Pages trap, XSS/Auth Token security, aur React Testing Library + MSW.',
    theoryDefinition:
      'Production React engineering requires choosing appropriately between Controlled inputs (React state-driven instant formatting) and Uncontrolled inputs via React Hook Form + Zod to eliminate per-keystroke re-renders in large forms. Application navigation uses BrowserRouter with server fallback or HashRouter for static hosts like GitHub Pages paired with ProtectedRoute guards. Security hardens auth tokens in HttpOnly cookies and sanitizes HTML, while Vitest + React Testing Library + MSW test observable user behavior rather than internal state.',
    hinglishContent: `Real job me sirf UI banana kaafi nahi — aapko production-ready **Forms performance**, **Routing deployment traps**, **Frontend Security**, aur **Testing strategy** bhi aani chahiye!

Diagram ke 3 production columns ko step-by-step dekhein:

1. **Controlled vs Uncontrolled Forms (\`React Hook Form + Zod\`):**
- **Controlled Input (\`value + onChange\`):** Har keystroke par \`setState\` chalata hai — OTP masking ya live search ke liye badhiya, par 40-field enterprise form me slow ho jata hai!
- **Uncontrolled Input (\`ref\` / \`FormData\` / React Hook Form):** DOM khud value hold karta hai — typing par **zero parent re-renders** hote hain aur sirf submit/error par validation chalta hai! Typed **Zod schema** lagane se client aur backend dono me identical validation milti hai. (Yaad rakhna: \`<input type="file" />\` security ki wajah se hamesha **Uncontrolled** hi hota hai!).

2. **SPA Routing, Protected Routes & GitHub Pages Catch:**
- **\`BrowserRouter\`:** Clean URLs (\`/blogs/react-js\`) deta hai, lekin direct refresh par static host (jaise GitHub Pages) 404 de sakta hai jab tak server fallback (\`404.html -> index.html\`) na ho.
- **\`HashRouter\`:** \`/#/blogs/react-js\` hash use karta hai — bina server config ke GitHub Pages par 100% reload-safe chalta hai!
- **\`ProtectedRoute\`:** Auth context check karke unauthorized user ko \`<Navigate to="/login" replace />\` bhejta hai.

3. **Frontend Security & Testing (Vitest + React Testing Library + MSW):**
- **Security Rules:** Kabhi untrusted user URL ko \`<a href={url}>\` me bina protocol check kiye mat lagao (\`javascript:alert(1)\` XSS chalta hai — sirf \`http:\`/\`https:\` allow karo!), \`dangerouslySetInnerHTML\` par DOMPurify sanitization lagao, aur JWT/session tokens \`localStorage\` ki jagah **\`HttpOnly Secure SameSite\` Cookies** me rakho taaki XSS script token chura na sake!
- **RTL Testing Rule:** Unit tests me component ki internal state, private methods, ya CSS class names test mat karo jo refactor par toot jaayein — hamesha **Real User Perspective** test karo: \`getByRole('button', { name: /save/i })\` query use karo, async typing/clicks ke liye \`await userEvent.click()\` chalao, aur API calls mock karne ke liye global fetch monkey-patch karne ke bajaye network-level **MSW (Mock Service Worker)** handlers use karo!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"In production React apps, form architecture depends on scale: I use controlled inputs when instant masking or character-by-character cross-field rules are needed, while for multi-section enterprise forms I prefer uncontrolled inputs powered by React Hook Form and Zod schemas so keystrokes never trigger full form re-renders, remembering that file inputs are inherently uncontrolled.

For client routing, BrowserRouter delivers clean semantic paths when the host supports SPA fallback routing to index.html, whereas HashRouter guarantees refresh-safe navigation on static CDNs like GitHub Pages. Route-level authorization uses wrapper guards rendering Outlet for verified sessions or redirecting cleanly with Navigate replace.

On security, JSX escapes text automatically, so I enforce strict allow-listing for dynamic link protocols against javascript: URIs, sanitize any rich HTML through DOMPurify, and prefer HttpOnly Secure SameSite cookies over localStorage for sensitive auth tokens. Finally, I write behavior-driven tests using Vitest and React Testing Library querying accessible roles via userEvent and stubbing network boundaries realistically with Mock Service Worker rather than testing implementation details."`,
    codeExample: `import { useForm } from 'react-hook-form';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

// 1. Uncontrolled High-Speed Form + Safe URL Protocol Guard
function safeExternalUrl(raw: string): string {
  try {
    const u = new URL(raw);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : '#';
  } catch { return '#'; }
}

export function QuickEmailForm({ onSubmitEmail }: { onSubmitEmail: (email: string) => void }) {
  const { register, handleSubmit, formState: { errors } } = useForm<{ email: string }>();
  return (
    <form onSubmit={handleSubmit((d) => onSubmitEmail(d.email))}>
      <input aria-label="Email" {...register('email', { required: 'Email required' })} />
      <button type="submit">Save</button>
      {errors.email && <span role="alert">{errors.email.message}</span>}
    </form>
  );
}

// 2. React Testing Library Behavior Test (Vitest):
// Input: safeExternalUrl("javascript:alert(1)") -> Output: "#"
// Input: render(<QuickEmailForm ... />); await userEvent.click(screen.getByRole('button', { name: /save/i }));
// Output: screen.getByRole('alert') displays "Email required" without touching component internals!`,
    diagramImage: 'images/react-10-forms-routing-testing.svg',
    diagramCaption:
      'Controlled vs Uncontrolled RHF Forms, BrowserRouter vs HashRouter, XSS/Cookie Security & Behavior-Driven RTL + MSW Testing.',
    tags: ['React JS', 'React Hook Form', 'Routing', 'Security', 'Testing'],
    updatedAt: '2026-11-28',
    createdAt: 1764207100000,
  },
];
