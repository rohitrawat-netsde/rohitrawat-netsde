import type { BlogPost } from './blogsPortal';

export const JS_BASICS_BLOGS: BlogPost[] = [
  {
    id: 'blog-js-01-execution',
    title: '01. Execution Context, Call Stack & Hoisting (var, let, const & TDZ)',
    course: 'JavaScript',
    level: 'Beginner',
    status: 'Published',
    summary:
      'JavaScript engine code chalane se pehle Global Execution Context, Memory Creation Phase (Hoisting), Temporal Dead Zone (TDZ), aur Call Stack kaise manage karta hai.',
    theoryDefinition:
      'Every JavaScript program executes inside Execution Contexts pushed onto a single-threaded LIFO Call Stack. Each Execution Context runs in two phases: the Memory Creation Phase (allocating declarations in Lexical and Variable Environments, known as Hoisting) and the Execution Phase (evaluating expressions line by line). While var declarations hoist as undefined and function declarations hoist with their full body, let and const declarations remain uninitialized inside the Temporal Dead Zone (TDZ) until their declaration line executes, throwing a ReferenceError if accessed early.',
    hinglishContent: `Jab aap browser ya Node.js me JavaScript file run karte ho, toh engine seedha line-1 execute karna shuru nahi karta — sabse pehle wo ek **Global Execution Context (GEC)** banata hai. Bahut interviews me output-based questions isi hidden 2-phase cycle se pooche jaate hain!

Upar diye gaye diagram ko left se right step-by-step follow karein:

1. Phase 1 — Memory Creation Phase (Hoisting Kya Hai?):
Code run hone se pehle JS engine poori file scan karta hai aur har variable/function ko memory allocate karta hai:
- **var declaration:** Memory me jagah milti hai aur default value **undefined** set ho jaati hai. Isliye console.log(x) before var x = 10 crash nahi hota, balki undefined print karta hai — jo real production code me silent bugs banata hai.
- **let & const (Temporal Dead Zone — TDZ):** Log galat samajhte hain ki let aur const hoist nahi hote! Asal me wo BHI hoist hote hain, lekin engine unhe <uninitialized> state me rakhta hai. Block ke start se lekar variable ki actual declaration line tak ka time/zone **Temporal Dead Zone (TDZ)** kehlata hai. Is zone ke andar unhe read karoge toh turant **ReferenceError: Cannot access before initialization** milta hai.
- **Function Declaration vs Function Expression:** Classic function add(a, b) { ... } poori ki poori memory me store ho jaati hai, isliye aap use declare karne se pehle bhi call kar sakte ho. Lekin const multiply = () => ... ek const variable ki tarah TDZ me rehti hai (aur var multiply hoti toh undefined hoti, jise call karne par TypeError: multiply is not a function milta!).

2. Phase 2 — Code Execution & Call Stack (LIFO):
Memory phase ke baad code line-by-line chalta hai. Har function call par ek naya **Function Execution Context (FEC)** banta hai aur Call Stack ke top par push hota hai. Jab function return karta hai, uska frame stack se pop (delete) ho jata hai. Kyunki JavaScript single-threaded hai, ek waqt me sirf ek hi top frame execute ho sakta hai — aur agar recursion me base case bhool gaye toh stack bhar kar **Maximum call stack size exceeded (Stack Overflow)** error aata hai.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"JavaScript runs code inside Execution Contexts managed by a single-threaded Last-In-First-Out Call Stack. When a script starts, the engine creates the Global Execution Context, and every function invocation pushes a new Function Execution Context onto the stack until it returns and pops off.

Each Execution Context goes through two phases. First is the Memory Creation Phase — commonly called Hoisting — where the engine allocates memory for all declarations before executing line one. Traditional function declarations store their entire function body and can be invoked safely before their definition line. Variables declared with var are initialized immediately to undefined, whereas let and const are hoisted into an uninitialized state inside the Temporal Dead Zone (TDZ). The TDZ spans from the start of the enclosing block until the line where the variable is declared; accessing it inside the TDZ throws a ReferenceError, catching ordering bugs early. Function expressions assigned to var fail with a TypeError if called early, while const/let arrow expressions throw a ReferenceError.

In the second Execution Phase, the engine runs code line by line, assigns runtime values, and executes nested function frames cleanly on the Call Stack. Always defaulting to const and let instead of var eliminates accidental global leakage and silent undefined hoisting bugs."`,
    codeExample: `// Input & Execution Order Demonstration
console.log('1. var before init:', score);     // Output: 1. var before init: undefined
console.log('2. fn declaration:', add(4, 6));  // Output: 2. fn declaration: 10

try {
  console.log(discount);                       // Inside TDZ -> throws ReferenceError!
} catch (err) {
  console.log('3. TDZ error:', err.name);      // Output: 3. TDZ error: ReferenceError
}

var score = 95;
const discount = 15;
function add(a, b) {
  return a + b;
}

// Call Stack Flow: outer() -> inner()
function inner(val) {
  return val * 2;                              // Pushed 2nd, popped 1st
}
function outer(input) {
  return inner(input) + 5;                     // Pushed 1st, waits for inner()
}

// Input: outer(10)
console.log('4. Call Stack result:', outer(10)); // Output: 4. Call Stack result: 25`,
    diagramImage: 'images/js-01-execution-hoisting.svg',
    diagramCaption:
      'Two-phase Execution Context: Memory Creation (var undefined vs let/const TDZ vs hoisted function) and LIFO Call Stack frames.',
    tags: ['JavaScript', 'Execution Context', 'Hoisting', 'TDZ', 'Call Stack'],
    updatedAt: '2026-11-28',
    createdAt: 1764204200000,
  },
  {
    id: 'blog-js-02-types-coercion',
    title: '02. Data Types (Primitives vs Reference), Type Coercion & == vs ===',
    course: 'JavaScript',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Stack par copy hone wale 7 Primitives vs Heap par reference share karne wale Objects/Arrays, typeof null quirk, aur == vs === type coercion ke exact outputs.',
    theoryDefinition:
      'JavaScript divides values into 7 immutable primitives (string, number, bigint, boolean, undefined, null, symbol) that are passed and copied by value, and Reference Types (objects, arrays, functions, dates, maps) whose variables hold pointers to shared mutable heap memory. Loose equality (==) triggers ECMAScript Abstract Equality coercion rules (converting strings, booleans, and objects into numbers/primitives), whereas strict equality (===) compares both type and value without implicit conversion.',
    hinglishContent: `Frontend apps aur Redux state management me adhe se zyada unexpected bugs do cheezon se aate hain: pehla **Reference Mutation** (ek variable badla aur dusra bhi badal gaya), aur dusra **Implicit Type Coercion ('==' vs '===')**.

Diagram ke top aur bottom boxes ko carefully samjhein:

1. 7 Primitives (Stack Value Copy):
String, Number, BigInt, Boolean, undefined, null, aur Symbol primitives hain. Jab aap let b = a likhte ho aur a ek number (10) ya string hai, toh memory me 10 ki ek nayi independent copy banti hai. Agar aap b = 20 karo toh a par koi asar nahi padega. Ek famous interview quirk yaad rakhein: typeof null === 'object' return karta hai (yeh 1995 ke pehle JS engine ka legacy bug hai jo backward compatibility ke liye kabhi change nahi hua), isliye null check karne ke liye hamesha value === null likhein!

2. Reference Types (Heap Pointer Sharing):
Objects, Arrays, aur Functions Heap memory me store hote hain aur variable ke paas sirf unka **memory address (pointer)** hota hai. Agar user1 = { role: 'Guest' } hai aur aapne user2 = user1 likh diya, toh naya object nahi bana — dono same Heap address par point kar rahe hain! user2.role = 'Admin' karte hi user1.role bhi 'Admin' ho jayega! React/Redux me isiliye spread '{ ...user1 }' ya 'structuredClone(user1)' use karte hain taaki naya reference bane aur UI re-render trigger ho. Array check karne ke liye typeof arr nahi (kyunki wo 'object' deta hai), hamesha 'Array.isArray(arr)' use karein.

3. Type Coercion & Equality ('==' vs '===' vs 'Object.is'):
- **'==' (Loose Equality):** Pehle types convert (coerce) karta hai: '5' == 5 true hota hai (string '5' -> number 5), false == 0 true hota hai, aur null == undefined bhi true hota hai!
- **'===' (Strict Equality):** Bina kisi conversion ke type + value dono check karta hai — '5' === 5 false hai. Ek subtle edge case: 'NaN === NaN' false hota hai! NaN check karne ke liye 'Number.isNaN(x)' ya 'Object.is(x, NaN)' use karein.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"JavaScript separates data into 7 immutable primitive types — string, number, bigint, boolean, undefined, null, and symbol — and reference types such as objects, arrays, and functions. Primitives are copied by value, meaning reassigning one variable never affects another. Reference variables hold memory references to a shared heap object, so copying by assignment makes both variables alias the same underlying object. To avoid unintended mutations, especially in React state updates, I create shallow copies using spread syntax or full deep clones with structuredClone, and I check arrays with Array.isArray rather than typeof, since typeof returns 'object' for both arrays and null.

For comparisons, loose equality (==) performs implicit type coercion — for example converting strings or booleans to numbers, which makes '5' == 5 and '' == 0 evaluate to true. Strict equality (===) checks both type and value with zero implicit conversion, making it far more predictable in production code. The only notable exception is NaN, which is not strictly equal to itself; for exact identity checks covering NaN and +0 vs -0, JavaScript provides Object.is and Number.isNaN."`,
    codeExample: `// 1. Primitive Copy vs Reference Mutation
let a = 10;
let b = a;
b = 99;
console.log('Primitive:', { a, b });            // Output: Primitive: { a: 10, b: 99 }

const u1 = { name: 'Rohit', role: 'Dev' };
const u2 = u1;                                  // Same Heap reference!
u2.role = 'Lead';
console.log('Mutated ref:', u1.role);           // Output: Mutated ref: Lead

// 2. typeof Quirks & Safe Type Guards
// Inputs: null, [1, 2], NaN
console.log('typeof null:', typeof null);       // Output: typeof null: object
console.log('isArray:', Array.isArray([1, 2])); // Output: isArray: true
console.log('Number.isNaN:', Number.isNaN(NaN));// Output: Number.isNaN: true

// 3. Coercion & Equality
// Inputs: '5' vs 5, null vs undefined
console.log('Loose ==:', '5' == 5);             // Output: Loose ==: true
console.log('Strict ===:', '5' === 5);          // Output: Strict ===: false
console.log('null == undefined:', null == undefined);   // Output: true
console.log('null === undefined:', null === undefined); // Output: false
console.log('NaN === NaN:', NaN === NaN, '| Object.is:', Object.is(NaN, NaN));
// Output: NaN === NaN: false | Object.is: true`,
    diagramImage: 'images/js-02-types-coercion.svg',
    diagramCaption:
      'Primitives copied by value vs Heap pointer aliasing on Objects/Arrays, plus Loose (==) vs Strict (===) equality rules.',
    tags: ['JavaScript', 'Primitives', 'Reference Types', 'Type Coercion', 'Strict Equality'],
    updatedAt: '2026-11-28',
    createdAt: 1764204100000,
  },
  {
    id: 'blog-js-1',
    title: '03. Functions, Scope Chain & Lexically Scoped Closures',
    course: 'JavaScript',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Lexical scope lookup chain, function return hone ke baad bhi inner function outer variables ko Heap backpack me kaise zinda rakhta hai, aur real closure traps.',
    theoryDefinition:
      'Lexical scope determines variable visibility statically from where functions are nested in source code rather than where they are called. When an outer function returns an inner function, the inner function retains a Closure — a persistent reference to its enclosing Lexical Environment on the heap even after the outer execution context pops from the Call Stack. Closures power data privacy, factories, currying, debouncing, and stateful hooks, while requiring awareness of var loop sharing and stale closure bugs.',
    hinglishContent: `Closure JavaScript ka sabse powerful aur interview me sabse zyada poocha jaane wala concept hai — lekin 90% log sirf "function inside function" bol kar atak jaate hain. Asal me Closure ka secret **Lexical Scope** aur **Heap Memory Retention** me chhupa hai!

Diagram ke nested scope boxes ko dhyaan se dekho:

1. Lexical Scope Chain Kya Hai?
"Lexical" ka matlab hai code file me function kahan **likha** gaya hai. Jab inner function koi variable dhoondhta hai, toh JS engine pehle uske Local Scope me dekhta hai -> nahi mila toh parent Lexical Scope me -> wahan bhi nahi mila toh Global Scope tak upar jaata hai. Agar kahin na mile toh ReferenceError deta hai.

2. Closure Kaise Banta Hai? (Heap Backpack Concept):
Socho aapne 'createBankAccount(1000)' call kiya jisme 'let balance = 1000;' hai, aur wo ek inner 'deposit(amt)' function return karta hai. Normally jab 'createBankAccount' finish hota hai toh uska stack frame destroy ho jana chahiye tha! Par kyunki returned inner function 'balance' variable use kar raha hai, JS engine 'balance' ko Garbage Collect nahi karta — balki use ek Heap Closure backpack me pack karke inner function ke saath attach kar deta hai! Bahar se koi directly 'account.balance = 99999' change nahi kar sakta (True Encapsulation!).

3. Classic Loop Bug ('var' vs 'let') & React Stale Closure:
Agar aap 'for (var i = 0; i < 3; i++) { setTimeout(() => console.log(i), 50); }' chalayenge, toh output **3, 3, 3** aayega! Kyunki 'var' function-scoped hai aur teeno callbacks ek hi shared 'i' variable ko refer kar rahe hain jo loop khatam hote hi 3 ban chuka hai. Bas 'var' ko 'let' se replace karte hi har iteration par naya block-scoped binding banta hai aur output **0, 1, 2** aata hai! Isi tarah React 'useEffect' me agar dependency array adhuri ho toh handler purane render ka state capture karke "Stale Closure" bug banata hai — jiska fix functional updater 'setCount(c => c + 1)' hota hai.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"A closure is created whenever a function remembers and continues to access variables from its outer lexical scope even after the outer function has finished executing and returned from the Call Stack.

Because JavaScript uses lexical scoping, variable resolution walks outward from local scope to parent lexical environments up to global scope based on source-code nesting, not call-site location. Normally, local variables are garbage collected when a function returns, but if an inner function references an outer variable and outlives that frame — via return, event listener, or timer — the engine keeps that lexical environment alive on the heap as part of the inner function's closure.

In real projects, closures enable private encapsulation such as counter or wallet modules, higher-order factories, memoization caches, and debounce/throttle utilities. Two common pitfalls to watch for are loop closures with var — where all async callbacks share a single mutated variable instead of per-iteration block bindings created by let — and stale closures inside React hooks when callbacks capture outdated state rather than using functional updates or current dependencies."`,
    codeExample: `// 1. Private Encapsulation using Closure
function createAccount(initialBalance) {
  let balance = initialBalance; // Captured privately in closure heap
  return {
    deposit(amount) {
      balance += amount;
      return balance;
    },
    getBalance: () => balance,
  };
}

// Input: initialBalance = 500, deposit(250)
const acc = createAccount(500);
console.log('Balance after deposit:', acc.deposit(250)); // Output: Balance after deposit: 750
console.log('Direct balance prop:', acc.balance);        // Output: Direct balance prop: undefined

// 2. Classic Loop Bug: var vs let
const resultsVar = [];
const resultsLet = [];
for (var i = 0; i < 3; i++) resultsVar.push(() => i);
for (let j = 0; j < 3; j++) resultsLet.push(() => j);

// Output comparison
console.log('var closures:', resultsVar.map((fn) => fn())); // Output: var closures: [ 3, 3, 3 ]
console.log('let closures:', resultsLet.map((fn) => fn())); // Output: let closures: [ 0, 1, 2 ]`,
    diagramImage: 'images/js-03-scope-closures.svg',
    diagramCaption:
      'Nested lexical scope lookup plus retained heap closure environment, var vs let loop behavior, and real-world use cases.',
    tags: ['JavaScript', 'Closures', 'Lexical Scope', 'Encapsulation', 'var vs let'],
    updatedAt: '2026-11-28',
    createdAt: 1764204000000,
  },
  {
    id: 'blog-js-04-objects-copy',
    title: '04. Objects, Destructuring, Optional Chaining, Shallow vs Deep Copy',
    course: 'JavaScript',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Destructuring & Rest syntax, Optional Chaining (?.) & Nullish Coalescing (??), aur Shallow Copy ({...obj}) vs True Deep Copy (structuredClone) ka real bug-free pattern.',
    theoryDefinition:
      'Modern JavaScript provides concise object manipulation patterns including Destructuring, Rest/Spread syntax, Optional Chaining (?.), Nullish Coalescing (??), and inspection helpers (Object.keys, Object.values, Object.entries). Crucially, object spread ({...obj}) and Object.assign perform only a Shallow Copy — nested objects remain shared heap references. Deep independent cloning requires native structuredClone(obj), which safely preserves Dates, Maps, Sets, and circular references without JSON serialization data loss.',
    hinglishContent: `Real-world React aur Node API payloads hamesha nested objects hote hain (jaise user.address.city ya order.items[0]). Agar aap bina soche-samjhe '{ ...order }' use kar rahe ho aur soch rahe ho ki poora object deeply clone ho gaya, toh production me nested data silently corrupt hone ka bada risk rehta hai!

Diagram ko dekhein — har object concept ek saath clear ho jayega:

1. Destructuring, Optional Chaining ('?.') & Nullish Coalescing ('??'):
API se response aane par kabhi 'user.profile' null ya missing ho sakta hai. Purane code me 'user && user.profile && user.profile.city' likhna padta tha. Ab 'user?.profile?.city ?? 'Delhi'' likhne par agar koi intermediate property null/undefined ho toh crash ki jagah safely undefined milta hai. Aur '??' (Nullish Coalescing) '||' se better hai kyunki '0 || 10' galti se '10' de deta hai jabki '0 ?? 10' cleanly '0' rakhta hai ('??' sirf null aur undefined par fallback karta hai!).

2. Shallow Copy Trap ('{ ...orig }' / 'Object.assign'):
Spread '{ ...orig }' sirf **first level** ke properties naye object me copy karta hai! Agar andar 'meta: { role: 'User' }' ek nested object hai, toh copy me 'meta' ka **wahi purana Heap address** copy hota hai. Isliye 'copy.meta.role = 'Admin'' karne se 'orig.meta.role' bhi change ho jata hai!

3. Deep Copy: 'JSON.stringify' vs 'structuredClone':
- Purana jugaad 'JSON.parse(JSON.stringify(obj))' Date ko string bana deta hai, 'undefined', functions, Map, Set gayab kar deta hai, aur circular reference par crash ho jata hai!
- Modern standard browser + Node 17+ function **'structuredClone(obj)'** asli deep copy karta hai — nested objects, Arrays, Dates, Maps, Sets, aur circular references sab cleanly clone hote hain! Bas functions ya DOM nodes clone nahi hote kyunki wo serialize nahi ho sakte. Property lookup aur key-value transformation ke liye 'Object.keys()', 'Object.values()', aur 'Object.entries()' plus 'Object.fromEntries()' pairs bahut useful hote hain. Aur agar kisi config object ko accidental edit se bachana ho toh 'Object.freeze(cfg)' use karein (dhyaan rahe freeze bhi shallow hota hai, nested freeze ke liye recursive freeze lagta hai).`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"When working with structured API data and React state, understanding object copying depth and safe property access prevents subtle mutation and null-reference bugs.

For safe reading, I combine Optional Chaining (?.) with Nullish Coalescing (??). Unlike the logical OR operator (||), which treats valid falsy values like 0, false, or an empty string as missing, ?? falls back only when a value is strictly null or undefined. For clean transformations, Object.entries combined with Object.fromEntries lets us filter or map keys functionally alongside destructuring with rest properties.

The biggest mistake developers make with copying is assuming object spread ({...obj}) or Object.assign creates a deep copy. Both perform only a shallow copy: top-level keys are duplicated, but nested objects still share the exact same heap reference, so mutating a nested field mutates the original. Historically people used JSON.parse(JSON.stringify(obj)) as a workaround, but that drops undefined values, functions, Map/Set collections, converts Dates to strings, and crashes on circular graphs. Today, native structuredClone(obj) is the standard deep-cloning solution across browsers and Node.js because it handles nested structures, Dates, Maps, and circular references safely — while shallow spread remains ideal for targeted Redux/React immutable updates."`,
    codeExample: `// 1. Safe Destructuring, Optional Chaining & ?? vs ||
const config = { retries: 0, endpoint: null };
const retriesWithOr = config.retries || 3;    // Trap: 0 is falsy -> returns 3!
const retriesSafe = config.retries ?? 3;      // Output: 0 (kept safely!)
console.log('OR vs Nullish:', retriesWithOr, retriesSafe); // Output: OR vs Nullish: 3 0

// 2. Shallow Copy Bug vs structuredClone Deep Copy
// Input nested object:
const original = { id: 1, meta: { role: 'Viewer' }, created: new Date('2026-01-01') };

const shallow = { ...original };
shallow.meta.role = 'Editor';
console.log('Original mutated by shallow:', original.meta.role);
// Output: Original mutated by shallow: Editor

const deep = structuredClone(original);
deep.meta.role = 'SuperAdmin';
console.log('Original safe after deep:', original.meta.role, '| Date preserved:', deep.created instanceof Date);
// Output: Original safe after deep: Editor | Date preserved: true`,
    diagramImage: 'images/js-04-objects-copy.svg',
    diagramCaption:
      'Shallow spread reference sharing trap vs native structuredClone deep copy, destructuring, ?. and ?? operators.',
    tags: ['JavaScript', 'Objects', 'Deep Copy', 'structuredClone', 'Optional Chaining'],
    updatedAt: '2026-11-28',
    createdAt: 1764203900000,
  },
  {
    id: 'blog-js-3-prototype-this',
    title: "05. Prototypes, Inheritance Chain & 'this' Binding (call, apply, bind)",
    course: 'JavaScript',
    level: 'Intermediate',
    status: 'Published',
    summary:
      "JavaScript classes ke peeche asli Prototypal Inheritance kaise chalta hai aur har function call par 'this' ki value 4 rules + Arrow lexical binding se kaise decide hoti hai.",
    theoryDefinition:
      'Unlike class-based languages, JavaScript uses prototypal inheritance where every object holds an internal [[Prototype]] link walking up through Constructor.prototype and Object.prototype until null. Meanwhile, the `this` keyword inside regular functions is determined dynamically at the call site according to four precedence rules: new constructor binding, explicit binding (call/apply/bind), implicit left-of-dot binding, and default strict undefined — whereas arrow functions inherit `this` lexically from their enclosing scope.',
    hinglishContent: `JavaScript me do concepts aise hain jo interviews me 90% candidates ko confuse karte hain: pehla **Prototype Chain**, aur dusra **'this' keyword**. Chahe aap ES6 class syntax likho, andar se JavaScript ab bhi 100% Prototypes par hi chalta hai!

Diagram ke dono halves ko step-by-step samjhein:

1. Left Side — Prototype Chain Lookup:
Socho aapne userObj = new User('Aman') banaya aur userObj.toString() call kiya, jabki User class me toString likha hi nahi tha! JavaScript engine sabse pehle userObj ke apne properties check karega -> wahan nahi mila -> phir internal [[Prototype]] link follow karke User.prototype me jayega (yahan greet() jaise methods milenge) -> wahan bhi nahi mila -> phir upar Object.prototype me jayega jahan toString() aur hasOwnProperty() milte hain -> aur agar property kahin bhi na ho toh Object.prototype ka [[Prototype]] null hota hai, aur engine undefined return karta hai. Benefit: greet() method har 1,000 user objects me copy nahi hota, sirf ek baar User.prototype par share hota hai (memory bachti hai!).

2. Right Side — 'this' Decide Karne Ke 4 Rules (Priority Order):
Regular function ke andar 'this' is baat par depend karta hai ki function ko call kaise kiya gaya (na ki kahan likha gaya):
- **Rule 1 ('new' Binding):** Agar new Person() chalaya, toh 'this' ek brand-new empty object ban jata hai.
- **Rule 2 (Explicit Binding — call, apply, bind):** Aap khud force kar sakte ho ki 'this' kya hoga! fn.call(user, a, b) turant chalata hai comma args ke saath; fn.apply(user, [a, b]) turant chalata hai array args ke saath; aur const boundFn = fn.bind(user) turant run nahi karta, ek naya permanently bound function return karta hai.
- **Rule 3 (Implicit Binding):** Dot ke left side me jo object hai wahi 'this' hai! Jaise user.greet() me this === user. Par agar const g = user.greet; g(); likhoge toh dot chhoot gaya aur 'this' lost ho jayega!
- **Rule 4 (Arrow Functions):** Arrow function ka apna koi 'this' nahi hota — wo apne outer lexical scope ka 'this' capture kar leta hai aur call/apply/bind se bhi nahi badalta.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"JavaScript implements inheritance through a Prototype Chain rather than traditional class copying. Even ES6 'class' syntax is syntactic sugar over constructor functions and prototypes. Every object holds an internal [[Prototype]] reference accessible via Object.getPrototypeOf. When accessing a property or method on an instance, the JavaScript engine checks own properties first, then walks up the prototype chain through Constructor.prototype and Object.prototype until it reaches null, returning undefined if absent. Storing shared methods on the prototype rather than inside each instance constructor dramatically reduces memory overhead.

For regular functions, 'this' is resolved dynamically at the call site according to four precedence rules:
First, constructor binding via 'new' creates a fresh object and binds 'this' to it. Second, explicit binding via call, apply, or bind forces a chosen context — call executes immediately with individual arguments, apply executes immediately with an argument array, and bind returns a permanently bound function copy. Third, implicit binding assigns 'this' to the object immediately left of the dot, meaning detaching a method into a standalone reference loses context. Fourth, default binding resolves 'this' to undefined in strict mode.

Arrow functions behave differently: they have no own 'this' and instead capture 'this' lexically from their enclosing scope, making them ideal for callbacks and timers while unsuitable as prototype methods."`,
    codeExample: `class User {
  constructor(name) {
    this.name = name;
  }
  greet(greeting, badge) {
    return \`\${greeting}, \${this.name} [\${badge}]\`;
  }
}

// Input 1: Prototype chain verification
const aman = new User('Aman');
console.log('Proto match:', Object.getPrototypeOf(aman) === User.prototype);
// Output: Proto match: true

// Input 2: Explicit Binding -> call, apply, bind on guest object
const guest = { name: 'Riya' };
console.log(aman.greet.call(guest, 'Hello', 'Pro'));       // Output: Hello, Riya [Pro]
console.log(aman.greet.apply(guest, ['Namaste', 'Dev']));  // Output: Namaste, Riya [Dev]

const boundGreet = aman.greet.bind(guest, 'Welcome');
console.log(boundGreet('Admin'));                          // Output: Welcome, Riya [Admin]

// Input 3: Detached implicit vs Arrow lexical binding
const team = {
  lead: 'Rohit',
  announce() {
    const arrow = () => \`Lead is \${this.lead}\`;
    return arrow();
  },
};
console.log(team.announce());                              // Output: Lead is Rohit`,
    diagramImage: 'images/js-prototype-this-binding.svg',
    diagramCaption:
      "JavaScript Prototype Chain lookup path to null alongside the 4 call-site rules and lexical arrow binding for 'this'.",
    tags: ['JavaScript', 'Prototypes', 'this Keyword', 'call apply bind', 'Arrow Functions'],
    updatedAt: '2026-11-28',
    createdAt: 1764203800000,
  },
  {
    id: 'blog-js-2',
    title: '06. Array Complete Guide: map, filter, reduce, flatMap & Immutability',
    course: 'JavaScript',
    level: 'Beginner',
    status: 'Published',
    summary:
      'Higher-order array transformations (map, filter, reduce, find, some, every, flatMap) aur mutating sort/splice traps se bachne ke ES2023 immutable methods.',
    theoryDefinition:
      'JavaScript arrays provide declarative higher-order methods (map, filter, reduce, find, some, every, flatMap) that transform, filter, search, and aggregate collections without mutating the source array. Conversely, methods like push, pop, splice, reverse, and sort mutate arrays in place — with default sort() converting numbers into UTF-16 strings unless a numeric comparator (a, b) => a - b is supplied. ES2023 introduced non-mutating counterparts such as toSorted, toReversed, and toSpliced for safe immutable updates.',
    hinglishContent: `React, Redux, aur Node.js backend code me 80% kaam arrays par chalta hai! Lekin interviews me aksar 3 classic traps par candidates galti karte hain: React state me array mutate karna, 'sort()' par number bug, aur 'reduce()' bina initialValue ke chalana.

Diagram me immutable pipeline vs mutating methods clearly dikhaye gaye hain:

1. Big-3 Pure Transformations (Hamesha Naya Result):
- **'filter(fn)':** Condition true dene wale elements ka naya chhota array banata hai (original untouched rehta hai).
- **'map(fn)':** Har element ko transform karke **exact same length** ka naya array return karta hai (React JSX list render karne me har din lagta hai). Notice: agar aapko naya array chahiye toh 'map' lagao; sirf side-effect (logging) ke liye 'forEach' lagao ('forEach' kuch return nahi karta!).
- **'reduce((acc, cur) => ..., initialValue)':** Poore array ko jodkar ek single number, total, ya grouped dictionary object bana deta hai. Tip: Hamesha 'initialValue' ('0' ya '{}') pass karo, warna empty array par crash ho jayega!

2. Short-Circuiting Methods ('find', 'some', 'every', 'flatMap'):
'filter' poora 10,000 items scan karta hai, lekin agar sirf pehla match chahiye toh **'find()'** use karo jo match milte hi loop rok deta hai! **'some()'** check karta hai ki kam se kam 1 pass hai kya, **'every()'** check karta hai ki sab pass hain kya, aur **'flatMap()'** map + 1 level flatten ek single pass me karta hai.

3. Sabse Bada Trap — In-Place Mutating Methods ('sort', 'splice', 'reverse'):
'[10, 2, 100].sort()' chalane par output '[10, 100, 2]' aata hai! Kyunki JS default sort har item ko **string** maan kar alphabetically sort karta hai ("100" < "2") AND original array ko bhi badal deta hai! Numbers ke liye hamesha '[...arr].sort((a, b) => a - b)' ya modern **'arr.toSorted((a, b) => a - b)'** use karein. Isi tarah elements remove/insert ke liye 'slice(start, end)' immutable hai jabki 'splice()' original mutate karta hai — isliye UI state updates me hamesha 'slice', 'filter', ya 'toSpliced' choose karein. Notice ki '[NaN].includes(NaN)' cleanly true deta hai jabki 'indexOf(NaN)' -1 deta hai!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"In modern JavaScript and React/Redux applications, immutable array transformations are essential because state updates rely on reference equality to trigger re-renders reliably.

For deriving new arrays without mutating state, I rely on higher-order methods: filter selects subsets based on a predicate, map performs a 1-to-1 transformation of every element, and reduce folds an array into an aggregated sum, lookup object, or grouped structure — always supplying an explicit initialValue so empty arrays behave safely. When searching for a single match or evaluating boolean conditions on large arrays, I prefer find, findIndex, some, and every because they short-circuit as soon as the condition resolves rather than scanning all items like filter does. flatMap is also useful for mapping and flattening nested collections in one pass.

By contrast, push, splice, reverse, and sort mutate the original array in place. Notably, Array.prototype.sort converts elements to strings by default, sorting [10, 2, 100] incorrectly as [10, 100, 2]. Whenever sorting or reversing state arrays, I supply a numeric comparator and either clone first via spread or use ES2023 non-mutating alternatives like toSorted, toReversed, and toSpliced."`,
    codeExample: `// Input Array:
const tasks = [
  { id: 1, title: 'SQL Index', pts: 5, done: true, tags: ['sql', 'perf'] },
  { id: 2, title: 'Auth Fix', pts: 3, done: false, tags: ['dotnet'] },
  { id: 3, title: 'Hooks UI', pts: 8, done: true, tags: ['react', 'perf'] },
];

// 1. Filter + Map + Reduce Pipeline
const donePoints = tasks
  .filter((t) => t.done)
  .map((t) => t.pts)
  .reduce((sum, pts) => sum + pts, 0);
console.log('Done Points:', donePoints);               // Output: Done Points: 13

// 2. Group by done status using reduce + unique tags using flatMap
const uniqueTags = [...new Set(tasks.flatMap((t) => t.tags))];
console.log('Unique Tags:', uniqueTags);               // Output: Unique Tags: [ 'sql', 'perf', 'dotnet', 'react' ]

// 3. Sort Numeric Bug vs Non-Mutating Comparator
const nums = [10, 2, 100, 25];
const badSort = [...nums].sort();
const goodSort = nums.toSorted((a, b) => a - b);
console.log('Default String Sort:', badSort);          // Output: Default String Sort: [ 10, 100, 2, 25 ]
console.log('Numeric toSorted:', goodSort);            // Output: Numeric toSorted: [ 2, 10, 25, 100 ]
console.log('Original Untouched:', nums);              // Output: Original Untouched: [ 10, 2, 100, 25 ]`,
    diagramImage: 'images/js-06-array-hofs.svg',
    diagramCaption:
      'Immutable filter/map/reduce pipeline vs in-place mutating sort/splice methods and short-circuiting search helpers.',
    tags: ['JavaScript', 'Arrays', 'map filter reduce', 'toSorted', 'Immutability'],
    updatedAt: '2026-11-28',
    createdAt: 1764203700000,
  },
];
