RQ.world({
  id: 0,
  title: "Hello, React",
  icon: "atom",
  tagline: "What React is, components, JSX and its rules, and how this playground works.",
  keywords: ["component", "JSX", "export default", "import", "{ }", "className", "style", "<></>"],
  lesson: `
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
`,
  examples: {
    first: `export default function App() {
  return (
    <h1 className="p-6 text-3xl font-bold text-blue-600">
      Welcome to ShopVerse
    </h1>
  );
}`,
    braces: `const product = { name: "AirBuds Wireless", price: 99, stock: 130 };
const discount = 0.1;

export default function App() {
  return (
    <div className="p-6 space-y-1">
      <h2 className="text-xl font-semibold">{product.name}</h2>
      <p>Price: \${product.price}</p>
      <p>With 10% off: \${(product.price * (1 - discount)).toFixed(2)}</p>
      <p style={{ color: product.stock > 0 ? "green" : "red" }}>
        {product.stock} in stock
      </p>
      {/* This is a JSX comment */}
    </div>
  );
}`,
    fragment: `export default function App() {
  return (
    <>
      <h1 className="text-2xl font-bold px-6 pt-6">Today's deals</h1>
      <p className="px-6 text-slate-500">New offers every morning.</p>
    </>
  );
}`,
    imports: {
      norun: true,
      code: `// Header.jsx
export default function Header() {
  return <header>ShopVerse</header>;
}

// Price.jsx
export function Price({ value }) {
  return <span>\${value}</span>;
}

// App.jsx
import Header from "./Header";
import { Price } from "./Price";

export default function App() {
  return (
    <>
      <Header />
      <Price value={99} />
    </>
  );
}`,
    },
  },
  challenges: [
    {
      id: "w0-01",
      title: "Hello, ShopVerse",
      difficulty: 1,
      prompt: `<p>Make <code>App</code> show a main heading (<code>&lt;h1&gt;</code>) with the text <b>Hello, ShopVerse</b>.</p>`,
      hint: "Return <code>&lt;h1&gt;Hello, ShopVerse&lt;/h1&gt;</code> from the component.",
      files: {
        "App.jsx": `export default function App() {
  return <p>Change me</p>;
}
`,
      },
      tests: `
test("shows an h1 heading", () => {
  render(<App />);
  expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
});
test("the heading says Hello, ShopVerse", () => {
  render(<App />);
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Hello, ShopVerse");
});`,
      solutions: [
        { files: { "App.jsx": `export default function App() {\n  return <h1>Hello, ShopVerse</h1>;\n}\n` } },
        {
          label: "with Tailwind styling",
          files: { "App.jsx": `export default function App() {\n  return (\n    <h1 className="p-6 text-3xl font-bold text-blue-600">\n      Hello, ShopVerse\n    </h1>\n  );\n}\n` },
          note: "Classes don't change what the tests check, so a styled heading passes too. World 1 covers Tailwind.",
        },
      ],
      traps: [{ files: { "App.jsx": `export default function App() {\n  return <h2>Hello, ShopVerse</h2>;\n}\n` } }],
    },
    {
      id: "w0-02",
      title: "Expressions in braces",
      difficulty: 1,
      prompt: `<p>The starter defines a <code>product</code> object. Show a paragraph with the text <b>Nova X1 Smartphone costs $699</b>, built from <code>product.name</code> and <code>product.price</code> rather than typed by hand.</p>
<p>The tests also render a different product, so hard-coded text won't pass.</p>`,
      hint: "Inside JSX, <code>{product.name}</code> inserts the value. Text and braces can be mixed: <code>&lt;p&gt;{a} costs ${b}&lt;/p&gt;</code>.",
      files: {
        "App.jsx": `export const product = { name: "Nova X1 Smartphone", price: 699 };

export function ProductLine({ item }) {
  // Show: "<name> costs $<price>"
  return <p>TODO</p>;
}

export default function App() {
  return <ProductLine item={product} />;
}
`,
      },
      tests: `
test("shows the name and price of the product", () => {
  render(<App />);
  expect(screen.getByText("Nova X1 Smartphone costs $699")).toBeInTheDocument();
});
test("uses the data, not hard-coded text", () => {
  const { ProductLine } = mod;
  render(<ProductLine item={{ name: "Yoga Mat", price: 29 }} />);
  expect(screen.getByText("Yoga Mat costs $29")).toBeInTheDocument();
});`,
      solutions: [
        {
          files: {
            "App.jsx": `export const product = { name: "Nova X1 Smartphone", price: 699 };

export function ProductLine({ item }) {
  return <p>{item.name} costs \${item.price}</p>;
}

export default function App() {
  return <ProductLine item={product} />;
}
`,
          },
          note: "The <code>$</code> before <code>{item.price}</code> is plain text; the braces insert the number.",
        },
        {
          label: "template literal",
          files: {
            "App.jsx": `export const product = { name: "Nova X1 Smartphone", price: 699 };

export function ProductLine({ item }) {
  return <p>{\`\${item.name} costs $\${item.price}\`}</p>;
}

export default function App() {
  return <ProductLine item={product} />;
}
`,
          },
          note: "A JavaScript template string inside braces also works. It builds one string, which is handy when you need the text elsewhere too.",
        },
      ],
      traps: [{ files: { "App.jsx": `export function ProductLine() {\n  return <p>Nova X1 Smartphone costs $699</p>;\n}\nexport default function App() {\n  return <ProductLine />;\n}\n` } }],
    },
    {
      id: "w0-03",
      title: "Two siblings, no wrapper",
      difficulty: 1,
      prompt: `<p>Return an <code>&lt;h1&gt;</code> <b>Today's deals</b> followed by a <code>&lt;p&gt;</code> <b>New offers every morning.</b></p>
<p>Don't wrap them in a <code>&lt;div&gt;</code>: both elements must sit directly in the page.</p>`,
      hint: "Use a fragment: <code>&lt;&gt; … &lt;/&gt;</code>.",
      files: {
        "App.jsx": `export default function App() {
  return <h1>Today's deals</h1>;
}
`,
      },
      tests: `
test("renders the heading and the paragraph", () => {
  render(<App />);
  expect(screen.getByRole("heading", { name: "Today's deals" })).toBeInTheDocument();
  expect(screen.getByText("New offers every morning.")).toBeInTheDocument();
});
test("no wrapper element: exactly two top-level elements", () => {
  const { container } = render(<App />);
  expect(container.children).toHaveLength(2);
  expect(container.children[0].tagName).toBe("H1");
  expect(container.children[1].tagName).toBe("P");
});`,
      solutions: [
        { files: { "App.jsx": `export default function App() {\n  return (\n    <>\n      <h1>Today's deals</h1>\n      <p>New offers every morning.</p>\n    </>\n  );\n}\n` } },
        {
          label: "Fragment by name",
          files: { "App.jsx": `import { Fragment } from "react";\n\nexport default function App() {\n  return (\n    <Fragment>\n      <h1>Today's deals</h1>\n      <p>New offers every morning.</p>\n    </Fragment>\n  );\n}\n` },
          note: "<code>&lt;&gt;</code> is short for <code>&lt;Fragment&gt;</code>. The long form is needed when the fragment needs a <code>key</code> (World 3).",
        },
      ],
      traps: [{ files: { "App.jsx": `export default function App() {\n  return (\n    <div>\n      <h1>Today's deals</h1>\n      <p>New offers every morning.</p>\n    </div>\n  );\n}\n` } }],
    },
    {
      id: "w0-04",
      title: "className and style",
      difficulty: 1,
      prompt: `<p>Render a paragraph with the text <b>Free shipping over $50</b>. Give it the CSS class <code>notice</code> and an inline style that makes the text <code>green</code> and <b>bold</b> (<code>fontWeight: "bold"</code>).</p>`,
      hint: ["<code>className=\"notice\"</code>, not <code>class</code>.", "<code>style={{ color: \"green\", fontWeight: \"bold\" }}</code>: CSS properties are camelCase."],
      files: {
        "App.jsx": `export default function App() {
  return <p>Free shipping over $50</p>;
}
`,
      },
      tests: `
test("has the class notice", () => {
  render(<App />);
  expect(screen.getByText("Free shipping over $50")).toHaveClass("notice");
});
test("is green", () => {
  render(<App />);
  expect(screen.getByText("Free shipping over $50").style.color).toBe("green");
});
test("is bold", () => {
  render(<App />);
  expect(screen.getByText("Free shipping over $50").style.fontWeight).toBe("bold");
});`,
      solutions: [
        { files: { "App.jsx": `export default function App() {\n  return (\n    <p className="notice" style={{ color: "green", fontWeight: "bold" }}>\n      Free shipping over $50\n    </p>\n  );\n}\n` } },
        {
          label: "style object in a variable",
          files: { "App.jsx": `const noticeStyle = { color: "green", fontWeight: "bold" };\n\nexport default function App() {\n  return (\n    <p className="notice" style={noticeStyle}>\n      Free shipping over $50\n    </p>\n  );\n}\n` },
          note: "Because <code>style</code> takes an object, you can build it anywhere in JavaScript and reuse it.",
        },
      ],
    },
    {
      id: "w0-05",
      title: "Components in their own files",
      difficulty: 2,
      prompt: `<p>Finish <code>Header.jsx</code>: it should render a <code>&lt;header&gt;</code> element containing the text <b>ShopVerse</b>.</p>
<p>Then use it in <code>App.jsx</code>: render <code>&lt;Header /&gt;</code> followed by a <code>&lt;main&gt;</code> element with the text <b>Welcome!</b></p>`,
      hint: ["In App.jsx: <code>import Header from \"./Header\";</code>", "Wrap both in a fragment: <code>&lt;&gt;&lt;Header /&gt;&lt;main&gt;Welcome!&lt;/main&gt;&lt;/&gt;</code>"],
      files: {
        "App.jsx": `export default function App() {
  return <main>Welcome!</main>;
}
`,
        "Header.jsx": `export default function Header() {
  return null;
}
`,
      },
      tests: `
import Header from "./Header";
test("Header renders a header element with ShopVerse", () => {
  render(<Header />);
  expect(screen.getByRole("banner")).toHaveTextContent("ShopVerse");
});
test("App shows the header", () => {
  render(<App />);
  expect(screen.getByRole("banner")).toHaveTextContent("ShopVerse");
});
test("App shows the main area after the header", () => {
  render(<App />);
  const main = screen.getByRole("main");
  expect(main).toHaveTextContent("Welcome!");
  expect(screen.getByRole("banner").compareDocumentPosition(main) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import Header from "./Header";\n\nexport default function App() {\n  return (\n    <>\n      <Header />\n      <main>Welcome!</main>\n    </>\n  );\n}\n`,
            "Header.jsx": `export default function Header() {\n  return <header>ShopVerse</header>;\n}\n`,
          },
          note: "<code>&lt;header&gt;</code> and <code>&lt;main&gt;</code> are landmark elements: screen readers use them to jump around the page. The tests find them by those roles (<code>banner</code> and <code>main</code>).",
        },
        {
          label: "named export",
          files: {
            "App.jsx": `import { Header } from "./Header";\n\nexport default function App() {\n  return (\n    <>\n      <Header />\n      <main>Welcome!</main>\n    </>\n  );\n}\n`,
            "Header.jsx": `export function Header() {\n  return <header>ShopVerse</header>;\n}\n\nexport default Header;\n`,
          },
          note: "A file can have both a named and a default export. Named imports must use the exact name, in braces.",
        },
      ],
    },
    {
      id: "w0-06",
      title: "BOSS: A static product card",
      difficulty: 4,
      prompt: `<p>Build the first ShopVerse product card from the <code>product</code> object in the starter. Export a component <code>ProductCard</code> that takes a <code>product</code> prop (you'll learn props properly in World 2) and renders:</p>
<ul>
<li>an <code>&lt;article&gt;</code> wrapping everything</li>
<li>an <code>&lt;h2&gt;</code> with the product name</li>
<li>the brand in a <code>&lt;p&gt;</code>, written as <b>by Nova</b></li>
<li>the price with two decimals, for example <b>$699.00</b> (use <code>price.toFixed(2)</code>)</li>
<li>a button labelled <b>Add to cart</b></li>
</ul>
<p>Style it with any classes you like. <code>App</code> should render <code>&lt;ProductCard product={product} /&gt;</code>.</p>`,
      hint: ["Read props with <code>function ProductCard({ product })</code>.", "Price: <code>${product.price.toFixed(2)}</code>."],
      files: {
        "App.jsx": `export const product = { id: 1, name: "Nova X1 Smartphone", brand: "Nova", price: 699 };

export function ProductCard({ product }) {
  return <article>TODO</article>;
}

export default function App() {
  return <ProductCard product={product} />;
}
`,
      },
      tests: `
const other = { id: 9, name: "StudioMax Speakers", brand: "SoundWave", price: 329.5 };
test("wraps the card in an article", () => {
  render(<App />);
  expect(screen.getByRole("article")).toBeInTheDocument();
});
test("shows the name as an h2", () => {
  render(<App />);
  expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Nova X1 Smartphone");
});
test("shows 'by <brand>'", () => {
  render(<App />);
  expect(screen.getByText("by Nova")).toBeInTheDocument();
});
test("shows the price with two decimals", () => {
  render(<App />);
  expect(screen.getByRole("article")).toHaveTextContent("$699.00");
});
test("has an Add to cart button", () => {
  render(<App />);
  expect(screen.getByRole("button", { name: "Add to cart" })).toBeInTheDocument();
});
test("works for any product passed in", () => {
  render(<mod.ProductCard product={other} />);
  expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("StudioMax Speakers");
  expect(screen.getByText("by SoundWave")).toBeInTheDocument();
  expect(screen.getByRole("article")).toHaveTextContent("$329.50");
});`,
      solutions: [
        {
          files: {
            "App.jsx": `export const product = { id: 1, name: "Nova X1 Smartphone", brand: "Nova", price: 699 };

export function ProductCard({ product }) {
  return (
    <article className="max-w-xs rounded-xl border border-slate-200 p-5 shadow-sm">
      <h2 className="text-lg font-semibold">{product.name}</h2>
      <p className="text-sm text-slate-500">by {product.brand}</p>
      <p className="mt-3 text-2xl font-bold">\${product.price.toFixed(2)}</p>
      <button className="mt-4 w-full rounded-lg bg-blue-600 py-2 font-medium text-white hover:bg-blue-700">
        Add to cart
      </button>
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
          ts: {
            "App.tsx": `type Product = { id: number; name: string; brand: string; price: number };

export const product: Product = { id: 1, name: "Nova X1 Smartphone", brand: "Nova", price: 699 };

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="max-w-xs rounded-xl border border-slate-200 p-5 shadow-sm">
      <h2 className="text-lg font-semibold">{product.name}</h2>
      <p className="text-sm text-slate-500">by {product.brand}</p>
      <p className="mt-3 text-2xl font-bold">\${product.price.toFixed(2)}</p>
      <button className="mt-4 w-full rounded-lg bg-blue-600 py-2 font-medium text-white hover:bg-blue-700">
        Add to cart
      </button>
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
          note: "In TypeScript, a <code>type Product</code> describes the object's shape, and <code>{ product }: { product: Product }</code> types the props.",
        },
        {
          label: "destructure the product",
          files: {
            "App.jsx": `export const product = { id: 1, name: "Nova X1 Smartphone", brand: "Nova", price: 699 };

export function ProductCard({ product }) {
  const { name, brand, price } = product;
  return (
    <article>
      <h2>{name}</h2>
      <p>by {brand}</p>
      <p>\${price.toFixed(2)}</p>
      <button>Add to cart</button>
    </article>
  );
}

export default function App() {
  return <ProductCard product={product} />;
}
`,
          },
          note: "Pulling the fields out first keeps the JSX short.",
        },
      ],
    },
  ],
});
