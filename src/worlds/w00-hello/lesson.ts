export const lesson: string = `
<p>You've joined the front-end team of <b>ShopVerse</b>, an online store. Over the next worlds you'll build its interface with <b>React</b> and style it with <b>Tailwind CSS</b>.</p>

<h2>1. What is React?</h2>
<p>React is a JavaScript library for building user interfaces out of <b>components</b>. A component is a function that returns what should appear on screen.
When the data changes, React works out what changed and updates only those parts of the page.</p>
<ul>
<li><b>Declarative:</b> you describe <i>what</i> the screen should look like for the current data, not the steps to change the page.</li>
<li><b>Component-based:</b> small pieces such as <code>Button</code>, <code>ProductCard</code> and <code>Cart</code> combine into an app.</li>
<li><b>Just JavaScript:</b> loops, conditions and variables are plain JavaScript. There's no special template language.</li>
</ul>

<h2>2. Your first component</h2>
<div data-example="first"></div>
<ul>
<li>A component is a function whose name <b>starts with a capital letter</b>: <code>App</code>, not <code>app</code>. React treats lowercase tags such as <code>&lt;div&gt;</code> as HTML.</li>
<li>It <b>returns JSX</b>: the HTML-like syntax inside <code>return ( … )</code>.</li>
<li><code>export default</code> makes it the file's main export, so other files (and this playground) can use it.</li>
</ul>
<p>Press <b>Run</b> on any example to see it live. <b>Playground</b> opens it in the editor so you can change it.</p>

<h2>3. JSX: HTML-like, but JavaScript</h2>
<p>JSX looks like HTML, but it's turned into JavaScript function calls. That gives it a few rules:</p>
<table>
<tr><th>Rule</th><th>HTML</th><th>JSX</th></tr>
<tr><td>Return <b>one</b> root element; wrap siblings in a fragment</td><td>—</td><td><code>&lt;&gt;&lt;h1/&gt;&lt;p/&gt;&lt;/&gt;</code></td></tr>
<tr><td>Close every tag</td><td><code>&lt;img&gt;</code>, <code>&lt;br&gt;</code></td><td><code>&lt;img /&gt;</code>, <code>&lt;br /&gt;</code></td></tr>
<tr><td><code>class</code> is a reserved word in JavaScript</td><td><code>class="card"</code></td><td><code>className="card"</code></td></tr>
<tr><td>Attributes are camelCase</td><td><code>onclick</code>, <code>tabindex</code></td><td><code>onClick</code>, <code>tabIndex</code></td></tr>
<tr><td><code>for</code> on labels</td><td><code>for="email"</code></td><td><code>htmlFor="email"</code></td></tr>
<tr><td>Inline styles are objects</td><td><code>style="color: red"</code></td><td><code>style={{ color: "red" }}</code></td></tr>
<tr><td>Comments</td><td><code>&lt;!-- --&gt;</code></td><td><code>{/* comment */}</code></td></tr>
</table>

<h3>Curly braces: JavaScript inside JSX</h3>
<p>Anything inside <code>{ }</code> is a JavaScript <b>expression</b>: a variable, a calculation or a function call. Statements such as <code>if</code> and <code>for</code> are not allowed inside the braces (World 3 shows the alternatives).</p>
<div data-example="braces"></div>
<div class="tip">Double braces in <code>style={{ color: "red" }}</code> aren't special syntax: the outer braces mean "JavaScript here", and the inner ones are a normal object.</div>

<h3>Fragments</h3>
<p>A component must return a single element. To return several siblings without adding an extra <code>&lt;div&gt;</code>, wrap them in a <b>fragment</b>: <code>&lt;&gt; … &lt;/&gt;</code>.</p>
<div data-example="fragment"></div>

<h2>4. Splitting into files: import and export</h2>
<div data-example="imports"></div>
<ul>
<li><code>export default function Header()</code> makes <code>Header</code> the file's default export. Import it with any name: <code>import Header from "./Header"</code>.</li>
<li>Named exports, <code>export function Price()</code>, are imported with braces using the exact name: <code>import { Price } from "./Price"</code>.</li>
<li>In this playground you can import other files you create, <code>react</code>, and the fake store API <code>shopverse</code> (see <b>Store API</b> in the top bar).</li>
</ul>

<div class="ts-note"><p>In TypeScript mode the files are <code>.tsx</code>. Components work the same; TypeScript adds <b>types</b>. A component's return type is inferred, so you rarely write it.
You can annotate it when you want to: <code>function App(): JSX.Element</code>. Types are removed before the code runs: the playground checks syntax but doesn't report type errors.</p></div>

<h2>5. How the challenges work</h2>
<ul>
<li><b>Editor (left):</b> write your code. Some challenges have several files; switch with the tabs.</li>
<li><b>Preview (right):</b> updates as you type. <b>Target</b> shows what the finished result should look like. The moon icon previews dark mode.</li>
<li><b>Run tests</b> (<kbd>Ctrl</kbd> <kbd>Enter</kbd>): automated tests click buttons, type into fields and read the page, like a real user would. They check <i>behaviour</i>, so any code that behaves correctly passes.</li>
<li><b>Console:</b> <code>console.log</code> output from your app appears in the Console tab below the editor.</li>
<li>Easy 10 XP, Medium 20, Hard 35, Boss 60. A hint halves the XP; showing the solution gives 0.</li>
<li>After solving, <b>read the other solutions</b>. Seeing several ways to write the same component is the fastest way to get fluent.</li>
</ul>
`;
