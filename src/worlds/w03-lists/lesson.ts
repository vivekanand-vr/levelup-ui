export const lesson: string = `
<p>A store is mostly lists: products, reviews, cart lines, orders. And most of the UI depends on conditions: is it in stock, is the cart empty, is the order shipped?
This world covers both.</p>

<h2>1. Rendering a list with map</h2>
<p>JSX can render an <b>array of elements</b>. The usual way to get one is <code>array.map()</code>: turn each data item into a piece of JSX.</p>
<div data-example="basic"></div>
<ul>
<li><code>products.map((p) =&gt; &lt;li key={p.id}&gt;{p.name}&lt;/li&gt;)</code> returns a new array of <code>&lt;li&gt;</code> elements, and React renders them in order.</li>
<li>Use parentheses after the arrow, <code>(p) =&gt; ( … )</code>, to return JSX that spans several lines. With curly braces you need an explicit <code>return</code>.</li>
</ul>
<div class="warn">A very common slip: <code>items.map((p) =&gt; { &lt;li&gt;{p.name}&lt;/li&gt; })</code> renders nothing, because curly braces start a function body and nothing is returned.</div>

<h2>2. Keys</h2>
<p>Every element in a list needs a <code>key</code> prop. React uses keys to match items between renders: which one is new, which moved, which was removed.
Without keys, React prints a warning in the console: <i>Each child in a list should have a unique "key" prop.</i></p>
<div data-example="missingKey"></div>
<table>
<tr><th>Rule</th><th>Why</th></tr>
<tr><td>Unique among siblings</td><td>Two items with the same key confuse React. Keys only need to be unique inside one list, not in the whole app.</td></tr>
<tr><td>Stable: the same item keeps the same key</td><td>Take it from your data: <code>product.id</code>, an email, a SKU.</td></tr>
<tr><td>Not <code>Math.random()</code></td><td>A new key on every render makes React destroy and recreate every item, losing their state (and focus).</td></tr>
<tr><td>Array index only for lists that never reorder</td><td>If items are inserted, removed or sorted, index keys attach state to the wrong item.</td></tr>
<tr><td>The key goes on the outermost element returned by <code>map</code></td><td>Not on an element inside it.</td></tr>
</table>
<p>Here is the index-key bug in action. Type a note next to the first product in both lists, then press <b>Reverse</b>. On the left the note jumps to another product, because React matched items by position:</p>
<div data-example="keyBug"></div>
<div class="info">The example uses <code>useState</code> to remember the order and <code>onClick</code> to change it. Both are covered properly in World 4.</div>

<h2>3. Filter, sort and slice before you render</h2>
<p>Prepare the data with normal array methods, then map over the result. React doesn't need special syntax for this.</p>
<div data-example="filterSort"></div>
<div class="warn"><b>Don't mutate props.</b> <code>items.sort()</code> sorts the array <i>in place</i>, changing data that belongs to someone else (and throwing an error if it's frozen).
Copy first: <code>[...items].sort(…)</code>, <code>items.slice().sort(…)</code>, or the newer <code>items.toSorted(…)</code>. <code>filter</code>, <code>map</code> and <code>slice</code> already return new arrays.</div>

<h2>4. Conditional rendering</h2>
<p>There's no <code>v-if</code> or <code>*ngIf</code>: you use JavaScript. Pick the tool that reads best:</p>
<table>
<tr><th>Pattern</th><th>Use it when</th><th>Example</th></tr>
<tr><td><code>if</code> + early <code>return</code></td><td>Whole different output (loading, empty, error)</td><td><code>if (!items.length) return &lt;p&gt;Empty&lt;/p&gt;;</code></td></tr>
<tr><td>Ternary <code>? :</code></td><td>Either A or B, inline</td><td><code>{inStock ? "In stock" : "Sold out"}</code></td></tr>
<tr><td><code>&amp;&amp;</code></td><td>Show something or nothing</td><td><code>{onSale &amp;&amp; &lt;Badge /&gt;}</code></td></tr>
<tr><td><code>return null</code></td><td>The component should render nothing at all</td><td><code>if (!visible) return null;</code></td></tr>
<tr><td>Object map / <code>switch</code></td><td>Many variants (status, size, type)</td><td><code>const styles = { shipped: "…", delivered: "…" }</code></td></tr>
</table>
<div data-example="conditional"></div>

<h3>The 0 &amp;&amp; trap</h3>
<p><code>&amp;&amp;</code> returns its left side when that side is falsy. React skips <code>false</code>, <code>null</code> and <code>undefined</code>, but it <b>renders numbers</b>, including <code>0</code>.
So <code>{count &amp;&amp; &lt;Badge /&gt;}</code> shows a stray <b>0</b> when the count is zero.</p>
<div data-example="zeroTrap"></div>
<div class="tip">Make the left side a real boolean: <code>{count &gt; 0 &amp;&amp; …}</code>, or use a ternary: <code>{count ? … : null}</code>.</div>

<h3>Variant maps</h3>
<p>When a value can be one of several cases, a lookup object is often clearer than a chain of ternaries:</p>
<div data-example="variants"></div>

<h2>5. Nested lists and keyed fragments</h2>
<p>Lists can contain lists: group the data first, then map twice. When one item renders several siblings without a wrapper, use <code>&lt;Fragment key={…}&gt;</code>: the short <code>&lt;&gt;</code> syntax can't take a key.</p>
<div data-example="nested"></div>

<div class="ts-note"><p>Describe your data once and reuse the type: <code>type Product = { id: number; name: string; price: number }</code>, then type list props as <code>{ items: Product[] }</code>.
For variant maps, a union plus <code>Record</code> makes TypeScript check you covered every case: <code>type Status = "shipped" | "delivered"; const labels: Record&lt;Status, string&gt; = { … }</code>.</p></div>
<div data-example="typed"></div>
`;
