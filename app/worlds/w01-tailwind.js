RQ.world({
  id: 1,
  title: "Tailwind CSS Essentials",
  icon: "palette",
  tagline: "Style components with utility classes: spacing, colour, type, flex, grid, states, dark mode and responsive design.",
  keywords: ["p-4", "text-xl", "bg-blue-600", "flex", "grid", "hover:", "md:", "dark:", "group", "w-[37px]"],
  lesson: `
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
`,
  examples: {
    first: `export default function App() {
  return (
    <div className="p-6">
      <div className="max-w-sm rounded-xl bg-white p-6 shadow-md ring-1 ring-slate-200">
        <p className="text-sm font-medium text-blue-600">New arrival</p>
        <h2 className="mt-1 text-xl font-bold text-slate-900">AirBuds Wireless</h2>
        <p className="mt-2 text-slate-500">Noise cancelling earbuds with 24h battery.</p>
      </div>
    </div>
  );
}`,
    type: `export default function App() {
  return (
    <div className="space-y-2 p-6">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">ShopVerse Sale</h1>
      <p className="text-lg text-slate-500">Up to 30% off audio and accessories.</p>
      <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">Ends Sunday</p>
      <p className="inline-block rounded bg-blue-600/10 px-2 py-1 text-blue-700">10% transparent blue background</p>
    </div>
  );
}`,
    flex: `export default function App() {
  return (
    <header className="flex items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
      <span className="text-lg font-bold">ShopVerse</span>
      <input className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5" placeholder="Search" />
      <nav className="flex gap-4 text-sm text-slate-600">
        <a href="#">Deals</a>
        <a href="#">Cart</a>
      </nav>
    </header>
  );
}`,
    grid: `export default function App() {
  return (
    <div className="grid grid-cols-3 gap-4 p-6">
      <div className="col-span-2 rounded-lg bg-blue-100 p-4">col-span-2</div>
      <div className="rounded-lg bg-slate-100 p-4">1</div>
      <div className="rounded-lg bg-slate-100 p-4">2</div>
      <div className="rounded-lg bg-slate-100 p-4">3</div>
      <div className="rounded-lg bg-slate-100 p-4">4</div>
    </div>
  );
}`,
    states: `export default function App() {
  return (
    <div className="flex gap-3 p-6">
      <button className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-300 active:scale-95">
        Add to cart
      </button>
      <button disabled className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white disabled:cursor-not-allowed disabled:opacity-50">
        Sold out
      </button>
      <a href="#" className="group flex items-center gap-1 rounded-lg px-3 py-2 hover:bg-slate-100">
        <span>Details</span>
        <span className="transition group-hover:translate-x-1">&rarr;</span>
      </a>
    </div>
  );
}`,
    dark: `export default function App() {
  return (
    <div className="min-h-40 bg-slate-100 p-6 dark:bg-slate-900">
      <div className="rounded-xl bg-white p-5 text-slate-900 shadow dark:bg-slate-800 dark:text-white">
        <h2 className="font-semibold">Order #1001</h2>
        <p className="text-slate-500 dark:text-slate-400">Delivered on 28 Nov</p>
      </div>
    </div>
  );
}`,
    conditional: `const isSale = true;
const status = "warning";
const tone = { ok: "bg-green-100 text-green-800", warning: "bg-amber-100 text-amber-800" };

export default function App() {
  return (
    <div className="space-y-3 p-6">
      <p className={\`text-lg font-semibold \${isSale ? "text-red-600" : "text-slate-900"}\`}>
        $89.00
      </p>
      <p className={["rounded-full px-3 py-1 text-sm", tone[status]].join(" ")}>
        Only 3 left
      </p>
    </div>
  );
}`,
  },
  challenges: [
    {
      id: "w1-01",
      title: "A badge",
      difficulty: 1,
      prompt: `<p>Style the <b>New arrival</b> badge with these classes: <code>bg-blue-600</code>, <code>text-white</code>, <code>px-3</code>, <code>py-1</code> and <code>rounded-full</code>.</p>`,
      hint: "Put all five classes in one <code>className</code> string, separated by spaces.",
      files: {
        "App.jsx": `export default function App() {
  return (
    <div className="p-6">
      <span>New arrival</span>
    </div>
  );
}
`,
      },
      tests: `
test("uses className, so React logs no warnings", () => {
  render(<App />);
  expect(logs.filter((l) => l.level === "error").map((l) => l.text).join(" ")).toBe("");
});
test("the badge has a blue background and white text", () => {
  render(<App />);
  expect(screen.getByText("New arrival")).toHaveClass("bg-blue-600", "text-white");
});
test("the badge has horizontal and vertical padding", () => {
  render(<App />);
  expect(screen.getByText("New arrival")).toHaveClass("px-3", "py-1");
});
test("the badge is pill-shaped", () => {
  render(<App />);
  expect(screen.getByText("New arrival")).toHaveClass("rounded-full");
});`,
      solutions: [
        {
          files: {
            "App.jsx": `export default function App() {
  return (
    <div className="p-6">
      <span className="rounded-full bg-blue-600 px-3 py-1 text-white">New arrival</span>
    </div>
  );
}
`,
          },
          note: "Class order doesn't matter. Many teams sort them (layout, spacing, colour) to make them easier to scan; the official Prettier plugin does this automatically.",
        },
      ],
      traps: [{ files: { "App.jsx": `export default function App() {\n  return <span class="rounded-full bg-blue-600 px-3 py-1 text-white">New arrival</span>;\n}\n` } }],
    },
    {
      id: "w1-02",
      title: "Sale headline",
      difficulty: 1,
      prompt: `<p>Style the sale banner:</p>
<ul>
<li>The <code>&lt;h1&gt;</code> <b>ShopVerse Sale</b>: <code>text-3xl</code>, <code>font-bold</code>, <code>tracking-tight</code>.</li>
<li>The paragraph <b>Up to 30% off audio</b>: <code>text-lg</code> and <code>text-slate-500</code>.</li>
</ul>`,
      files: {
        "App.jsx": `export default function App() {
  return (
    <div className="p-6">
      <h1>ShopVerse Sale</h1>
      <p>Up to 30% off audio</p>
    </div>
  );
}
`,
      },
      tests: `
test("the heading is large, bold and tight", () => {
  render(<App />);
  expect(screen.getByRole("heading", { level: 1, name: "ShopVerse Sale" })).toHaveClass("text-3xl", "font-bold", "tracking-tight");
});
test("the paragraph is larger and grey", () => {
  render(<App />);
  expect(screen.getByText("Up to 30% off audio")).toHaveClass("text-lg", "text-slate-500");
});`,
      solutions: [
        {
          files: {
            "App.jsx": `export default function App() {
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold tracking-tight">ShopVerse Sale</h1>
      <p className="text-lg text-slate-500">Up to 30% off audio</p>
    </div>
  );
}
`,
          },
        },
      ],
    },
    {
      id: "w1-03",
      title: "Card surface",
      difficulty: 1,
      prompt: `<p>Turn the <code>&lt;article&gt;</code> into a card with <code>rounded-xl</code>, <code>border</code>, <code>border-slate-200</code>, <code>shadow-md</code> and padding <code>p-6</code>. Also limit its width with <code>max-w-sm</code>.</p>`,
      files: {
        "App.jsx": `export default function App() {
  return (
    <div className="p-6">
      <article>
        <h2 className="text-lg font-semibold">Espresso Machine</h2>
        <p className="text-slate-500">15-bar pump, steam wand.</p>
      </article>
    </div>
  );
}
`,
      },
      tests: `
test("the card has a rounded border", () => {
  render(<App />);
  expect(screen.getByRole("article")).toHaveClass("rounded-xl", "border", "border-slate-200");
});
test("the card has a shadow and padding", () => {
  render(<App />);
  expect(screen.getByRole("article")).toHaveClass("shadow-md", "p-6");
});
test("the card has a maximum width", () => {
  render(<App />);
  expect(screen.getByRole("article")).toHaveClass("max-w-sm");
});`,
      solutions: [
        {
          files: {
            "App.jsx": `export default function App() {
  return (
    <div className="p-6">
      <article className="max-w-sm rounded-xl border border-slate-200 p-6 shadow-md">
        <h2 className="text-lg font-semibold">Espresso Machine</h2>
        <p className="text-slate-500">15-bar pump, steam wand.</p>
      </article>
    </div>
  );
}
`,
          },
        },
      ],
    },
    {
      id: "w1-04",
      title: "Header bar with flexbox",
      difficulty: 2,
      prompt: `<p>Lay out the store header in one row:</p>
<ul>
<li>The <code>&lt;header&gt;</code> needs <code>flex</code>, <code>items-center</code> and <code>justify-between</code>, so the logo sits on the left and the navigation on the right.</li>
<li>The <code>&lt;nav&gt;</code> needs <code>flex</code> plus any <code>gap-</code> class (for example <code>gap-4</code>) to space the links.</li>
</ul>`,
      hint: "<code>justify-between</code> pushes the first and last children to the edges.",
      files: {
        "App.jsx": `export default function App() {
  return (
    <header className="border-b border-slate-200 px-6 py-4">
      <span className="text-lg font-bold">ShopVerse</span>
      <nav>
        <a href="#deals">Deals</a>
        <a href="#orders">Orders</a>
        <a href="#cart">Cart</a>
      </nav>
    </header>
  );
}
`,
      },
      tests: `
test("the header is a flex row with centred items", () => {
  render(<App />);
  expect(screen.getByRole("banner")).toHaveClass("flex", "items-center");
});
test("logo and navigation are pushed apart", () => {
  render(<App />);
  expect(screen.getByRole("banner")).toHaveClass("justify-between");
});
test("the navigation is a flex row with a gap", () => {
  render(<App />);
  const nav = screen.getByRole("navigation");
  expect(nav).toHaveClass("flex");
  expect(nav.className).toMatch(/(^|\\s)gap-\\d+(\\.\\d+)?(\\s|$)/);
});`,
      solutions: [
        {
          files: {
            "App.jsx": `export default function App() {
  return (
    <header className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
      <span className="text-lg font-bold">ShopVerse</span>
      <nav className="flex gap-4">
        <a href="#deals">Deals</a>
        <a href="#orders">Orders</a>
        <a href="#cart">Cart</a>
      </nav>
    </header>
  );
}
`,
          },
          note: "<code>gap</code> is the modern way to space flex and grid children. Older code uses margins on every child (<code>space-x-4</code> does that for you).",
        },
      ],
      traps: [{ files: { "App.jsx": `export default function App() {\n  return (\n    <header className="flex items-center justify-between px-6 py-4">\n      <span>ShopVerse</span>\n      <nav className="space-x-4">\n        <a href="#deals">Deals</a>\n        <a href="#orders">Orders</a>\n        <a href="#cart">Cart</a>\n      </nav>\n    </header>\n  );\n}\n` } }],
    },
    {
      id: "w1-05",
      title: "Responsive product grid",
      difficulty: 2,
      prompt: `<p>Make the product list a responsive grid: <b>1 column</b> on phones, <b>2</b> from the <code>sm</code> breakpoint and <b>4</b> from <code>lg</code>, with <code>gap-4</code> between items.</p>
<p>Exact classes on the <code>&lt;ul&gt;</code>: <code>grid</code>, <code>grid-cols-1</code>, <code>sm:grid-cols-2</code>, <code>lg:grid-cols-4</code>, <code>gap-4</code>.</p>
<p>Drag the preview narrower and wider (or resize the window) to watch it change.</p>`,
      hint: "Mobile first: the unprefixed <code>grid-cols-1</code> is the phone layout; prefixes override it from a width upwards.",
      files: {
        "App.jsx": `const names = ["Nova X1", "AeroBook 14", "AirBuds", "Yoga Mat"];

export default function App() {
  return (
    <ul className="p-6">
      <li className="rounded-lg bg-slate-100 p-4">{names[0]}</li>
      <li className="rounded-lg bg-slate-100 p-4">{names[1]}</li>
      <li className="rounded-lg bg-slate-100 p-4">{names[2]}</li>
      <li className="rounded-lg bg-slate-100 p-4">{names[3]}</li>
    </ul>
  );
}
`,
      },
      tests: `
test("the list is a grid with a gap", () => {
  render(<App />);
  expect(screen.getByRole("list")).toHaveClass("grid", "gap-4");
});
test("one column on phones", () => {
  render(<App />);
  expect(screen.getByRole("list")).toHaveClass("grid-cols-1");
});
test("two columns from sm, four from lg", () => {
  render(<App />);
  expect(screen.getByRole("list")).toHaveClass("sm:grid-cols-2", "lg:grid-cols-4");
});`,
      solutions: [
        {
          files: {
            "App.jsx": `const names = ["Nova X1", "AeroBook 14", "AirBuds", "Yoga Mat"];

export default function App() {
  return (
    <ul className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2 lg:grid-cols-4">
      <li className="rounded-lg bg-slate-100 p-4">{names[0]}</li>
      <li className="rounded-lg bg-slate-100 p-4">{names[1]}</li>
      <li className="rounded-lg bg-slate-100 p-4">{names[2]}</li>
      <li className="rounded-lg bg-slate-100 p-4">{names[3]}</li>
    </ul>
  );
}
`,
          },
          note: "World 3 replaces the four repeated <code>&lt;li&gt;</code> elements with <code>names.map(...)</code>.",
        },
      ],
      traps: [{ files: { "App.jsx": `export default function App() {\n  return (\n    <ul className="grid grid-cols-4 gap-4 sm:grid-cols-2 lg:grid-cols-1">\n      <li>Nova X1</li>\n    </ul>\n  );\n}\n` } }],
    },
    {
      id: "w1-06",
      title: "Button states",
      difficulty: 2,
      prompt: `<p>Style both buttons the same way so they react to the user:</p>
<ul>
<li>Base: <code>bg-blue-600</code>, <code>text-white</code>, <code>rounded-lg</code>, <code>px-4</code>, <code>py-2</code></li>
<li>Hover: <code>hover:bg-blue-700</code></li>
<li>Keyboard focus: <code>focus:ring-2</code></li>
<li>Disabled: <code>disabled:opacity-50</code></li>
</ul>
<p>Also make the <b>Sold out</b> button actually disabled (the <code>disabled</code> attribute), so it can't be clicked.</p>`,
      hint: ["State variants are just prefixes: <code>hover:bg-blue-700</code>.", "In JSX, <code>&lt;button disabled&gt;</code> is the same as <code>disabled={true}</code>."],
      files: {
        "App.jsx": `export default function App() {
  return (
    <div className="flex gap-3 p-6">
      <button>Add to cart</button>
      <button>Sold out</button>
    </div>
  );
}
`,
      },
      tests: `
const base = ["bg-blue-600", "text-white", "rounded-lg", "px-4", "py-2"];
const states = ["hover:bg-blue-700", "focus:ring-2", "disabled:opacity-50"];
test("Add to cart has the base and state classes", () => {
  render(<App />);
  expect(screen.getByRole("button", { name: "Add to cart" })).toHaveClass(...base, ...states);
});
test("Sold out has the base and state classes", () => {
  render(<App />);
  expect(screen.getByRole("button", { name: "Sold out" })).toHaveClass(...base, ...states);
});
test("Sold out is disabled, Add to cart is not", () => {
  render(<App />);
  expect(screen.getByRole("button", { name: "Sold out" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "Add to cart" })).toBeEnabled();
});`,
      solutions: [
        {
          files: {
            "App.jsx": `export default function App() {
  return (
    <div className="flex gap-3 p-6">
      <button className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 focus:ring-2 disabled:opacity-50">
        Add to cart
      </button>
      <button disabled className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 focus:ring-2 disabled:opacity-50">
        Sold out
      </button>
    </div>
  );
}
`,
          },
        },
        {
          label: "share the class string",
          files: {
            "App.jsx": `const button = "rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 focus:ring-2 disabled:opacity-50";

export default function App() {
  return (
    <div className="flex gap-3 p-6">
      <button className={button}>Add to cart</button>
      <button className={button} disabled>Sold out</button>
    </div>
  );
}
`,
          },
          note: "A constant avoids copy-paste. The even better version is a <code>&lt;Button&gt;</code> component, which you'll write in World 2.",
        },
      ],
      traps: [{ files: { "App.jsx": `const b = "rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 focus:ring-2 disabled:opacity-50";\nexport default function App() {\n  return (\n    <div>\n      <button className={b}>Add to cart</button>\n      <button className={b + " opacity-50"}>Sold out</button>\n    </div>\n  );\n}\n` } }],
    },
    {
      id: "w1-07",
      title: "Dark mode card",
      difficulty: 2,
      prompt: `<p>Make the order card readable in both themes:</p>
<ul>
<li>The <code>&lt;article&gt;</code>: <code>bg-white</code> and <code>text-slate-900</code> normally; <code>dark:bg-slate-800</code> and <code>dark:text-white</code> in dark mode.</li>
<li>The date paragraph <b>Delivered on 28 Nov</b>: <code>text-slate-500</code>, and <code>dark:text-slate-400</code> in dark mode.</li>
</ul>
<p>Use the moon button above the preview to check both.</p>`,
      files: {
        "App.jsx": `export default function App() {
  return (
    <div className="min-h-40 bg-slate-100 p-6 dark:bg-slate-900">
      <article className="rounded-xl p-5 shadow">
        <h2 className="font-semibold">Order #1001</h2>
        <p>Delivered on 28 Nov</p>
      </article>
    </div>
  );
}
`,
      },
      tests: `
test("light colours on the card", () => {
  render(<App />);
  expect(screen.getByRole("article")).toHaveClass("bg-white", "text-slate-900");
});
test("dark colours on the card", () => {
  render(<App />);
  expect(screen.getByRole("article")).toHaveClass("dark:bg-slate-800", "dark:text-white");
});
test("the date is grey in both themes", () => {
  render(<App />);
  expect(screen.getByText("Delivered on 28 Nov")).toHaveClass("text-slate-500", "dark:text-slate-400");
});`,
      solutions: [
        {
          files: {
            "App.jsx": `export default function App() {
  return (
    <div className="min-h-40 bg-slate-100 p-6 dark:bg-slate-900">
      <article className="rounded-xl bg-white p-5 text-slate-900 shadow dark:bg-slate-800 dark:text-white">
        <h2 className="font-semibold">Order #1001</h2>
        <p className="text-slate-500 dark:text-slate-400">Delivered on 28 Nov</p>
      </article>
    </div>
  );
}
`,
          },
          note: "By default Tailwind's <code>dark:</code> follows the operating system setting. This playground (and many real apps with a theme toggle) switch it with a <code>dark</code> class on <code>&lt;html&gt;</code> instead.",
        },
      ],
    },
    {
      id: "w1-08",
      title: "Stock badge with conditional classes",
      difficulty: 3,
      prompt: `<p>Write the exported <code>StockBadge</code> component. It receives a number <code>stock</code> (read it with <code>function StockBadge({ stock })</code>) and renders a <code>&lt;span&gt;</code>:</p>
<table>
<tr><th>stock</th><th>text</th><th>colour classes</th></tr>
<tr><td>0</td><td><b>Sold out</b></td><td><code>bg-red-100 text-red-700</code></td></tr>
<tr><td>1 to 9</td><td><b>Only N left</b> (for example "Only 3 left")</td><td><code>bg-amber-100 text-amber-800</code></td></tr>
<tr><td>10 or more</td><td><b>In stock</b></td><td><code>bg-green-100 text-green-700</code></td></tr>
</table>
<p>Every badge also has <code>rounded-full px-2 text-xs</code>.</p>`,
      hint: [
        "Compute <code>text</code> and <code>tone</code> with <code>if</code> statements before the <code>return</code>.",
        "Then: <code>className={\`rounded-full px-2 text-xs \${tone}\`}</code>.",
      ],
      files: {
        "App.jsx": `export function StockBadge({ stock }) {
  return <span>In stock</span>;
}

export default function App() {
  return (
    <div className="flex gap-2 p-6">
      <StockBadge stock={0} />
      <StockBadge stock={3} />
      <StockBadge stock={42} />
    </div>
  );
}
`,
      },
      tests: `
import { StockBadge } from "./App";
const base = ["rounded-full", "px-2", "text-xs"];
test("0 is Sold out in red", () => {
  render(<StockBadge stock={0} />);
  expect(screen.getByText("Sold out")).toHaveClass(...base, "bg-red-100", "text-red-700");
});
test("3 is Only 3 left in amber", () => {
  render(<StockBadge stock={3} />);
  expect(screen.getByText("Only 3 left")).toHaveClass(...base, "bg-amber-100", "text-amber-800");
});
test("9 is still low stock", () => {
  render(<StockBadge stock={9} />);
  expect(screen.getByText("Only 9 left")).toHaveClass("bg-amber-100");
});
test("10 and more is In stock in green", () => {
  render(<StockBadge stock={10} />);
  expect(screen.getByText("In stock")).toHaveClass(...base, "bg-green-100", "text-green-700");
});
test("only one colour at a time", () => {
  render(<StockBadge stock={0} />);
  expect(screen.getByText("Sold out")).not.toHaveClass("bg-green-100");
  expect(screen.getByText("Sold out")).not.toHaveClass("bg-amber-100");
});`,
      solutions: [
        {
          label: "if statements + template string",
          files: {
            "App.jsx": `export function StockBadge({ stock }) {
  let text = "In stock";
  let tone = "bg-green-100 text-green-700";
  if (stock === 0) {
    text = "Sold out";
    tone = "bg-red-100 text-red-700";
  } else if (stock < 10) {
    text = \`Only \${stock} left\`;
    tone = "bg-amber-100 text-amber-800";
  }
  return <span className={\`rounded-full px-2 text-xs \${tone}\`}>{text}</span>;
}

export default function App() {
  return (
    <div className="flex gap-2 p-6">
      <StockBadge stock={0} />
      <StockBadge stock={3} />
      <StockBadge stock={42} />
    </div>
  );
}
`,
          },
        },
        {
          label: "lookup object",
          files: {
            "App.jsx": `const TONES = {
  out: "bg-red-100 text-red-700",
  low: "bg-amber-100 text-amber-800",
  ok: "bg-green-100 text-green-700",
};

export function StockBadge({ stock }) {
  const level = stock === 0 ? "out" : stock < 10 ? "low" : "ok";
  const text = { out: "Sold out", low: \`Only \${stock} left\`, ok: "In stock" }[level];
  return <span className={["rounded-full px-2 text-xs", TONES[level]].join(" ")}>{text}</span>;
}

export default function App() {
  return (
    <div className="flex gap-2 p-6">
      <StockBadge stock={0} />
      <StockBadge stock={3} />
      <StockBadge stock={42} />
    </div>
  );
}
`,
          },
          note: "Full class names live in one object, which Tailwind can find, and the component only picks a key. This scales well when there are many variants.",
        },
      ],
      explain: "A tempting shortcut is <code>\`bg-\${colour}-100\`</code>. It would pass these tests (they only read class names), but in a real app the colours would be missing: Tailwind never sees the complete class name in your code, so it never generates the CSS.",
    },
    {
      id: "w1-09",
      title: "BOSS: Responsive product card",
      difficulty: 4,
      prompt: `<p>Build the exported <code>ProductCard</code> (it receives <code>{ product }</code>) for the shop listing. Required classes:</p>
<ul>
<li><code>&lt;article&gt;</code>: <code>group</code>, <code>flex</code>, <code>flex-col</code>, <code>sm:flex-row</code>, <code>gap-4</code>, <code>rounded-xl</code>, <code>border</code>, <code>p-4</code> (stacked on phones, side by side from <code>sm</code>).</li>
<li>An image placeholder <code>&lt;div&gt;</code> with <code>data-testid="image"</code> and <code>aspect-square</code>, <code>w-full</code>, <code>sm:w-32</code>, <code>rounded-lg</code>, <code>bg-slate-100</code>.</li>
<li>An <code>&lt;h3&gt;</code> with the name and <code>font-semibold</code> plus <code>group-hover:text-blue-600</code> (the title turns blue when the whole card is hovered).</li>
<li>The price as <b>$99.00</b> in a <code>&lt;p&gt;</code> with <code>text-lg</code> and <code>font-bold</code>.</li>
<li>A button <b>Add to cart</b> with <code>w-full</code> and <code>sm:w-auto</code>.</li>
</ul>`,
      hint: ["Wrap the name, price and button in their own <code>&lt;div&gt;</code> next to the image.", "Price: <code>${product.price.toFixed(2)}</code>."],
      files: {
        "App.jsx": `export const product = { id: 8, name: "AirBuds Wireless", price: 99 };

export function ProductCard({ product }) {
  return (
    <article>
      <h3>{product.name}</h3>
    </article>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <ProductCard product={product} />
    </div>
  );
}
`,
      },
      tests: `
import { ProductCard } from "./App";
const p = { id: 4, name: "AeroBook 14", price: 1199.5 };
test("the card is a group that stacks on phones and sits in a row from sm", () => {
  render(<ProductCard product={p} />);
  expect(screen.getByRole("article")).toHaveClass("group", "flex", "flex-col", "sm:flex-row", "gap-4", "rounded-xl", "border", "p-4");
});
test("square image placeholder", () => {
  render(<ProductCard product={p} />);
  expect(screen.getByTestId("image")).toHaveClass("aspect-square", "w-full", "sm:w-32", "rounded-lg", "bg-slate-100");
});
test("title turns blue when the card is hovered", () => {
  render(<ProductCard product={p} />);
  expect(screen.getByRole("heading", { level: 3, name: "AeroBook 14" })).toHaveClass("font-semibold", "group-hover:text-blue-600");
});
test("bold price with two decimals", () => {
  render(<ProductCard product={p} />);
  expect(screen.getByText("$1199.50")).toHaveClass("text-lg", "font-bold");
});
test("full-width button on phones", () => {
  render(<ProductCard product={p} />);
  expect(screen.getByRole("button", { name: "Add to cart" })).toHaveClass("w-full", "sm:w-auto");
});
test("App shows the AirBuds card", () => {
  render(<App />);
  expect(screen.getByRole("heading", { name: "AirBuds Wireless" })).toBeInTheDocument();
  expect(screen.getByText("$99.00")).toBeInTheDocument();
});`,
      solutions: [
        {
          files: {
            "App.jsx": `export const product = { id: 8, name: "AirBuds Wireless", price: 99 };

export function ProductCard({ product }) {
  return (
    <article className="group flex max-w-xl flex-col gap-4 rounded-xl border border-slate-200 p-4 hover:shadow-md sm:flex-row">
      <div data-testid="image" className="aspect-square w-full rounded-lg bg-slate-100 sm:w-32" />
      <div className="flex flex-1 flex-col gap-2">
        <h3 className="font-semibold group-hover:text-blue-600">{product.name}</h3>
        <p className="text-lg font-bold">\${product.price.toFixed(2)}</p>
        <button className="mt-auto w-full rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 sm:w-auto sm:self-start">
          Add to cart
        </button>
      </div>
    </article>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <ProductCard product={product} />
    </div>
  );
}
`,
          },
          note: "<code>mt-auto</code> pushes the button to the bottom of its column, and <code>sm:self-start</code> stops it stretching once the layout becomes a row.",
        },
      ],
    },
  ],
});
