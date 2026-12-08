export const lesson: string = `
<p>Rendering must be pure: given the same props and state, a component returns the same JSX and touches nothing else. But real apps need to <b>reach outside React</b>: change the tab title, start a timer, listen to the keyboard, fetch products from a server. That's what <b>effects</b> are for.</p>

<h2>1. useEffect</h2>
<div data-example="title"></div>
<ul>
<li><code>useEffect(setup, dependencies)</code> runs <code>setup</code> <b>after</b> React has updated the screen.</li>
<li>The effect re-runs whenever a value in the <b>dependency array</b> changed since the last render.</li>
<li>Effects are for <b>synchronising</b> with something outside React. "Keep the tab title equal to the cart count" is a perfect example.</li>
</ul>

<h3>The dependency array decides when it runs</h3>
<table>
<tr><th>You write</th><th>Runs</th><th>Typical use</th></tr>
<tr><td><code>useEffect(fn, [a, b])</code></td><td>after the first render, then whenever <code>a</code> or <code>b</code> changes</td><td>fetch when the selected category changes</td></tr>
<tr><td><code>useEffect(fn, [])</code></td><td>once, after the first render</td><td>fetch data once, subscribe once</td></tr>
<tr><td><code>useEffect(fn)</code></td><td>after <b>every</b> render</td><td>rarely what you want</td></tr>
</table>
<div class="warn"><b>List everything the effect reads.</b> If the effect uses a prop or state value, it belongs in the array. A missing dependency means the effect keeps using an old value (a <i>stale closure</i>). A linter rule, <code>react-hooks/exhaustive-deps</code>, catches this in real projects.</div>
<div class="warn"><b>The infinite loop.</b> An effect with no dependency array that sets state runs, triggers a render, runs again, forever. If an effect fetches and stores the result, it needs <code>[]</code> or real dependencies.</div>

<h2>2. Cleanup</h2>
<p>If an effect starts something that keeps running (a timer, a listener, a connection), return a <b>cleanup function</b> that stops it. React calls it before the effect runs again and when the component disappears.</p>
<div data-example="clock"></div>
<table>
<tr><th>Setup</th><th>Cleanup</th></tr>
<tr><td><code>const id = setInterval(fn, ms)</code></td><td><code>clearInterval(id)</code></td></tr>
<tr><td><code>const id = setTimeout(fn, ms)</code></td><td><code>clearTimeout(id)</code></td></tr>
<tr><td><code>window.addEventListener("resize", onResize)</code></td><td><code>window.removeEventListener("resize", onResize)</code> (the <b>same</b> function)</td></tr>
<tr><td>start a request</td><td>ignore its result (section 5)</td></tr>
</table>
<p>Without cleanup, a closed modal still listens for keys, and a removed clock keeps ticking in the background, piling up a new timer every time it's shown.</p>
<div data-example="resize"></div>

<h3>Why does my effect run twice?</h3>
<p>In development, React's <code>&lt;StrictMode&gt;</code> mounts every component, unmounts it, and mounts it again. That runs your setup, cleanup, setup. It's a deliberate stress test: if your cleanup is correct you can't tell the difference; if it's missing, you'll see two timers or two listeners. The preview here uses StrictMode (like a Vite app); the challenge tests don't. Production builds never double-run.</p>

<h2>3. Fetching data</h2>
<p>A fetch needs three pieces of state: the <b>data</b>, whether it's <b>loading</b>, and any <b>error</b>. The store API in this playground (<code>import { fetchProducts } from "shopverse"</code>) returns promises that resolve after about 0.6 s, like a real server.</p>
<div data-example="fetch"></div>
<ul>
<li>You can't make the effect function itself <code>async</code> (it must return nothing or a cleanup function). Use <code>.then()</code>, or define an async function inside and call it.</li>
<li>Always handle the error case. A rejected promise with no <code>.catch</code> leaves the user staring at "Loading…" forever.</li>
</ul>
<div class="ts-note"><p>Type the data once: <code>const [products, setProducts] = useState&lt;Product[] | null&gt;(null)</code> and <code>useState&lt;string | null&gt;(null)</code> for the error message. In a <code>catch</code> the error is <code>unknown</code>; read the message with <code>err instanceof Error ? err.message : String(err)</code>.</p></div>

<h3>Refetch when an input changes</h3>
<p>Put the input in the dependency array. When the user picks another category, the effect runs again with the new value:</p>
<div data-example="refetch"></div>

<h2>4. Retrying</h2>
<p>To retry, give the effect a reason to run again: a counter in state that a <b>Try again</b> button increments, and that's listed as a dependency.</p>

<h2>5. Race conditions</h2>
<p>Requests don't always come back in the order you sent them. Type "n" then quickly "nova": if the slow "n" request finishes last, its results overwrite the correct ones. Every effect run should <b>ignore the result of an older run</b>. The cleanup function is the perfect place to mark it as stale:</p>
<div data-example="race"></div>
<p>Each run has its own <code>ignore</code> variable. When the query changes, React runs the previous run's cleanup, which sets <b>its</b> <code>ignore</code> to true, so its late response is dropped. The same trick stops a response from updating state after the component is gone. In real projects, fetching libraries such as TanStack Query handle this, plus caching, for you.</p>

<h2>6. You might not need an effect</h2>
<p>Effects are an escape hatch. Two common misuses:</p>
<ul>
<li><b>Derived data in an effect.</b> <code>useEffect(() =&gt; setTotal(price * qty), [price, qty])</code> renders once with a stale total, then again. Just compute it: <code>const total = price * qty</code>.</li>
<li><b>Event logic in an effect.</b> "When the user clicks Buy, send the order" is an <i>event</i>. Put it in the click handler. An effect like <code>useEffect(() =&gt; { if (submitted) placeOrder(items); }, [submitted, items])</code> sends a second order the moment <code>items</code> changes.</li>
</ul>
<div class="tip">Ask: "Does this code run <b>because the component is on screen</b>?" Then it's an effect. "Does it run <b>because the user did something</b>?" Then it's an event handler.</div>
`;
