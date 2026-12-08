export const lesson: string = `
<p>So far every component showed fixed data. Real interfaces react to people: a click adds to the cart, typing filters a list, a toggle opens a panel.
That takes two things: <b>events</b> (something happened) and <b>state</b> (data the component remembers).</p>

<h2>1. Events</h2>
<p>Pass a <b>function</b> to an event prop such as <code>onClick</code>, <code>onChange</code> or <code>onSubmit</code>. React calls it when the event happens.</p>
<div data-example="events"></div>
<table>
<tr><th>Write</th><th>Meaning</th></tr>
<tr><td><code>onClick={handleClick}</code></td><td>Pass the function. React calls it on click. Correct.</td></tr>
<tr><td><code>onClick={() =&gt; addToCart(product.id)}</code></td><td>Pass a small arrow function that calls yours with arguments. Correct.</td></tr>
<tr><td><code>onClick={handleClick()}</code></td><td><b>Wrong:</b> calls it immediately, during rendering, and passes its return value.</td></tr>
</table>
<ul>
<li>The handler receives an <b>event object</b>: <code>e.target</code> is the element, <code>e.target.value</code> an input's text, <code>e.target.checked</code> a checkbox's state.</li>
<li><code>e.preventDefault()</code> stops the browser's default action, for example a form reloading the page on submit.</li>
<li><code>e.stopPropagation()</code> stops the event bubbling up to parent elements' handlers.</li>
<li>By convention, handlers are named <code>handleSomething</code>, and props that take handlers are named <code>onSomething</code>.</li>
</ul>

<h2>2. useState: memory for a component</h2>
<p>A normal variable inside a component is recreated on every render, and changing it doesn't tell React to update the screen. <code>useState</code> solves both:</p>
<div data-example="counter"></div>
<ul>
<li><code>const [count, setCount] = useState(0)</code> gives you the current value and a <b>setter</b>. <code>0</code> is the initial value, used on the first render only.</li>
<li>Calling the setter stores the new value and <b>re-renders</b> the component: React calls your function again, and this time <code>count</code> has the new value.</li>
<li>Each component instance has its own state. Render <code>&lt;Counter /&gt;</code> twice and they count separately.</li>
</ul>
<div class="warn"><b>Rules of hooks:</b> call <code>useState</code> (and every <code>use…</code> function) at the top level of a component, never inside conditions, loops or nested functions. React tells hooks apart by the order they're called in.</div>

<h2>3. State is a snapshot</h2>
<p>During one render, <code>count</code> is a fixed number. Calling <code>setCount(count + 1)</code> doesn't change it right away; it schedules the next render.
So calling it three times in one click adds only 1: each call computes <code>0 + 1</code>.</p>
<div data-example="snapshot"></div>
<p>When the next value depends on the previous one, pass an <b>updater function</b>: <code>setCount((c) =&gt; c + 1)</code>. React queues the updaters and runs them in order, each getting the latest value.
React also <b>batches</b> all the updates from one event into a single re-render.</p>

<h2>4. Objects and arrays: update immutably</h2>
<p>React decides whether to re-render by comparing the old and new value. If you change an object or array in place and pass the same one back, React sees "same value" and may skip the update.
Always create a <b>new</b> object or array:</p>
<table>
<tr><th>Goal</th><th>Don't (mutates)</th><th>Do (new value)</th></tr>
<tr><td>Change a field</td><td><code>form.city = "Pune"</code></td><td><code>setForm({ ...form, city: "Pune" })</code></td></tr>
<tr><td>Add an item</td><td><code>items.push(x)</code></td><td><code>setItems([...items, x])</code></td></tr>
<tr><td>Remove an item</td><td><code>items.splice(i, 1)</code></td><td><code>setItems(items.filter((it) =&gt; it.id !== id))</code></td></tr>
<tr><td>Update an item</td><td><code>items[i].done = true</code></td><td><code>setItems(items.map((it) =&gt; it.id === id ? { ...it, done: true } : it))</code></td></tr>
<tr><td>Sort / reverse</td><td><code>items.sort()</code></td><td><code>setItems([...items].sort())</code></td></tr>
</table>
<div data-example="arrays"></div>

<h2>5. How much state?</h2>
<ul>
<li><b>Don't store what you can calculate.</b> A filtered list, a total or a count of checked items is <i>derived</i>: compute it during render from the state you already have. Duplicated state goes stale.</li>
<li><b>Several useState calls or one object?</b> Values that change independently read better as separate variables. Values that change together (a form) can share an object.</li>
<li><b>Don't copy props into state</b> (<code>useState(props.items)</code>) unless you want to ignore later changes to the prop: the initial value is only used once.</li>
</ul>

<h2>6. Lifting state up</h2>
<p>When two components need the same data, move the state to their closest common parent and pass it down as props, together with a function to change it.
The children become <b>controlled</b>: they show what they're given and report changes upwards.</p>
<div data-example="lifting"></div>

<div class="ts-note"><p>TypeScript infers the state type from the initial value: <code>useState(0)</code> is a number. Give it explicitly when the initial value doesn't show the full type:
<code>useState&lt;Product[]&gt;([])</code>, <code>useState&lt;string | null&gt;(null)</code>, or a union for a status: <code>useState&lt;"idle" | "saving" | "done"&gt;("idle")</code>.</p>
<p>Event handlers have types too: <code>(e: React.ChangeEvent&lt;HTMLInputElement&gt;) =&gt; …</code> for inputs, <code>React.MouseEvent&lt;HTMLButtonElement&gt;</code> for clicks and <code>React.FormEvent&lt;HTMLFormElement&gt;</code> for submits.
Written inline, <code>onChange={(e) =&gt; …}</code> infers the type for you. A callback prop is typed like <code>onSelect: (category: string) =&gt; void</code>.</p></div>
<div data-example="typed"></div>
`;
