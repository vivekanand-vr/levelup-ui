export const lesson: string = `
<p>ShopVerse's catalog now has thousands of products, and some screens feel sluggish. Before reaching for optimisation tools, you need a clear picture of <b>what React does when something changes</b>.</p>

<h2>1. What a "render" is</h2>
<p>Updating the screen happens in two phases:</p>
<ol>
<li><b>Render:</b> React calls your component functions to find out what the UI <i>should</i> look like. This is just running JavaScript.</li>
<li><b>Commit:</b> React compares the result with the previous one and touches the real DOM <b>only where something changed</b>.</li>
</ol>
<p>So a re-render is not automatically slow: if the output is the same, the DOM isn't touched. It only becomes a problem when a component does expensive work while rendering, or when thousands of components re-render on every keystroke.</p>

<h3>What triggers a re-render?</h3>
<ul>
<li>The component's own <b>state</b> changes (<code>setState</code> with a new value).</li>
<li>Its <b>parent re-renders</b>. By default, when a component renders, <b>all its children render too</b>, whether or not their props changed.</li>
<li>A <b>context</b> it reads with <code>useContext</code> gets a new value.</li>
</ul>
<p>Props changing is <i>not</i> a separate trigger: props only change because the parent rendered.</p>
<div data-example="cascade"></div>
<div class="info">Open the <b>Console</b> tab under the preview and click the button: every child logs, even though none of them uses <code>count</code>.
In the preview, React's <b>StrictMode</b> renders components twice in development to help you find bugs, so you may see each log twice. Production renders once, and so do the tests.</div>

<h2>2. Identity: position and key</h2>
<p>React keeps a component's state as long as the <b>same component</b> is rendered <b>at the same position</b> in the tree. Two consequences:</p>
<ul>
<li><code>{isA ? &lt;Scoreboard player="A" /&gt; : &lt;Scoreboard player="B" /&gt;}</code> is the <i>same position and same type</i>, so B inherits A's state.</li>
<li>Give an element a different <code>key</code> and React treats it as a brand-new component: state is thrown away and created fresh.</li>
</ul>
<div data-example="keyReset"></div>
<div class="tip"><code>key</code> isn't only for lists. <code>&lt;ReviewForm key={productId} /&gt;</code> is the cleanest way to say "reset this form whenever the product changes", with no effect needed.</div>

<h2>3. Fix the structure first</h2>
<p>The cheapest optimisation is to make fewer components re-render in the first place. Two structural tricks need no new APIs at all.</p>
<h3>Move state down</h3>
<p>If only a small part of the page uses some state, move that state into a smaller component. Then typing in a search box re-renders the search box, not the whole page.</p>
<h3>Lift content up: pass children</h3>
<p>A component that owns state re-renders everything it <i>creates</i>. Elements it receives as <code>children</code> were created by its parent, so they're the same objects as last time and React skips them:</p>
<div data-example="children"></div>

<h2>4. React.memo: skip a render when props are the same</h2>
<p><code>memo(Component)</code> returns a version of the component that skips re-rendering when its parent re-renders <b>with the same props</b> (compared with <code>Object.is</code>, one prop at a time).</p>
<div data-example="memo"></div>
<div class="warn">memo compares props by <b>identity</b>. <code>{{ }}</code> objects, <code>[ ]</code> arrays and <code>() =&gt; …</code> functions written inline in JSX are <b>new every render</b>, so a memoized child that receives them re-renders anyway. That's what <code>useMemo</code> and <code>useCallback</code> are for.</div>

<h2>5. useMemo: remember a calculated value</h2>
<p><code>const sorted = useMemo(() =&gt; sortProducts(products, sortBy), [products, sortBy]);</code></p>
<ul>
<li>React runs the function on the first render and <b>caches the result</b>.</li>
<li>On later renders it returns the cached result unless something in the <b>dependency array</b> changed.</li>
<li>Use it for expensive calculations (sorting or filtering big lists), and to keep an object or array prop stable for a memoized child.</li>
</ul>

<h2>6. useCallback: remember a function</h2>
<p><code>useCallback(fn, deps)</code> is <code>useMemo(() =&gt; fn, deps)</code>: it returns the <b>same function object</b> between renders until a dependency changes.</p>
<div data-example="callback"></div>
<ul>
<li>It only helps when the function goes to a <b>memoized</b> child or into another hook's dependency array. On a plain <code>&lt;button&gt;</code> it does nothing useful.</li>
<li>Use <b>functional updates</b> (<code>setFavorites((f) =&gt; …)</code>) so the callback doesn't need the state as a dependency. Otherwise it changes every time the state does.</li>
</ul>

<h2>7. When memoization is pointless</h2>
<ul>
<li>The component is cheap to render (most are). Memo adds a props comparison on every render, which costs something too.</li>
<li>The props change on every render anyway.</li>
<li>You memoize the child but pass it <code>children</code> JSX: children elements are new objects every render.</li>
<li><b>Measure first.</b> The <b>React DevTools Profiler</b> records which components rendered, why, and how long each took. A <code>console.log</code> in a component body or a render counter is a quick substitute.</li>
</ul>
<div class="info"><b>React Compiler</b> (stable since 2025) analyses your components at build time and inserts the equivalent of <code>memo</code>, <code>useMemo</code> and <code>useCallback</code> automatically. Projects using it rarely write these by hand, but you still need the concepts to understand what it does and why some code can't be optimised.</div>

<h2>8. Context and re-renders</h2>
<p>Every component that reads a context re-renders when the provider's <code>value</code> changes, and <code>memo</code> can't stop that. Two consequences:</p>
<ul>
<li>A provider value written inline, <code>value={{ theme, cart }}</code>, is a new object on every provider render, so <b>every consumer re-renders</b> every time.</li>
<li>Putting unrelated things in one context couples them: adding to the cart re-renders the theme badge. <b>Split contexts</b> by how often they change (theme rarely, cart often), and memoize each value.</li>
</ul>

<h2>9. Long lists: virtualization</h2>
<p>Rendering 10,000 rows is slow no matter how well they're memoized. <b>Virtualization</b> (or "windowing") renders only the rows currently visible in a scrolling container, plus a few spare. Libraries such as <code>@tanstack/react-virtual</code> and <code>react-window</code> do this. The idea in miniature:</p>
<div data-example="virtual"></div>

<div class="ts-note"><p>Memoized components keep their prop types: <code>const Row = memo(function Row({ product }: { product: Product }) { … })</code>.
<code>useMemo</code> infers its type from the function's return value, and <code>useCallback</code> from the function itself, so you usually only annotate the parameters: <code>useCallback((id: number) =&gt; …, [])</code>.</p></div>
`;
