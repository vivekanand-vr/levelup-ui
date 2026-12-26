export const lesson: string = `
<p>In World 8 the ShopVerse cart lived in a context with <code>useReducer</code>, and World 14, later on the map, moves it to a Redux Toolkit store.
<b>Zustand</b> (German for "state") is the smallest of the three ways: a store is a function call, and a component reads it through a hook. There is no Provider, no action type and no reducer. This world builds the cart with a fraction of the code.</p>

<div class="info"><b>New library.</b> This world imports <code>zustand</code> (version 5), which is downloaded the first time you open it. Its modules are <code>zustand</code>, <code>zustand/middleware</code>, <code>zustand/shallow</code> and <code>zustand/vanilla</code>.</div>

<h2>1. create: a store and a hook</h2>
<p><code>create</code> takes a function that receives <code>set</code> and returns the initial state. The state and the actions that change it live in one object. What comes back is a <b>hook</b>:</p>
<div data-example="counter"></div>
<ul>
<li><code>set(partial)</code> shallow-merges <code>partial</code> into the state. <code>set((state) =&gt; ({ … }))</code> computes the change from the current state.</li>
<li>Zustand decides that something changed with <code>Object.is</code>. <b>Never mutate</b> the state: return new objects and arrays, as with <code>useState</code>.</li>
<li>The store is a module-level singleton, created once when the file is first imported. Any component can use the hook without a Provider.</li>
</ul>
<div class="warn">A module-level store is shared by everything that imports it, including every test of a challenge. That is why the tests here start with <code>useStore.setState(useStore.getInitialState(), true)</code>: it replaces the state with the initial one. In an app, remember that the same store is shared by the whole page.</div>

<h2>2. Selectors: subscribe to what you use</h2>
<p><code>useStore(selector)</code> runs <code>selector(state)</code> after every change of the store and re-renders the component only if the result is different. Calling <code>useStore()</code> with no selector subscribes to everything, which is almost never what you want.</p>
<p>Select one field, or a number or string computed from the state, and you get the exact re-render behaviour you want. The trap is a selector that returns a <b>new object or array</b> every time: its result is never <code>Object.is</code>-equal to the last one. In Zustand 5 that makes React loop (<i>Maximum update depth exceeded</i>). Two fixes: call <code>useStore</code> once per value, or wrap the selector in <code>useShallow</code>, which compares the fields of the result:</p>
<div data-example="selectors"></div>
<div class="tip">Components that only need an <i>action</i> can select it too (<code>useStore((s) =&gt; s.increment)</code>). Actions never change, so those components never re-render because of the store.</div>

<h2>3. Actions, get and derived data</h2>
<p>Actions are functions in the store. Inside them, <code>set</code> changes state and <b><code>get()</code></b> reads the current state. Keep the stored state minimal and compute the rest: a <code>total()</code> function that reads <code>get().items</code> cannot disagree with the items.</p>
<div data-example="cart"></div>
<p>Components can call such a function inside a selector, <code>useCart((s) =&gt; s.total())</code>: it returns a number, which is compared by value.</p>

<h2>4. Async actions</h2>
<p>There is nothing special to learn: an action may be <code>async</code> and call <code>set</code> before and after the <code>await</code>. Keep <code>status</code> and <code>error</code> next to the data, catch the error inside the action, and let components show whichever state they are in:</p>
<div data-example="async"></div>
<div class="info">The store holds <b>client state</b> (a cart, a theme, a draft). For data that lives on the server, caching, refetching and deduplicating are hard problems, and a library built for them (RTK Query in World 15, TanStack Query in World 22) does them for you. A hand-written <code>status</code> / <code>error</code> pair, as above, is fine for a small case.</div>

<h2>5. persist: remember across reloads</h2>
<p>The <code>persist</code> middleware wraps your store function. It saves the state to <code>localStorage</code> under <code>name</code> after each change and restores it when the store is created. <code>partialize</code> chooses which fields to save: leave out interface state, request status and anything you do not want to come back after a reload. <code>version</code> and <code>migrate</code> handle a saved shape that changed.</p>
<div data-example="persist"></div>
<p>The store then has a <code>persist</code> property: <code>useStore.persist.rehydrate()</code> reads the storage again (tests use it to simulate a reload), <code>clearStorage()</code> empties it.</p>

<h2>6. Outside React</h2>
<p>The hook that <code>create</code> returns also carries the store's API: <code>getState()</code> reads, <code>setState(partial)</code> writes (<code>setState(state, true)</code> <i>replaces</i> instead of merging), <code>subscribe(listener)</code> listens and returns an unsubscribe function, and <code>getInitialState()</code> gives the state the store started with. Event handlers, timers, WebSocket callbacks and tests can use them without any component:</p>
<div data-example="outside"></div>
<div class="warn"><code>useStore.getState()</code> inside a component's render does not subscribe: the component will not update. Use the hook for rendering and <code>getState()</code> for code that runs later (handlers, effects, other modules).</div>

<h2>7. Slices</h2>
<p>As a store grows, split it by topic. A <b>slice</b> is a function <code>(set, get) =&gt; ({ … })</code> in its own file; the store spreads them into one flat object and passes each the same arguments, so one slice can call another's actions with <code>get()</code>:</p>
<div data-example="slices"></div>
<p>Zustand also composes with other middleware (<code>devtools</code>, <code>immer</code>, <code>subscribeWithSelector</code>): the wrappers nest, <code>create(devtools(persist(fn, opts)))</code>. And for unrelated state, several small stores are often simpler than one big one.</p>

<div class="ts-note"><b>TypeScript.</b> Describe the state with an interface and write <code>create&lt;State&gt;()(…)</code>, with the extra pair of parentheses, so the middleware and <code>set</code> are inferred correctly. Selectors are then typed from the state, and <code>useShallow</code> keeps the type of what the selector returns:
<div data-example="typed"></div></div>

<h2>8. Zustand, Context or Redux Toolkit?</h2>
<div data-example="compare"></div>
<ul>
<li><b>Context + <code>useReducer</code></b> needs no library and suits state that belongs to <i>one subtree</i> (a form, a wizard, a theme) or changes rarely. Every consumer re-renders when the context value changes, and each store needs its own Provider.</li>
<li><b>Zustand</b> suits shared client state that many distant components read, with little ceremony: a cart, filters, a modal stack, a draft. Selectors give fine-grained re-renders, and the store works outside React. It has no enforced structure and no DevTools story unless you add the <code>devtools</code> middleware.</li>
<li><b>Redux Toolkit</b> suits large apps and big teams that benefit from one strict pattern: actions in a log, time-travel debugging, middleware, <code>createListenerMiddleware</code>, and RTK Query for server data. It costs more code per feature.</li>
<li>For <b>server data</b> (lists, details, mutations) prefer RTK Query or TanStack Query over any of the three, and keep only client state in the store.</li>
</ul>
<div class="tip">Because the store is global, <b>do not put values that depend on a request or a user in a module-level store on the server</b> (for example in Next.js server rendering): all requests would share it. In a client-only app, as here, a singleton is fine.</div>

<h2>The challenges</h2>
<ol>
<li>A counter store with <code>create</code> and <code>set</code>.</li>
<li>Selectors and <code>useShallow</code>: stop re-rendering for nothing.</li>
<li>The cart store: actions, <code>get</code> and derived data.</li>
<li>An async action that loads products.</li>
<li>Remembering favorites with <code>persist</code>.</li>
<li><code>getState</code>, <code>setState</code> and <code>subscribe</code> outside React.</li>
<li>Splitting a store into slices.</li>
<li>Boss: a persistent cart with stock limits and an async checkout.</li>
</ol>
`;
