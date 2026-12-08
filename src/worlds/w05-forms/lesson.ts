export const lesson: string = `
<p>Search boxes, filters, checkout pages, sign-up screens: most of a store's interface is forms. In React there are two ways to handle an input, and knowing when to use which is the core of this world.</p>

<h2>1. Controlled inputs: React owns the value</h2>
<p>A <b>controlled</b> input gets its value from state and reports every change back. The state is the single source of truth, so you can show it, validate it or transform it on every keystroke.</p>
<div data-example="controlled"></div>
<ul>
<li><code>value={name}</code>: the input always shows the state.</li>
<li><code>onChange={(e) =&gt; setName(e.target.value)}</code>: every keystroke updates the state, which re-renders the input with the new value.</li>
<li><code>e.target</code> is the input element. <code>e.target.value</code> is <b>always a string</b>, even for <code>type="number"</code>.</li>
</ul>
<div class="warn"><b>A read-only trap.</b> <code>value</code> without <code>onChange</code> freezes the input: React keeps resetting it to the state, so typing does nothing (React also logs a warning). Use <code>defaultValue</code> if you don't want React to control it.</div>
<div class="ts-note"><p>The event type is <code>React.ChangeEvent&lt;HTMLInputElement&gt;</code> (or <code>HTMLSelectElement</code>, <code>HTMLTextAreaElement</code>). Inline handlers get it inferred, so you only write it when the handler is a separate function: <code>function handle(e: React.ChangeEvent&lt;HTMLInputElement&gt;) { … }</code>.</p></div>

<h2>2. Every kind of input</h2>
<table>
<tr><th>Input</th><th>State holds</th><th>Bind with</th></tr>
<tr><td><code>&lt;input type="text"&gt;</code>, <code>&lt;textarea&gt;</code></td><td>string</td><td><code>value</code> + <code>onChange</code> reading <code>e.target.value</code></td></tr>
<tr><td><code>&lt;input type="number"&gt;</code></td><td>string (convert with <code>Number()</code> when you calculate)</td><td><code>value</code> + <code>onChange</code></td></tr>
<tr><td><code>&lt;select&gt;</code></td><td>the chosen option's <code>value</code></td><td><code>value</code> on the <code>&lt;select&gt;</code>, not <code>selected</code> on options</td></tr>
<tr><td><code>&lt;input type="checkbox"&gt;</code></td><td>boolean</td><td><code>checked</code> + <code>onChange</code> reading <code>e.target.checked</code></td></tr>
<tr><td><code>&lt;input type="radio"&gt;</code></td><td>the chosen value</td><td><code>checked={method === "card"}</code> on each radio, same <code>name</code></td></tr>
</table>
<div data-example="kinds"></div>
<div class="tip">In JSX a <code>&lt;textarea&gt;</code> takes its text from <code>value</code>, not from children, and <code>&lt;select&gt;</code> picks its option from <code>value</code>, not from <code>selected</code>.</div>

<h2>3. Labels: make inputs findable</h2>
<p>Every input needs a label. It tells screen-reader users what the field is, and clicking it focuses the input. Two ways:</p>
<ul>
<li><b>Wrap:</b> <code>&lt;label&gt;Email &lt;input /&gt;&lt;/label&gt;</code></li>
<li><b>Link with an id:</b> <code>&lt;label htmlFor="email"&gt;Email&lt;/label&gt; &lt;input id="email" /&gt;</code>. In JSX it's <code>htmlFor</code>, because <code>for</code> is a JavaScript keyword.</li>
</ul>
<p>The tests in this world find fields the way users do, by their label text. A field without a label can't be found.</p>

<h2>4. One handler for many fields</h2>
<p>With many fields, one state object plus one handler beats ten <code>useState</code> calls. Give each input a <code>name</code> that matches a key in the object:</p>
<div data-example="many"></div>
<p><code>[name]: value</code> is a <b>computed property name</b>: it sets the key whose name is stored in the variable. The spread <code>...form</code> copies the other fields, because state must be replaced, not changed in place (World 4).</p>
<div class="ts-note"><p>Type the state once: <code>type Profile = { firstName: string; lastName: string; email: string }</code> and <code>useState&lt;Profile&gt;({ … })</code>. Inside the handler, <code>e.target.name</code> is a plain string, so TypeScript is happy with <code>{ ...form, [name]: value }</code>.</p></div>

<h2>5. Submitting</h2>
<p>Put the fields in a <code>&lt;form&gt;</code> and handle <code>onSubmit</code> on the form, not <code>onClick</code> on the button. That way pressing <kbd>Enter</kbd> in a field submits too, and the browser's built-in checks (like <code>required</code>) still work.</p>
<div data-example="submit"></div>
<div class="warn"><b>Always call <code>e.preventDefault()</code>.</b> A form's default action is to send the data to the server and <b>reload the page</b>, which wipes all your React state.</div>
<p>A <code>&lt;button&gt;</code> inside a form is a submit button by default. Give other buttons <code>type="button"</code> so they don't submit by accident.</p>
<div class="ts-note"><p>The submit event is <code>React.FormEvent&lt;HTMLFormElement&gt;</code>.</p></div>

<h2>6. Validation</h2>
<p>Validation is just a function from the current values to a list of errors. Compute it on every render (it's derived data, not state) and decide <i>when</i> to show it:</p>
<div data-example="validate"></div>
<ul>
<li><b>Derive errors, don't store them.</b> <code>const errors = validate(values)</code> on every render can never go stale.</li>
<li><b>Show errors at the right time.</b> Nobody likes red text before they've typed anything. A <code>submitted</code> flag (or a <code>touched</code> flag per field, set on <code>onBlur</code>) controls visibility.</li>
<li><b>Disable the submit button</b> while the form is invalid, when that's clearer than error messages.</li>
<li><code>role="alert"</code> makes screen readers announce an error as soon as it appears.</li>
</ul>

<h2>7. Uncontrolled inputs and FormData</h2>
<p>Sometimes you don't need the value until submit. Leave the input <b>uncontrolled</b> (no <code>value</code>; <code>defaultValue</code> for a starting value) and read everything at once with <code>FormData</code>:</p>
<div data-example="formdata"></div>
<ul>
<li><code>new FormData(e.currentTarget)</code> collects every field that has a <code>name</code>.</li>
<li><code>Object.fromEntries(...)</code> turns it into a plain object. All values are strings.</li>
<li><code>e.currentTarget.reset()</code> clears the form back to its default values.</li>
</ul>
<p><b>Which one?</b> Use controlled inputs when the UI reacts while you type (live search, live totals, validation as you type). Uncontrolled is simpler for "fill in, then send" forms. World 7 adds refs, another way to read uncontrolled inputs.</p>

<h2>8. Lifting state up</h2>
<p>When two components need the same value (a filter and the list it filters), move the state to their <b>closest common parent</b> and pass it down: the value as a prop, and a function to change it.</p>
<div data-example="lift"></div>
<p><code>CategoryFilter</code> is now fully <b>controlled by its parent</b>: it shows whatever <code>value</code> it's given and asks the parent to change it through <code>onChange</code>. This is exactly how the built-in <code>&lt;input&gt;</code> works.</p>
`;
