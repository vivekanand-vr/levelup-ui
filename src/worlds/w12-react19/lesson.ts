export const lesson: string = `
<p>React 19 changed how everyday things are written: submitting forms, showing pending states, reading async data and passing refs. ShopVerse is upgrading, and this world teaches the new APIs and the problems they solve.</p>

<h2>1. What's new at a glance</h2>
<table>
<tr><th>Need</th><th>Before</th><th>React 19</th></tr>
<tr><td>Keep the UI responsive during a slow update</td><td>Manual loading flags</td><td><code>useTransition</code> (now with async functions)</td></tr>
<tr><td>Read a promise while rendering</td><td><code>useEffect</code> + state</td><td><code>use(promise)</code> + <code>&lt;Suspense&gt;</code></td></tr>
<tr><td>Submit a form</td><td><code>onSubmit</code> + <code>preventDefault</code> + pending/error state</td><td><code>&lt;form action={fn}&gt;</code> + <code>useActionState</code></td></tr>
<tr><td>Pending state in a submit button</td><td>Prop drilling</td><td><code>useFormStatus</code></td></tr>
<tr><td>Show a change before the server confirms</td><td>Hand-written rollback</td><td><code>useOptimistic</code></td></tr>
<tr><td>Pass a ref to your component</td><td><code>forwardRef</code></td><td><code>ref</code> is a normal prop</td></tr>
<tr><td>Provide context</td><td><code>&lt;Ctx.Provider value&gt;</code></td><td><code>&lt;Ctx value&gt;</code></td></tr>
<tr><td>Set the page title</td><td><code>document.title</code> in an effect</td><td>Render <code>&lt;title&gt;</code> anywhere</td></tr>
</table>

<h2>2. Transitions: urgent vs non-urgent updates</h2>
<p>Typing must feel instant, but replacing a long product list can wait a moment. <code>useTransition</code> marks an update as <b>non-urgent</b>: React keeps showing the current screen, stays responsive to clicks and typing, and tells you it's working with <code>isPending</code>.</p>
<div data-example="transition"></div>
<ul>
<li><code>const [isPending, startTransition] = useTransition();</code></li>
<li>In React 19 the function can be <b>async</b>: <code>isPending</code> stays true until the promise settles. That's an <b>Action</b>.</li>
<li>State updates <i>after</i> an <code>await</code> should be wrapped in <code>startTransition</code> again, so they're also treated as part of the transition.</li>
<li>The old list stays on screen while the new one loads, so the layout doesn't jump to an empty state.</li>
</ul>
<div class="warn">Transitions are for state updates. Don't use them for controlled inputs: the text field itself must always update urgently, otherwise typing lags.</div>

<h2>3. useDeferredValue: let part of the screen lag behind</h2>
<p>When you can't wrap the update yourself (the value comes from a prop or an input), <code>useDeferredValue(value)</code> gives you a copy that may lag behind during heavy renders. The input stays fast; the expensive list catches up.</p>
<div data-example="deferred"></div>
<p><code>query !== deferredQuery</code> tells you the list is out of date, which is a good moment to dim it.</p>

<h2>4. use(): read a promise while rendering</h2>
<p><code>use(promise)</code> reads the value of a promise during render. While it's pending, the component <b>suspends</b> and the nearest <code>&lt;Suspense fallback&gt;</code> is shown. If it rejects, the nearest error boundary catches it.</p>
<div data-example="usePromise"></div>
<div class="warn">Never create the promise during render (<code>use(fetchProduct(1))</code> inside the component): every render would start a new request and suspend again, forever. Create it once (module level, <code>useState(() =&gt; …)</code>, an event handler, or a framework's cache) and pass it down.</div>
<p>Unlike every other hook, <code>use</code> can be called inside conditions and loops.</p>

<h2>5. use() with context, and &lt;Context value&gt;</h2>
<p><code>use(SomeContext)</code> works like <code>useContext</code>, but it can sit after an early <code>return</code> or inside an <code>if</code>. And the provider no longer needs <code>.Provider</code>:</p>
<div data-example="context"></div>

<h2>6. Actions: forms that call functions</h2>
<p>In React 19, a <code>&lt;form&gt;</code>'s <code>action</code> can be a <b>function</b>. React calls it with the form's <code>FormData</code> when the form is submitted, runs it as a transition, and resets uncontrolled fields afterwards. No <code>preventDefault</code>, no <code>onChange</code> for every field.</p>
<p><code>useActionState</code> adds the state that usually goes with it (result, error) plus a pending flag:</p>
<div data-example="actionState"></div>
<ul>
<li><code>const [state, formAction, isPending] = useActionState(fn, initialState);</code></li>
<li>Your function receives <code>(previousState, formData)</code> and <b>returns the next state</b>, for example <code>{ error }</code> or <code>{ user }</code>.</li>
<li>Read fields with <code>formData.get("email")</code>. Inputs need a <code>name</code>.</li>
<li>Return errors as state instead of throwing them: a thrown error goes to the nearest error boundary.</li>
</ul>
<div class="ts-note"><p>Type the state: <code>useActionState&lt;State, FormData&gt;(async (prev, formData) =&gt; { … }, {})</code>, and read fields with <code>String(formData.get("email"))</code>, because <code>get</code> returns <code>FormDataEntryValue | null</code>.</p></div>

<h2>7. useFormStatus: a submit button that knows</h2>
<p><code>useFormStatus()</code> (from <code>react-dom</code>) gives a component the status of the <b>form it's inside</b>: <code>{ pending, data, method, action }</code>. It's made for reusable submit buttons.</p>
<div data-example="formStatus"></div>
<div class="warn">It only reads a <i>parent</i> form. Calling it in the same component that renders the <code>&lt;form&gt;</code> always returns <code>pending: false</code>. Put it in a child component, such as <code>SubmitButton</code>.</div>

<h2>8. useOptimistic: show the result before the server answers</h2>
<p>A "like" or "add to wishlist" should feel instant. <code>useOptimistic</code> shows a temporary value while an action runs, then automatically switches back to the real state when it finishes. If the request failed and the real state didn't change, the optimistic value simply disappears: that's your rollback.</p>
<div data-example="optimistic"></div>
<ul>
<li><code>const [optimisticCount, addOptimistic] = useOptimistic(count, (current, change) =&gt; current + change);</code></li>
<li>Call <code>addOptimistic</code> inside a transition or form action, before the <code>await</code>.</li>
</ul>

<h2>9. ref is just a prop</h2>
<p>Function components now receive <code>ref</code> like any other prop, so the old <code>forwardRef</code> wrapper is no longer needed:</p>
<div data-example="refProp"></div>
<div class="ts-note"><p><code>function TextField({ label, ref, ...props }: { label: string; ref?: React.Ref&lt;HTMLInputElement&gt; } &amp; React.InputHTMLAttributes&lt;HTMLInputElement&gt;)</code>.</p></div>

<h2>10. Document metadata</h2>
<p>Render <code>&lt;title&gt;</code>, <code>&lt;meta&gt;</code> and <code>&lt;link&gt;</code> anywhere in your components. React moves them into the document's <code>&lt;head&gt;</code> and removes them when the component unmounts.</p>
<div data-example="metadata"></div>

<h2>11. Server Components and Server Actions (concepts)</h2>
<p>Frameworks such as Next.js add two features that need a server. You will practise both in Worlds 18 and 19, which run in a Next.js simulator; for now, know what they are:</p>
<ul>
<li><b>Server Components</b> run only on the server. They can read the database directly and send finished UI to the browser with no JavaScript for themselves. Files are server components by default; <code>"use client"</code> at the top of a file marks interactive components (state, effects, event handlers).</li>
<li><b>Server Actions</b> are async functions marked <code>"use server"</code>. You pass them to <code>&lt;form action&gt;</code> or call them from client components, and the framework turns the call into a network request. Everything you learned about Actions above applies to them.</li>
</ul>
<div data-example="server"></div>

<div class="info"><b>There is more.</b> React 19.2 and later also added <code>&lt;Activity&gt;</code>, <code>useEffectEvent</code> and <code>&lt;ViewTransition&gt;</code>. World 24 (optional) practises them, together with <code>useId</code> and <code>useSyncExternalStore</code>.</div>

<h2>12. Upgrading older code</h2>
<table>
<tr><th>You see</th><th>Write instead</th></tr>
<tr><td><code>forwardRef((props, ref) =&gt; …)</code></td><td><code>function C({ ref, ...props })</code></td></tr>
<tr><td><code>&lt;ThemeContext.Provider value&gt;</code></td><td><code>&lt;ThemeContext value&gt;</code></td></tr>
<tr><td><code>onSubmit</code> + <code>e.preventDefault()</code> + <code>isLoading</code> state</td><td><code>&lt;form action&gt;</code> + <code>useActionState</code></td></tr>
<tr><td><code>useEffect(() =&gt; { document.title = … })</code></td><td><code>&lt;title&gt;…&lt;/title&gt;</code></td></tr>
<tr><td>Fetch in <code>useEffect</code> + <code>loading</code> state</td><td>A framework loader, a data library, or <code>use(promise)</code> with Suspense</td></tr>
</table>
`;
