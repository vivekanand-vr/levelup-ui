export const lesson: string = `
<p>You know the pieces. Now ShopVerse needs whole features: a catalogue, a cart, an orders table, a checkout. Each boss is a small project spread over several files,
and the tests check it the way a user would. This lesson is about <b>how to approach</b> a feature, not new APIs.</p>

<h2>1. Plan before you code</h2>
<p>Spend five minutes on paper first. It saves an hour of rewiring later.</p>
<ol>
<li><b>Draw the component tree.</b> Box every part of the screen and name it: <code>App</code> → <code>Filters</code>, <code>ProductGrid</code> → <code>ProductCard</code>, <code>Pagination</code>.</li>
<li><b>List the state.</b> Only what can't be calculated from something else: the selected category, the search text, the page, the fetched data. The number of pages is <i>derived</i>: <code>Math.ceil(total / pageSize)</code>, so it isn't state.</li>
<li><b>Put each piece of state in the closest common parent</b> of the components that need it. Filters and the grid both need the category, so it lives in <code>App</code>.</li>
<li><b>Decide how data flows.</b> Data goes <i>down</i> as props; changes go <i>up</i> as callbacks (<code>onCategoryChange</code>). If many distant components need the same data (the cart, the signed-in user), use context.</li>
<li><b>List the effects.</b> Anything that talks to the outside world: fetching, timers, <code>localStorage</code>, document listeners. Each one needs a cleanup.</li>
</ol>
<div data-example="tree"></div>

<h2>2. Organise the files</h2>
<p>There's no single correct structure. A common one, by feature:</p>
<div data-example="folders"></div>
<ul>
<li>One component per file once it's more than a few lines, named like the component (<code>ProductCard.jsx</code>).</li>
<li>Shared state in its own module (<code>cart.jsx</code> with the provider, the hook and the reducer). Export the reducer too: a pure function is the easiest thing to test.</li>
<li>Reusable logic in custom hooks (<code>useDebouncedValue</code>, <code>useProducts</code>).</li>
</ul>

<h2>3. The data-fetching checklist</h2>
<p>Almost every boss fetches data. Every request needs four things handled: <b>loading</b>, <b>error</b>, <b>empty</b> and <b>stale responses</b> (an older, slower request finishing after a newer one).</p>
<div data-example="fetching"></div>
<div class="tip">The <code>ignore</code> flag is the simplest fix for race conditions: when the inputs change, the cleanup marks the old request as outdated, so its result is thrown away.</div>
<p>Search boxes should be <b>debounced</b>: wait until the user stops typing before fetching, instead of sending one request per key.</p>
<div data-example="debounce"></div>

<h2>4. Think like the tests</h2>
<p>The tests use Testing Library, which finds things the way people do: by <b>role</b> (<code>button</code>, <code>heading</code>, <code>dialog</code>), by <b>label</b> (<code>Search products</code>) and by <b>visible text</b>. So:</p>
<ul>
<li>Use the exact labels and texts the prompt lists. "Load more" and "Load More" are different to a test, and to a screen reader.</li>
<li>Buttons are <code>&lt;button&gt;</code>, not clickable <code>&lt;div&gt;</code>s. Inputs have <code>&lt;label&gt;</code>s. Lists are <code>&lt;ul&gt;</code>/<code>&lt;li&gt;</code>.</li>
<li>Async results are awaited with <code>findBy…</code> or <code>waitFor</code>, so your loading state is allowed, and expected.</li>
<li>If a test fails, read its message: it says what it looked for and what it found.</li>
</ul>

<h2>5. Accessibility checklist</h2>
<table>
<tr><th>Check</th><th>How</th></tr>
<tr><td>Every control has a name</td><td><code>&lt;label htmlFor&gt;</code>, visible button text, or <code>aria-label</code> for icon buttons</td></tr>
<tr><td>Status changes are announced</td><td><code>role="alert"</code> for errors, <code>role="status"</code> for confirmations</td></tr>
<tr><td>Toggles expose their state</td><td><code>aria-pressed</code> on toggle buttons, <code>aria-sort</code> on sorted table headers</td></tr>
<tr><td>Dialogs behave like dialogs</td><td><code>role="dialog"</code>, <code>aria-modal</code>, a labelled title, focus moves in, <kbd>Escape</kbd> closes, focus returns</td></tr>
<tr><td>Disabled while busy</td><td>Disable submit buttons during a request so it can't be sent twice</td></tr>
</table>

<h2>6. Performance checklist</h2>
<ul>
<li>Don't store what you can derive: totals, counts and filtered lists are calculated during render.</li>
<li>Reach for <code>useMemo</code> only for genuinely expensive work, such as sorting or filtering large lists.</li>
<li>Keep state as low in the tree as possible, so fewer components re-render when it changes.</li>
<li>Debounce search, and never fire the same request twice (disable the button, or guard with a ref).</li>
<li>Give list items stable <code>key</code>s: the item's <code>id</code>, never the array index for lists that change.</li>
</ul>

<div class="ts-note"><p>In TypeScript, type the shapes once and reuse them: <code>type Product</code>, <code>type CartItem</code>, a union for reducer actions
(<code>{ type: "add"; product: Product } | { type: "remove"; id: number }</code>) and the context value. Then <code>createContext&lt;CartValue | null&gt;(null)</code>
and a custom hook that throws when the context is missing give every component a fully typed, non-null value.</p></div>

<h2>7. Next steps: beyond the playground</h2>
<p>These bosses use plain React on purpose. In real projects you'll usually add a few well-known tools. The worlds after this one teach most of them, and everything you practise here carries over.</p>
<table>
<tr><th>Need</th><th>Common choice</th><th>What it replaces from these worlds</th><th>Learn it in</th></tr>
<tr><td>Project setup</td><td><b>Vite</b> (<code>npm create vite@latest</code>) or <b>Next.js</b> (<code>npx create-next-app</code>)</td><td>This playground's in-browser compiler</td><td><a href="#/handbook/tooling">Handbook</a></td></tr>
<tr><td>Pages and URLs</td><td><b>React Router</b> or the Next.js app router</td><td>Showing views with state and conditions</td><td>Worlds 21, 17</td></tr>
<tr><td>Server data</td><td><b>TanStack Query</b> or RTK Query</td><td>Hand-written loading/error/race-condition effects</td><td>Worlds 22, 15</td></tr>
<tr><td>Global client state</td><td><b>Zustand</b> or Redux Toolkit</td><td>Context + <code>useReducer</code> stores</td><td>Worlds 23, 14</td></tr>
<tr><td>Forms</td><td><b>React Hook Form</b> + <b>Zod</b> for validation</td><td>Controlled inputs and manual validation</td><td>World 26</td></tr>
<tr><td>Tests</td><td><b>Vitest</b> + <b>Testing Library</b></td><td>The tests that grade these challenges (same library!)</td><td>World 25</td></tr>
<tr><td>Styling</td><td><b>Tailwind CSS</b> (as here), plus a component kit such as shadcn/ui</td><td>Hand-built buttons and dialogs</td><td>World 16</td></tr>
</table>
<div class="tip">Learn these after you're comfortable with the plain-React versions. Each library is much easier to use when you know the problem it solves.</div>
`;
