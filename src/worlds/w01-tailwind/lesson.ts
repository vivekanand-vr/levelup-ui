export const lesson: string = `
<p>Every ShopVerse screen needs styling. Instead of writing CSS files, you'll use <b>Tailwind CSS</b>: a big set of small <b>utility classes</b>, each doing one thing, that you combine directly in <code>className</code>.</p>

<h2>1. The utility-first idea</h2>
<div data-example="first"></div>
<ul>
<li><code>p-6</code> adds padding, <code>rounded-xl</code> rounds the corners, <code>bg-white</code> sets the background, and so on. One class, one job.</li>
<li>No naming things (<code>.product-card-wrapper</code>), no switching between files, and no dead CSS: if a class isn't in your code, it isn't in the stylesheet.</li>
<li>Long class lists are normal. When the same group repeats, you <b>extract a component</b> (World 2), not a CSS class.</li>
</ul>
<div class="info"><b>Tailwind v4</b> (the version used here) needs no config file. In a real project you add one line to your CSS, <code>@import "tailwindcss";</code>, and the build tool generates only the classes your code uses. In this playground the preview does that for you live.</div>

<h2>2. Spacing and sizing</h2>
<p>Tailwind uses a spacing scale where <b>1 unit = 0.25rem = 4px</b>: <code>p-1</code> is 4px, <code>p-4</code> is 16px, <code>p-8</code> is 32px.</p>
<table>
<tr><th>Prefix</th><th>Meaning</th><th>Examples</th></tr>
<tr><td><code>p-</code> <code>px-</code> <code>py-</code> <code>pt-</code> …</td><td>padding (all, left+right, top+bottom, top…)</td><td><code>p-4</code> <code>px-3 py-1</code></td></tr>
<tr><td><code>m-</code> <code>mx-auto</code> <code>mt-</code> …</td><td>margin (<code>mx-auto</code> centres a block)</td><td><code>mt-2</code> <code>mx-auto</code></td></tr>
<tr><td><code>gap-</code> <code>space-y-</code></td><td>space between children</td><td><code>gap-4</code> <code>space-y-2</code></td></tr>
<tr><td><code>w-</code> <code>h-</code> <code>size-</code></td><td>width, height, both</td><td><code>w-64</code> <code>w-full</code> <code>h-10</code> <code>size-8</code></td></tr>
<tr><td><code>max-w-</code> <code>min-h-</code></td><td>limits</td><td><code>max-w-sm</code> <code>min-h-screen</code></td></tr>
</table>

<h2>3. Typography and colour</h2>
<div data-example="type"></div>
<ul>
<li>Sizes: <code>text-xs</code>, <code>text-sm</code>, <code>text-base</code>, <code>text-lg</code>, <code>text-xl</code>, <code>text-2xl</code> … <code>text-9xl</code>.</li>
<li>Weight: <code>font-normal</code>, <code>font-medium</code>, <code>font-semibold</code>, <code>font-bold</code>. Line height <code>leading-tight</code>, letter spacing <code>tracking-tight</code>.</li>
<li>Colours are <code>{property}-{colour}-{shade}</code>: <code>text-slate-500</code>, <code>bg-blue-600</code>, <code>border-red-200</code>. Shades go from 50 (lightest) to 950 (darkest).</li>
<li>Opacity with a slash: <code>bg-blue-600/50</code> is 50% transparent blue.</li>
</ul>

<h2>4. Borders, corners and shadows</h2>
<p><code>border</code> (1px), <code>border-2</code>, <code>border-slate-200</code>; <code>rounded</code>, <code>rounded-lg</code>, <code>rounded-xl</code>, <code>rounded-full</code>; <code>shadow-sm</code>, <code>shadow-md</code>, <code>shadow-lg</code>. You saw them all in the card above.</p>

<h2>5. Layout: flexbox and grid</h2>
<div data-example="flex"></div>
<ul>
<li><code>flex</code> puts children in a row. <code>flex-col</code> makes it a column.</li>
<li><code>items-center</code> aligns them vertically, <code>justify-between</code> pushes them to the edges, <code>gap-4</code> spaces them.</li>
<li><code>flex-1</code> lets a child grow to fill the free space.</li>
</ul>
<div data-example="grid"></div>
<p><code>grid grid-cols-3</code> makes three equal columns. <code>col-span-2</code> lets an item cover two of them.</p>

<h2>6. Responsive design: mobile first</h2>
<p>Prefixes apply a class <b>from a screen width upwards</b>: <code>sm:</code> ≥ 640px, <code>md:</code> ≥ 768px, <code>lg:</code> ≥ 1024px, <code>xl:</code> ≥ 1280px.
So <code>grid-cols-1 md:grid-cols-3</code> means "one column on phones, three from tablets up". Write the mobile style first, then add prefixes for bigger screens.</p>
<div class="warn"><code>sm:</code> does <b>not</b> mean "on small screens". Unprefixed classes are the small-screen style; <code>sm:</code> starts at 640px.</div>

<h2>7. States: hover, focus, active, disabled</h2>
<div data-example="states"></div>
<p>Any utility can be prefixed with a state: <code>hover:bg-blue-700</code>, <code>focus:ring-2</code>, <code>active:scale-95</code>, <code>disabled:opacity-50</code>. Combine them freely: <code>md:hover:underline</code>.</p>
<p><b>group</b> and <b>peer</b> style an element based on another one: put <code>group</code> on a parent, then <code>group-hover:text-blue-600</code> on a child changes the child when the <i>parent</i> is hovered.</p>

<h2>8. Dark mode</h2>
<p><code>dark:</code> applies a class when dark mode is on: <code>bg-white dark:bg-slate-800</code>. In this playground, the moon button above the preview turns on dark mode by adding <code>class="dark"</code> to the page. Try it on this example.</p>
<div data-example="dark"></div>

<h2>9. Arbitrary values</h2>
<p>When the scale doesn't have what you need, use square brackets: <code>w-[37px]</code>, <code>bg-[#1da1f2]</code>, <code>grid-cols-[200px_1fr]</code> (underscores stand for spaces). Use them sparingly: the scale keeps designs consistent.</p>

<h2>10. Conditional classes in React</h2>
<div data-example="conditional"></div>
<p>Build the class string with normal JavaScript: a template string with a ternary, or an array joined with spaces. Libraries such as <code>clsx</code> do the same thing with a nicer API.</p>
<div class="warn"><b>Never build class names from pieces</b>, like <code>\`bg-\${color}-500\`</code>. Tailwind finds classes by scanning your code for complete names, so <code>bg-red-500</code> is never generated if it only exists after joining strings at runtime. Map values to full class names instead: <code>{ red: "bg-red-500", green: "bg-green-500" }[color]</code>.</div>
<div class="tip">Tailwind's <code>@apply</code> can bundle utilities into a CSS class, but in React the better tool is a <b>component</b>: a <code>&lt;Button&gt;</code> that owns its classes is reusable and keeps styles next to the markup.</div>

<div class="ts-note"><p>Nothing changes for Tailwind in TypeScript: <code>className</code> is a <code>string</code>. A handy pattern is a typed map for variants: <code>const tone: Record&lt;"info" | "danger", string&gt; = { info: "bg-blue-100", danger: "bg-red-100" };</code> TypeScript then rejects a missing or misspelled variant.</p></div>

<h2>How the tests check styling</h2>
<p>The tests run without a real stylesheet, so they can't measure colours. They check that the right <b>class names</b> are present. Each prompt lists the exact classes to use; you may add more for your own taste.</p>
`;
