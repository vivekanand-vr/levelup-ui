export const lesson: string = `
<p>As ShopVerse grows, many components need the same data: the colour theme, the signed-in customer, the shopping cart. Passing it down through every layer gets painful fast.
This world covers React's two tools for shared and complex state: <b>context</b> and <b>reducers</b>.</p>

<h2>1. The problem: prop drilling</h2>
<p>When a deeply nested component needs a value, every component in between has to accept it and pass it on, even if it doesn't use it:</p>
<div data-example="drilling"></div>
<p><code>Layout</code> and <code>Toolbar</code> don't care about <code>theme</code>; they only forward it. That's <b>prop drilling</b>. It makes refactoring painful: add a new consumer deep down and you edit every layer above it.</p>

<h2>2. Context: provide once, read anywhere below</h2>
<p>Context lets a parent make a value available to <b>every component inside it</b>, at any depth, without passing props. It takes three steps:</p>
<ol>
<li><b>Create</b> it, with a default value: <code>const ThemeContext = createContext("light");</code></li>
<li><b>Provide</b> a value around part of the tree: <code>&lt;ThemeContext value="dark"&gt; … &lt;/ThemeContext&gt;</code></li>
<li><b>Read</b> it in any component inside: <code>const theme = useContext(ThemeContext);</code></li>
</ol>
<div data-example="basic"></div>
<ul>
<li><code>useContext</code> returns the value of the <b>nearest</b> provider above the component. Providers can be nested; the inner one wins.</li>
<li>With no provider above, you get the <b>default value</b> passed to <code>createContext</code>.</li>
<li>When the provided value changes, <b>every component that reads that context re-renders</b>.</li>
</ul>
<div class="info"><b>Two ways to write the provider.</b> React 19 lets you render the context itself: <code>&lt;ThemeContext value="dark"&gt;</code>. Before React 19 you wrote <code>&lt;ThemeContext.Provider value="dark"&gt;</code>, which you'll see in most existing code and still works. React 19 also adds <code>use(ThemeContext)</code>, which reads context like <code>useContext</code> but may be called inside <code>if</code> statements.</div>

<h2>3. Context + state: a provider component</h2>
<p>Context only passes a value down. To make the value <i>change</i>, keep it in state in a component that renders the provider, and pass both the value and functions that update it:</p>
<div data-example="provider"></div>
<p>This "provider component" pattern (<code>ThemeProvider</code> wrapping <code>{children}</code>) keeps the state and its update functions in one place. Everything inside can read and change the theme.</p>

<h3>A custom hook with a helpful error</h3>
<p>Wrap <code>useContext</code> in a small hook. Consumers then don't need to import the context object, and you can catch a missing provider with a clear message instead of a mysterious <i>"Cannot read properties of null"</i>:</p>
<div data-example="customHook"></div>
<div class="tip">Create such contexts with <code>createContext(null)</code> (no sensible default), and let the hook throw when the value is <code>null</code>. A mistake then shows up immediately, at the exact place it happened.</div>

<h3>When to use context</h3>
<ul>
<li><b>Good fits:</b> theme, signed-in user, language and currency, a shopping cart: data that many components at different depths need.</li>
<li><b>Not a replacement for props.</b> If a value only goes down one or two levels, props are clearer. And often you can avoid drilling by passing components as <code>children</code> instead.</li>
<li><b>Performance:</b> every consumer re-renders when the value changes. Avoid putting fast-changing values (such as mouse position) in an app-wide context, and split rarely-changing data from often-changing data (section 6).</li>
</ul>

<h2>4. useReducer: state updates described as actions</h2>
<p>When state has several parts that change together, or the next state depends on <i>what happened</i>, scattered <code>setX</code> calls get messy. A <b>reducer</b> moves all the update logic into one pure function:</p>
<div data-example="reducer"></div>
<ul>
<li><code>const [state, dispatch] = useReducer(reducer, initialState)</code></li>
<li>Components <b>dispatch actions</b>, plain objects that describe what happened: <code>dispatch({ type: "added", product })</code>.</li>
<li>The reducer <code>(state, action) =&gt; newState</code> decides how the state changes. React calls it and re-renders with the result.</li>
<li><code>dispatch</code> is <b>stable</b>: it's the same function on every render, which makes it safe to pass down or put in context.</li>
</ul>
<div class="warn"><b>Reducers must be pure.</b> Don't mutate <code>state</code>, and don't fetch, use timers or read random values inside a reducer. Always return a <b>new</b> object or array. If you return the same object, even a changed one, React assumes nothing happened and skips the re-render. React may also call your reducer twice in development to catch impurities.</div>

<h3>Immutable update patterns</h3>
<table>
<tr><th>Goal</th><th>Arrays</th><th>Objects</th></tr>
<tr><td>Add</td><td><code>[...items, newItem]</code></td><td><code>{ ...obj, newKey: value }</code></td></tr>
<tr><td>Remove</td><td><code>items.filter((i) =&gt; i.id !== id)</code></td><td><code>const { key, ...rest } = obj</code></td></tr>
<tr><td>Update one</td><td><code>items.map((i) =&gt; i.id === id ? { ...i, qty: i.qty + 1 } : i)</code></td><td><code>{ ...obj, qty: obj.qty + 1 }</code></td></tr>
<tr><td>Avoid</td><td><code>push</code>, <code>splice</code>, <code>sort()</code> in place, <code>items[i] = …</code></td><td><code>obj.qty++</code>, <code>delete obj.key</code></td></tr>
</table>
<p>Name actions after <b>what happened</b> (<code>"added"</code>, <code>"removed"</code>), not what to do with the state. Throw on an unknown type: typos then fail loudly instead of silently doing nothing.</p>

<h3>useState or useReducer?</h3>
<table>
<tr><th></th><th>useState</th><th>useReducer</th></tr>
<tr><td>Best for</td><td>Independent, simple values</td><td>Related values and many kinds of updates</td></tr>
<tr><td>Update logic lives</td><td>In each event handler</td><td>In one reducer function</td></tr>
<tr><td>Testing</td><td>Through the component</td><td>The reducer is a plain function: test it directly</td></tr>
<tr><td>Code size</td><td>Less</td><td>More up front, simpler as features grow</td></tr>
</table>

<h2>5. Context + reducer: a global store</h2>
<p>Combine both: the reducer manages the state, and context shares it (plus the actions) with the whole app. This is a small, dependency-free version of what libraries like Redux and Zustand do.</p>
<div data-example="store"></div>

<h2>6. Splitting contexts to avoid re-renders</h2>
<p>A component re-renders when <i>any</i> context it reads changes. If buttons only need to <b>change</b> the cart, they shouldn't re-render every time the cart's <b>contents</b> change. Split the state and the actions into two contexts, and keep the actions value stable (a reducer's <code>dispatch</code> already is):</p>
<div data-example="split"></div>

<div class="ts-note"><p>Type the context value and allow <code>null</code> when there's no sensible default: <code>const AuthContext = createContext&lt;AuthValue | null&gt;(null)</code>. The custom hook then narrows it away: <code>if (!ctx) throw …; return ctx;</code> returns <code>AuthValue</code>.
Describe reducer actions as a <b>discriminated union</b>: <code>type Action = { type: "added"; product: Product } | { type: "removed"; id: number } | { type: "cleared" }</code>. Inside <code>switch (action.type)</code>, TypeScript then knows which fields each case has.
<code>dispatch</code> is typed as <code>Dispatch&lt;Action&gt;</code> (import the type from <code>"react"</code>).</p></div>
`;
