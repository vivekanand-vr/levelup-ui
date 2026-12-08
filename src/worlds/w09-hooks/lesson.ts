export const lesson: string = `
<p>As ShopVerse grows, the same logic keeps appearing: open/close toggles, quantity pickers, saved preferences, debounced search boxes, data loading.
A <b>custom hook</b> lets you write that logic once and reuse it in any component.</p>

<h2>1. The rules of hooks</h2>
<p>Hooks are the functions whose names start with <code>use</code>: <code>useState</code>, <code>useEffect</code>, <code>useRef</code>, <code>useContext</code> and your own. Two rules keep them working:</p>
<ol>
<li><b>Only call hooks at the top level</b> of a component or custom hook. Never inside <code>if</code>, loops, nested functions, or after an early <code>return</code>.</li>
<li><b>Only call hooks from React functions</b>: components or other custom hooks, not from plain helper functions or event handlers.</li>
</ol>
<p><b>Why?</b> React doesn't know your hooks by name. It remembers them <b>by call order</b>: the first <code>useState</code> call in a component gets slot 1, the second gets slot 2, and so on.
If a condition skips a hook on one render, every later hook shifts into the wrong slot. React detects this and throws "Rendered fewer hooks than expected".</p>
<div class="warn">The classic mistake is an early return before a hook:
<code>if (!show) return null;</code> followed by <code>useState(…)</code>. Move every hook <b>above</b> the first <code>return</code>.</div>
<div class="tip">The ESLint plugin <code>eslint-plugin-react-hooks</code> (included in Vite and Next.js templates) catches rule violations while you type.</div>

<h2>2. Your first custom hook</h2>
<p>A custom hook is just a function that <b>starts with <code>use</code></b> and <b>calls other hooks</b>. Here's the toggle logic every dropdown, modal and accordion needs:</p>
<div data-example="toggle"></div>
<ul>
<li>The name must start with <code>use</code>. That's how React (and the linter) knows the rules of hooks apply inside it.</li>
<li><b>Hooks share logic, not state.</b> Each component that calls <code>useToggle()</code> gets its own independent state, exactly as if it had called <code>useState</code> itself.</li>
<li>A custom hook can return anything: a single value, a tuple (<code>[value, setValue]</code>, like <code>useState</code>), or an object (<code>{ count, increment }</code>).</li>
</ul>

<h3>Tuple or object?</h3>
<table>
<tr><th>Return</th><th>Use when</th><th>Example</th></tr>
<tr><td>Single value</td><td>The hook just computes something</td><td><code>const width = useWindowWidth()</code></td></tr>
<tr><td>Tuple <code>[a, b]</code></td><td>Two values the caller will often rename</td><td><code>const [isOpen, toggleOpen] = useToggle()</code></td></tr>
<tr><td>Object <code>{ … }</code></td><td>Three or more values; callers pick what they need</td><td><code>const { count, increment, reset } = useCounter()</code></td></tr>
</table>

<h2>3. Hooks that remember: useLocalStorage</h2>
<p>A hook can wrap <code>useState</code> and keep it in sync with something outside React. This one saves the value to <code>localStorage</code>, so it survives a page reload:</p>
<div data-example="storage"></div>
<ul>
<li><code>useState(() =&gt; …)</code> with a <b>function</b> runs that function only on the first render (a "lazy initializer"). Reading <code>localStorage</code> is slow-ish, so you don't want it on every render.</li>
<li>An effect writes the value back whenever it changes.</li>
<li><code>JSON.stringify</code> / <code>JSON.parse</code> let it store numbers, booleans, arrays and objects, not just strings.</li>
</ul>

<h2>4. Hooks with timers: useDebounce</h2>
<p>When the user types in a search box, you don't want a network request per keystroke. <b>Debouncing</b> waits until the value has stopped changing for a moment:</p>
<div data-example="debounce"></div>
<p>Each change starts a new timer, and the <b>cleanup function</b> cancels the previous one. Only the last value, after the user pauses, makes it through.</p>
<div class="warn">Forget the cleanup (<code>return () =&gt; clearTimeout(id)</code>) and every keystroke's timer still fires: "a", "ab", "abc"… The debounce does nothing.</div>

<h2>5. Hooks that load data: useFetch</h2>
<p>Loading data needs three pieces of state (data, loading, error) and protection against <b>race conditions</b>: if the user switches from product 1 to product 2 and the slow response for product 1 arrives last, it must be ignored.</p>
<div data-example="fetch"></div>
<ul>
<li>The <code>ignore</code> flag belongs to one run of the effect. When <code>id</code> changes, React runs the cleanup, which flips the old run's flag, so its late response is thrown away.</li>
<li>With the real <code>fetch</code> you can also pass an <code>AbortController</code> signal and call <code>controller.abort()</code> in the cleanup to cancel the request itself.</li>
<li>Libraries like TanStack Query and SWR are production-grade versions of this hook, with caching and retries.</li>
</ul>

<h2>6. Hooks that subscribe: useWindowSize</h2>
<p>To follow something outside React (window size, online status, keyboard), add a listener in an effect and <b>remove it in the cleanup</b>:</p>
<div data-example="windowSize"></div>
<div class="tip">React also has <code>useSyncExternalStore(subscribe, getSnapshot)</code>, a built-in hook designed exactly for subscribing to external sources. It avoids some edge cases with concurrent rendering.</div>

<h2>7. More patterns worth knowing</h2>
<ul>
<li><b>usePrevious(value)</b>: remembers the value from the previous render, using a ref updated in an effect.</li>
<li><b>useOnClickOutside(ref, handler)</b>: closes menus and popovers when you click elsewhere. Listen for <code>mousedown</code> on <code>document</code> and check <code>ref.current.contains(event.target)</code>.</li>
<li><b>useKeyPress(key, handler)</b>: runs a handler when a key such as <code>Escape</code> is pressed.</li>
<li><b>Hooks can call hooks:</b> a <code>useProductSearch(query)</code> can use <code>useDebounce</code> inside it.</li>
</ul>
<div class="info">React 19.2 added <code>useEffectEvent</code>: a way to read the latest props or callbacks inside an effect without adding them to the dependency list. It's handy in hooks that take a <code>handler</code> argument.</div>

<div class="ts-note"><p>Custom hooks are where TypeScript shines. Make reusable hooks <b>generic</b>: <code>function useLocalStorage&lt;T&gt;(key: string, initial: T)</code> means <code>useLocalStorage("cart", [] as number[])</code> returns a <code>number[]</code>.
When you return a tuple, add <code>as const</code>: <code>return [value, toggle] as const;</code>. Without it TypeScript infers <code>(boolean | (() =&gt; void))[]</code> and callers lose the exact types.
In <code>.tsx</code> files, write generic hooks as <code>function</code> declarations: an arrow function like <code>&lt;T&gt;(x: T) =&gt; …</code> looks like a JSX tag to the parser.</p></div>
<div data-example="tsHook"></div>
`;
