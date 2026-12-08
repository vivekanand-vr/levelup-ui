RQ.world({
  id: 11,
  title: "Advanced Patterns",
  icon: "puzzle",
  tagline: "Composition, compound components, render props, portals, error boundaries and lazy loading.",
  keywords: ["children", "slots", "compound components", "render props", "HOC", "controlled", "createPortal", "error boundary", "lazy", "Suspense", "as prop"],
  lesson: `
<p>ShopVerse's design-system team wants components that other teams can reuse without copying code. This world is about the <b>patterns</b> experienced React developers use to build flexible, accessible components.</p>

<h2>1. Composition over inheritance</h2>
<p>React components don't inherit from each other. Instead you <b>compose</b> them: a component accepts other elements and places them where they belong.
The simplest tool is <code>children</code>, and when a component needs content in several places you pass more elements as <b>slot props</b>, such as <code>header</code> or <code>footer</code>.</p>
<div data-example="slots"></div>
<ul>
<li>Any prop can hold JSX: <code>footer={&lt;button&gt;Shop now&lt;/button&gt;}</code>. The component decides <i>where</i> it goes; the caller decides <i>what</i> it is.</li>
<li>Render a slot conditionally: <code>{footer &amp;&amp; &lt;footer&gt;{footer}&lt;/footer&gt;}</code>, so there's no empty wrapper when it's missing.</li>
</ul>
<div class="tip">Reach for composition first. Most "I need a flag for that" props (<code>showFooter</code>, <code>footerText</code>, <code>footerButtonLabel</code>…) disappear once the caller can pass the footer itself.</div>
<div class="ts-note"><p>Type slots and children as <code>React.ReactNode</code>: <code>type CardProps = { title: string; footer?: React.ReactNode; children: React.ReactNode }</code>.</p></div>

<h2>2. Render props: sharing behaviour, not markup</h2>
<p>A <b>render prop</b> is a function prop the component calls to find out what to render. The component owns the <i>logic</i> (state, events); the caller owns the <i>markup</i>.
Often the function is passed as <code>children</code>:</p>
<div data-example="renderProp"></div>
<p>Custom hooks (World 9) replaced most render props, because <code>const { on, toggle } = useToggle()</code> is shorter. You'll still meet render props in libraries such as form, table and animation components.</p>
<div class="ts-note"><p>Type the function: <code>children: (api: { on: boolean; toggle: () =&gt; void }) =&gt; React.ReactNode</code>.</p></div>

<h2>3. Higher-order components (legacy, but you'll see them)</h2>
<p>A <b>higher-order component</b> (HOC) is a function that takes a component and returns a new component with extra behaviour: <code>const ProductListWithLoading = withLoading(ProductList)</code>.</p>
<div data-example="hoc"></div>
<ul>
<li>Pass the remaining props through with <code>{...props}</code>, and don't forward props meant only for the wrapper.</li>
<li>Set <code>displayName</code> so React DevTools shows <code>withLoading(ProductList)</code> instead of an anonymous component.</li>
<li>Don't create HOCs inside a render function: each render would create a new component type and wipe its state.</li>
</ul>
<div class="warn">Prefer hooks for new code. HOCs hide where props come from, and several stacked HOCs ("wrapper hell") are hard to debug.</div>

<h2>4. Controlled vs uncontrolled components</h2>
<p>You met this with inputs in World 5. The same idea applies to <i>your own</i> components:</p>
<table>
<tr><th></th><th>Uncontrolled</th><th>Controlled</th></tr>
<tr><td>Who owns the value?</td><td>The component (its own state)</td><td>The parent (via props)</td></tr>
<tr><td>API</td><td><code>defaultValue</code>, optional <code>onChange</code></td><td><code>value</code> + <code>onChange</code></td></tr>
<tr><td>Good for</td><td>Simple use, less wiring</td><td>When the parent must read, validate or reset the value</td></tr>
</table>
<p>Good reusable components support both, exactly like <code>&lt;input&gt;</code>: <i>if <code>value</code> is passed, use it; otherwise keep internal state.</i></p>
<div data-example="controllable"></div>
<div class="warn">Never copy a <code>value</code> prop into state once and ignore later changes (<code>useState(props.value)</code>): the component stops following its parent. Either read the prop directly or own the state, not both.</div>

<h2>5. Compound components</h2>
<p>Some components only make sense together: tabs, accordions, menus, selects. <b>Compound components</b> split them into parts that share hidden state through context:</p>
<div data-example="compound"></div>
<ul>
<li>The parent (<code>Tabs</code>) owns the state and provides it with context.</li>
<li>The parts (<code>Tabs.Tab</code>, <code>Tabs.Panel</code>) read it with <code>useContext</code>, so they can be nested anywhere inside, in any order, with any markup around them.</li>
<li>Attach parts as properties (<code>Tabs.Tab = Tab</code>) so one import gives the whole family.</li>
</ul>
<div class="tip">An older technique, <code>React.Children.map</code> + <code>cloneElement</code>, injects props into direct children. It breaks as soon as someone wraps a child in a <code>&lt;div&gt;</code>. Context doesn't care about nesting.</div>

<h2>6. Portals: rendering outside the parent</h2>
<p>Modals, toasts and tooltips must sit above everything else, but a parent with <code>overflow: hidden</code> or its own stacking context would clip them.
<code>createPortal(jsx, domNode)</code> from <code>react-dom</code> renders JSX into another DOM node, usually <code>document.body</code>, while it stays part of your React tree: context, state and events still flow normally.</p>
<div data-example="portal"></div>
<h3>An accessible modal checklist</h3>
<ul>
<li><code>role="dialog"</code> and <code>aria-modal="true"</code>, named by its heading with <code>aria-labelledby</code>.</li>
<li>Move focus into the dialog when it opens, and back to the button that opened it when it closes.</li>
<li><b>Escape</b> closes it. Add the <code>keydown</code> listener in an effect and <b>remove it in the cleanup</b>.</li>
<li>Production modals also trap <kbd>Tab</kbd> inside the dialog. The native <code>&lt;dialog&gt;</code> element with <code>showModal()</code> does much of this for you.</li>
</ul>

<h2>7. Error boundaries (and just enough about class components)</h2>
<p>When a component throws while rendering, React unmounts the whole tree, so your users see a blank page. An <b>error boundary</b> catches errors in its children and shows a fallback instead.
There is no hook for this yet, so error boundaries are written as <b>class components</b>:</p>
<div data-example="boundary"></div>
<table>
<tr><th>Class component piece</th><th>Meaning</th></tr>
<tr><td><code>class X extends Component</code></td><td>A component written as a class</td></tr>
<tr><td><code>this.props</code></td><td>Its props</td></tr>
<tr><td><code>state = { … }</code> / <code>this.setState({ … })</code></td><td>Its state (merged, like an object spread)</td></tr>
<tr><td><code>render()</code></td><td>Returns the JSX</td></tr>
<tr><td><code>static getDerivedStateFromError(error)</code></td><td>Called after a child throws; return the new state (show the fallback)</td></tr>
<tr><td><code>componentDidCatch(error, info)</code></td><td>Called too; use it for side effects such as logging to an error service</td></tr>
</table>
<div class="warn">Error boundaries catch errors during <b>rendering</b>, in lifecycle methods and in effects. They do <b>not</b> catch errors in event handlers or in async code such as <code>fetch</code>: handle those with <code>try/catch</code> and state.</div>
<div class="ts-note"><p><code>class ErrorBoundary extends Component&lt;Props, State&gt;</code> types <code>this.props</code> and <code>this.state</code>. Many teams use the small <code>react-error-boundary</code> package instead of writing the class.</p></div>

<h2>8. Code splitting with lazy and Suspense</h2>
<p>Big apps shouldn't download every screen up front. <code>lazy()</code> loads a component's code the first time it renders, and <code>&lt;Suspense fallback={…}&gt;</code> shows something while it loads.</p>
<div data-example="lazy"></div>
<ul>
<li>Call <code>lazy</code> at the top level of a module, never inside a component (it would restart loading on every render).</li>
<li>The imported module must have a <code>default</code> export that is a component.</li>
<li>Place <code>&lt;Suspense&gt;</code> as close to the lazy part as makes sense, so the rest of the page stays visible.</li>
</ul>

<h2>9. Polymorphic components: the "as" prop</h2>
<p>A design-system <code>Button</code> sometimes needs to be a real link (<code>&lt;a href&gt;</code>) but look the same. An <code>as</code> prop chooses the element:</p>
<div data-example="polymorphic"></div>
<div class="warn">JSX treats lowercase names as HTML tags, so <code>&lt;as /&gt;</code> renders a literal <code>&lt;as&gt;</code> element. Copy it into a capitalised variable first: <code>const Tag = as;</code> then <code>&lt;Tag /&gt;</code>.</div>

<h2>10. Which pattern when?</h2>
<table>
<tr><th>Need</th><th>Pattern</th></tr>
<tr><td>Let callers put content in several places</td><td>children + slot props</td></tr>
<tr><td>Reuse stateful logic</td><td>Custom hook (World 9), or render props</td></tr>
<tr><td>A family of parts sharing state</td><td>Compound components + context</td></tr>
<tr><td>Something must escape its container</td><td>Portal</td></tr>
<tr><td>A crash must not blank the page</td><td>Error boundary</td></tr>
<tr><td>A heavy screen is rarely used</td><td>lazy + Suspense</td></tr>
<tr><td>Same look, different element</td><td><code>as</code> prop</td></tr>
</table>
`,
  examples: {
    slots: `function Card({ title, footer, children }) {
  return (
    <section className="max-w-sm rounded-xl border border-slate-200 bg-white shadow-sm">
      <h2 className="border-b border-slate-100 px-5 py-3 font-semibold">{title}</h2>
      <div className="px-5 py-4 text-slate-600">{children}</div>
      {footer && <footer className="border-t border-slate-100 px-5 py-3">{footer}</footer>}
    </section>
  );
}

export default function App() {
  return (
    <div className="space-y-4 p-6">
      <Card
        title="Weekend deals"
        footer={<button className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white">Shop now</button>}
      >
        Up to 30% off audio.
      </Card>
      <Card title="No footer here">Slots are optional.</Card>
    </div>
  );
}`,
    renderProp: `import { useState } from "react";

function Toggle({ initial = false, children }) {
  const [on, setOn] = useState(initial);
  const toggle = () => setOn((v) => !v);
  return children({ on, toggle });
}

export default function App() {
  return (
    <div className="p-6">
      <Toggle>
        {({ on, toggle }) => (
          <div className="space-y-2">
            <button onClick={toggle} className="rounded-lg border px-3 py-1.5">
              {on ? "Hide specs" : "Show specs"}
            </button>
            {on && <p className="text-slate-600">6.1-inch screen, 128 GB storage</p>}
          </div>
        )}
      </Toggle>
    </div>
  );
}`,
    hoc: `function withLoading(Component) {
  function WithLoading({ isLoading, ...props }) {
    if (isLoading) return <p className="p-6 text-slate-500">Loading...</p>;
    return <Component {...props} />;
  }
  WithLoading.displayName = "withLoading(" + (Component.displayName || Component.name) + ")";
  return WithLoading;
}

function ProductList({ items }) {
  return (
    <ul className="list-disc p-6 pl-10">
      {items.map((name) => <li key={name}>{name}</li>)}
    </ul>
  );
}

const ProductListWithLoading = withLoading(ProductList);

export default function App() {
  return (
    <>
      <ProductListWithLoading isLoading={true} items={[]} />
      <ProductListWithLoading isLoading={false} items={["Yoga Mat", "Air Fryer 5L"]} />
    </>
  );
}`,
    controllable: `import { useState } from "react";

function Stepper({ value, defaultValue = 1, onChange }) {
  const [inner, setInner] = useState(defaultValue);
  const isControlled = value !== undefined;
  const current = isControlled ? value : inner;
  function set(next) {
    if (!isControlled) setInner(next);
    onChange?.(next);
  }
  return (
    <div className="inline-flex items-center gap-3 rounded-lg border px-3 py-1">
      <button onClick={() => set(current - 1)}>-</button>
      <span className="w-6 text-center">{current}</span>
      <button onClick={() => set(current + 1)}>+</button>
    </div>
  );
}

export default function App() {
  const [qty, setQty] = useState(3);
  return (
    <div className="space-y-3 p-6">
      <div>Uncontrolled: <Stepper defaultValue={1} /></div>
      <div>Controlled: <Stepper value={qty} onChange={setQty} /> parent sees {qty}</div>
    </div>
  );
}`,
    compound: `import { createContext, useContext, useState } from "react";

const TabsContext = createContext(null);

function Tabs({ defaultValue, children }) {
  const [value, setValue] = useState(defaultValue);
  return <TabsContext value={{ value, setValue }}>{children}</TabsContext>;
}
function Tab({ value, children }) {
  const tabs = useContext(TabsContext);
  const selected = tabs.value === value;
  return (
    <button
      role="tab"
      aria-selected={selected}
      onClick={() => tabs.setValue(value)}
      className={"px-3 py-2 text-sm " + (selected ? "border-b-2 border-blue-600 font-semibold" : "text-slate-500")}
    >
      {children}
    </button>
  );
}
function Panel({ value, children }) {
  const tabs = useContext(TabsContext);
  return tabs.value === value ? <div role="tabpanel" className="py-3">{children}</div> : null;
}
Tabs.Tab = Tab;
Tabs.Panel = Panel;

export default function App() {
  return (
    <div className="p-6">
      <Tabs defaultValue="details">
        <div role="tablist" className="flex gap-2 border-b">
          <Tabs.Tab value="details">Details</Tabs.Tab>
          <Tabs.Tab value="shipping">Shipping</Tabs.Tab>
        </div>
        <Tabs.Panel value="details">6.1-inch display, 128 GB storage.</Tabs.Panel>
        <Tabs.Panel value="shipping">Ships in 1-2 days.</Tabs.Panel>
      </Tabs>
    </div>
  );
}`,
    portal: `import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

function Modal({ title, onClose, children }) {
  const closeRef = useRef(null);
  useEffect(() => {
    const opener = document.activeElement;
    closeRef.current.focus();
    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      opener?.focus?.();
    };
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 grid place-items-center bg-black/40">
      <div role="dialog" aria-modal="true" aria-labelledby="modal-title" className="w-72 rounded-xl bg-white p-5 shadow-xl">
        <h2 id="modal-title" className="font-semibold">{title}</h2>
        <div className="py-3 text-slate-600">{children}</div>
        <button ref={closeRef} onClick={onClose} className="rounded-lg bg-blue-600 px-3 py-1.5 text-white">Close</button>
      </div>
    </div>,
    document.body
  );
}

export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <div className="h-48 overflow-hidden p-6">
      <button onClick={() => setOpen(true)} className="rounded-lg border px-3 py-1.5">View cart</button>
      {open && <Modal title="Your cart" onClose={() => setOpen(false)}>2 items, $128.00</Modal>}
    </div>
  );
}`,
    boundary: `import { Component, useState } from "react";

class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    // send to a logging service here
  }
  render() {
    if (this.state.error) {
      return (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
          <p>Something went wrong: {this.state.error.message}</p>
          <button className="mt-2 underline" onClick={() => this.setState({ error: null })}>Try again</button>
        </div>
      );
    }
    return this.props.children;
  }
}

function PriceTag({ broken }) {
  if (broken) throw new Error("Price service down");
  return <p>$99.00</p>;
}

export default function App() {
  const [broken, setBroken] = useState(false);
  return (
    <div className="space-y-3 p-6">
      <button onClick={() => setBroken(true)} className="rounded-lg border px-3 py-1.5">Break the price</button>
      <ErrorBoundary>
        <PriceTag broken={broken} />
      </ErrorBoundary>
      <p className="text-sm text-slate-500">The rest of the page keeps working.</p>
    </div>
  );
}`,
    lazy: `import { lazy, Suspense, useState } from "react";

// In a real app: lazy(() => import("./Reviews"))
const Reviews = lazy(() =>
  new Promise((resolve) => setTimeout(resolve, 800)).then(() => ({
    default: function Reviews() {
      return <p className="text-slate-700">4.6 out of 5 from 214 reviews.</p>;
    },
  }))
);

export default function App() {
  const [show, setShow] = useState(false);
  return (
    <div className="space-y-3 p-6">
      <button onClick={() => setShow(true)} className="rounded-lg border px-3 py-1.5">Show reviews</button>
      {show && (
        <Suspense fallback={<p className="text-slate-400">Loading reviews...</p>}>
          <Reviews />
        </Suspense>
      )}
    </div>
  );
}`,
    polymorphic: `function Button({ as = "button", className = "", ...props }) {
  const Tag = as;
  return <Tag className={"inline-block rounded-lg bg-blue-600 px-4 py-2 font-medium text-white " + className} {...props} />;
}

export default function App() {
  return (
    <div className="flex gap-3 p-6">
      <Button onClick={() => alert("Added")}>Add to cart</Button>
      <Button as="a" href="#deals">See deals</Button>
    </div>
  );
}`,
  },
  challenges: [
    {
      id: "w11-01",
      title: "Slots: a card with a footer",
      difficulty: 2,
      prompt: `<p>Finish the exported <code>Card</code> component so it accepts <code>title</code>, <code>footer</code> and <code>children</code>, and renders a <code>&lt;section&gt;</code> containing:</p>
<ul>
<li>an <code>&lt;h2&gt;</code> with the <code>title</code></li>
<li>a <code>&lt;div&gt;</code> with the <code>children</code></li>
<li>a <code>&lt;footer&gt;</code> element containing <code>footer</code>, <b>only when</b> a footer is passed (no empty <code>&lt;footer&gt;</code> otherwise)</li>
</ul>
<p><code>App</code> already uses it: a card titled <b>Weekend deals</b> with a <b>Shop now</b> button in the footer.</p>`,
      hint: ["Destructure all three: <code>function Card({ title, footer, children })</code>.", "<code>{footer &amp;&amp; &lt;footer&gt;{footer}&lt;/footer&gt;}</code>"],
      files: {
        "App.jsx": `export function Card({ children }) {
  return <section>{children}</section>;
}

export default function App() {
  return (
    <div className="p-6">
      <Card
        title="Weekend deals"
        footer={<button className="rounded-lg bg-blue-600 px-3 py-1.5 text-white">Shop now</button>}
      >
        <p>Up to 30% off audio.</p>
      </Card>
    </div>
  );
}
`,
      },
      tests: `
test("shows the title as an h2", () => {
  render(<mod.Card title="Deals">x</mod.Card>);
  expect(screen.getByRole("heading", { level: 2, name: "Deals" })).toBeInTheDocument();
});
test("shows the children", () => {
  render(<mod.Card title="Deals"><p>Body text</p></mod.Card>);
  expect(screen.getByText("Body text")).toBeInTheDocument();
});
test("puts the footer inside a <footer> element", () => {
  const { container } = render(<mod.Card title="Deals" footer={<button>See all</button>}>x</mod.Card>);
  const footer = container.querySelector("footer");
  expect(footer).toBeTruthy();
  expect(within(footer).getByRole("button", { name: "See all" })).toBeInTheDocument();
});
test("renders no <footer> element without a footer prop", () => {
  const { container } = render(<mod.Card title="Deals">x</mod.Card>);
  expect(container.querySelector("footer")).toBeNull();
});
test("App shows the Weekend deals card with its Shop now button", () => {
  render(<App />);
  expect(screen.getByRole("heading", { name: "Weekend deals" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Shop now" })).toBeInTheDocument();
});`,
      solutions: [
        {
          files: {
            "App.jsx": `export function Card({ title, footer, children }) {
  return (
    <section className="max-w-sm rounded-xl border border-slate-200 bg-white shadow-sm">
      <h2 className="border-b border-slate-100 px-5 py-3 font-semibold">{title}</h2>
      <div className="px-5 py-4 text-slate-600">{children}</div>
      {footer && <footer className="border-t border-slate-100 px-5 py-3">{footer}</footer>}
    </section>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <Card
        title="Weekend deals"
        footer={<button className="rounded-lg bg-blue-600 px-3 py-1.5 text-white">Shop now</button>}
      >
        <p>Up to 30% off audio.</p>
      </Card>
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `type CardProps = {
  title: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
};

export function Card({ title, footer, children }: CardProps) {
  return (
    <section className="max-w-sm rounded-xl border border-slate-200 bg-white shadow-sm">
      <h2 className="border-b border-slate-100 px-5 py-3 font-semibold">{title}</h2>
      <div className="px-5 py-4 text-slate-600">{children}</div>
      {footer && <footer className="border-t border-slate-100 px-5 py-3">{footer}</footer>}
    </section>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <Card
        title="Weekend deals"
        footer={<button className="rounded-lg bg-blue-600 px-3 py-1.5 text-white">Shop now</button>}
      >
        <p>Up to 30% off audio.</p>
      </Card>
    </div>
  );
}
`,
          },
          note: "Slots are just props that hold JSX. <code>React.ReactNode</code> is the TypeScript type for anything React can render.",
        },
        {
          label: "ternary with null",
          files: {
            "App.jsx": `export function Card({ title, footer = null, children }) {
  return (
    <section>
      <h2>{title}</h2>
      <div>{children}</div>
      {footer ? <footer>{footer}</footer> : null}
    </section>
  );
}

export default function App() {
  return (
    <Card title="Weekend deals" footer={<button>Shop now</button>}>
      <p>Up to 30% off audio.</p>
    </Card>
  );
}
`,
          },
          note: "A ternary that returns <code>null</code> is the safer habit when the condition could be <code>0</code>, which <code>&amp;&amp;</code> would render as a stray 0.",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `export function Card({ title, footer, children }) {
  return (
    <section>
      <h2>{title}</h2>
      <div>{children}</div>
      <footer>{footer}</footer>
    </section>
  );
}
export default function App() {
  return <Card title="Weekend deals" footer={<button>Shop now</button>}><p>Up to 30% off audio.</p></Card>;
}
`,
          },
        },
      ],
    },
    {
      id: "w11-02",
      title: "A render-prop Toggle",
      difficulty: 2,
      prompt: `<p>Write the exported <code>Toggle</code> component. It keeps an <code>on</code> boolean in state (starting at its <code>initial</code> prop, default <code>false</code>) and renders whatever its <code>children</code> <b>function</b> returns when called with <code>{ on, toggle }</code>.</p>
<p>Then finish <code>App</code> with it: a button labelled <b>Show specs</b> that becomes <b>Hide specs</b> when on, and a paragraph <b>6.1-inch screen, 128 GB storage</b> visible only when on.</p>`,
      hint: ["<code>return children({ on, toggle });</code>", "In App: <code>&lt;Toggle&gt;{({ on, toggle }) =&gt; ( … )}&lt;/Toggle&gt;</code>"],
      files: {
        "App.jsx": `import { useState } from "react";

export function Toggle({ initial = false, children }) {
  // keep "on" in state and call children({ on, toggle })
  return null;
}

export default function App() {
  return (
    <div className="p-6">
      <button className="rounded-lg border px-3 py-1.5">Show specs</button>
    </div>
  );
}
`,
      },
      tests: `
test("calls children with on = false and a toggle function", () => {
  const spy = fn(() => null);
  render(<mod.Toggle>{spy}</mod.Toggle>);
  expect(spy).toHaveBeenCalled();
  expect(spy.mock.calls[0][0].on).toBe(false);
  expect(typeof spy.mock.calls[0][0].toggle).toBe("function");
});
test("toggle flips the value", async () => {
  render(<mod.Toggle>{({ on, toggle }) => <button onClick={toggle}>{on ? "ON" : "OFF"}</button>}</mod.Toggle>);
  await user.click(screen.getByRole("button", { name: "OFF" }));
  expect(screen.getByRole("button")).toHaveTextContent("ON");
  await user.click(screen.getByRole("button"));
  expect(screen.getByRole("button")).toHaveTextContent("OFF");
});
test("respects the initial prop", () => {
  render(<mod.Toggle initial={true}>{({ on }) => <p>{on ? "ON" : "OFF"}</p>}</mod.Toggle>);
  expect(screen.getByText("ON")).toBeInTheDocument();
});
test("App: Show specs reveals the specs and becomes Hide specs", async () => {
  render(<App />);
  expect(screen.queryByText("6.1-inch screen, 128 GB storage")).toBeNull();
  await user.click(screen.getByRole("button", { name: "Show specs" }));
  expect(screen.getByText("6.1-inch screen, 128 GB storage")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Hide specs" }));
  expect(screen.queryByText("6.1-inch screen, 128 GB storage")).toBeNull();
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useState } from "react";

export function Toggle({ initial = false, children }) {
  const [on, setOn] = useState(initial);
  const toggle = () => setOn((v) => !v);
  return children({ on, toggle });
}

export default function App() {
  return (
    <div className="p-6">
      <Toggle>
        {({ on, toggle }) => (
          <div className="space-y-2">
            <button onClick={toggle} className="rounded-lg border px-3 py-1.5">
              {on ? "Hide specs" : "Show specs"}
            </button>
            {on && <p className="text-slate-600">6.1-inch screen, 128 GB storage</p>}
          </div>
        )}
      </Toggle>
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useState } from "react";

type ToggleApi = { on: boolean; toggle: () => void };
type ToggleProps = { initial?: boolean; children: (api: ToggleApi) => React.ReactNode };

export function Toggle({ initial = false, children }: ToggleProps) {
  const [on, setOn] = useState(initial);
  const toggle = () => setOn((v) => !v);
  return children({ on, toggle });
}

export default function App() {
  return (
    <div className="p-6">
      <Toggle>
        {({ on, toggle }) => (
          <div className="space-y-2">
            <button onClick={toggle} className="rounded-lg border px-3 py-1.5">
              {on ? "Hide specs" : "Show specs"}
            </button>
            {on && <p className="text-slate-600">6.1-inch screen, 128 GB storage</p>}
          </div>
        )}
      </Toggle>
    </div>
  );
}
`,
          },
          note: "<code>Toggle</code> knows nothing about buttons or specs: it only provides the behaviour. The caller decides the markup.",
        },
        {
          label: "useReducer for the flip",
          files: {
            "App.jsx": `import { useReducer } from "react";

export function Toggle({ initial = false, children }) {
  const [on, toggle] = useReducer((v) => !v, initial);
  return children({ on, toggle });
}

export default function App() {
  return (
    <Toggle>
      {({ on, toggle }) => (
        <>
          <button onClick={toggle}>{on ? "Hide specs" : "Show specs"}</button>
          {on && <p>6.1-inch screen, 128 GB storage</p>}
        </>
      )}
    </Toggle>
  );
}
`,
          },
          note: "<code>useReducer((v) =&gt; !v, initial)</code> gives you a ready-made toggle function. React passes the click event to the reducer as its action, which this reducer simply ignores.",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `import { useState } from "react";
export function Toggle({ initial = false, children }) {
  const [on] = useState(initial);
  return <>{children}</>;
}
export default function App() {
  return <button>Show specs</button>;
}
`,
          },
        },
      ],
    },
    {
      id: "w11-03",
      title: "Controlled or uncontrolled? Both.",
      difficulty: 3,
      prompt: `<p>Finish the exported <code>QuantityPicker({ value, defaultValue = 1, onChange, min = 1, max = 10 })</code>. It renders a button <b>Decrease</b>, the text <b>Quantity: N</b> and a button <b>Increase</b>.</p>
<ul>
<li><b>Uncontrolled</b> (no <code>value</code> prop): it keeps its own state, starting at <code>defaultValue</code>.</li>
<li><b>Controlled</b> (<code>value</code> passed): it shows <code>value</code> and never changes on its own.</li>
<li>In both modes, clicking calls <code>onChange(next)</code> if it was passed.</li>
<li>Stay within <code>min</code>..<code>max</code>: disable <b>Decrease</b> at <code>min</code> and <b>Increase</b> at <code>max</code>.</li>
</ul>
<p>Then make <code>App</code> control it: AirBuds cost <b>$99</b>; show <b>Total: $99.00</b> and update it as the quantity changes (for example <b>Total: $198.00</b>).</p>`,
      hint: [
        "<code>const isControlled = value !== undefined;</code>",
        "<code>const current = isControlled ? value : inner;</code> and only call <code>setInner</code> when uncontrolled.",
        "App: <code>const [qty, setQty] = useState(1)</code>, then <code>&lt;QuantityPicker value={qty} onChange={setQty} /&gt;</code>.",
      ],
      files: {
        "App.jsx": `import { useState } from "react";

export function QuantityPicker({ value, defaultValue = 1, onChange, min = 1, max = 10 }) {
  const [qty, setQty] = useState(defaultValue);
  return (
    <div className="inline-flex items-center gap-3">
      <button onClick={() => setQty(qty - 1)}>Decrease</button>
      <span>Quantity: {qty}</span>
      <button onClick={() => setQty(qty + 1)}>Increase</button>
    </div>
  );
}

export default function App() {
  return (
    <div className="space-y-2 p-6">
      <h1 className="font-semibold">AirBuds Wireless</h1>
      <QuantityPicker />
      <p>Total: $99.00</p>
    </div>
  );
}
`,
      },
      tests: `
test("uncontrolled: starts at 1 and counts up", async () => {
  render(<mod.QuantityPicker />);
  expect(screen.getByText("Quantity: 1")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Increase" }));
  await user.click(screen.getByRole("button", { name: "Increase" }));
  expect(screen.getByText("Quantity: 3")).toBeInTheDocument();
});
test("uncontrolled: starts at defaultValue", () => {
  render(<mod.QuantityPicker defaultValue={4} />);
  expect(screen.getByText("Quantity: 4")).toBeInTheDocument();
});
test("controlled: shows value, calls onChange, doesn't change by itself", async () => {
  const onChange = fn();
  render(<mod.QuantityPicker value={5} onChange={onChange} />);
  await user.click(screen.getByRole("button", { name: "Increase" }));
  expect(onChange).toHaveBeenCalledWith(6);
  expect(screen.getByText("Quantity: 5")).toBeInTheDocument();
});
test("controlled: follows the parent's state", async () => {
  function Parent() {
    const [q, setQ] = React.useState(2);
    return <><mod.QuantityPicker value={q} onChange={setQ} /><p>parent {q}</p></>;
  }
  render(<Parent />);
  await user.click(screen.getByRole("button", { name: "Decrease" }));
  expect(screen.getByText("Quantity: 1")).toBeInTheDocument();
  expect(screen.getByText("parent 1")).toBeInTheDocument();
});
test("uncontrolled: also calls onChange", async () => {
  const onChange = fn();
  render(<mod.QuantityPicker onChange={onChange} />);
  await user.click(screen.getByRole("button", { name: "Increase" }));
  expect(onChange).toHaveBeenCalledWith(2);
});
test("disables the buttons at the limits", () => {
  render(<><mod.QuantityPicker defaultValue={1} /><mod.QuantityPicker defaultValue={10} max={10} /></>);
  const dec = screen.getAllByRole("button", { name: "Decrease" });
  const inc = screen.getAllByRole("button", { name: "Increase" });
  expect(dec[0]).toBeDisabled();
  expect(inc[0]).toBeEnabled();
  expect(inc[1]).toBeDisabled();
});
test("App: the total follows the quantity", async () => {
  render(<App />);
  expect(screen.getByText("Total: $99.00")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Increase" }));
  expect(screen.getByText("Total: $198.00")).toBeInTheDocument();
  expect(screen.getByText("Quantity: 2")).toBeInTheDocument();
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useState } from "react";

export function QuantityPicker({ value, defaultValue = 1, onChange, min = 1, max = 10 }) {
  const [inner, setInner] = useState(defaultValue);
  const isControlled = value !== undefined;
  const current = isControlled ? value : inner;

  function set(next) {
    if (next < min || next > max) return;
    if (!isControlled) setInner(next);
    onChange?.(next);
  }

  return (
    <div className="inline-flex items-center gap-3 rounded-lg border border-slate-200 px-3 py-1.5">
      <button disabled={current <= min} onClick={() => set(current - 1)} className="disabled:opacity-40">Decrease</button>
      <span className="font-medium">Quantity: {current}</span>
      <button disabled={current >= max} onClick={() => set(current + 1)} className="disabled:opacity-40">Increase</button>
    </div>
  );
}

export default function App() {
  const [qty, setQty] = useState(1);
  return (
    <div className="space-y-2 p-6">
      <h1 className="font-semibold">AirBuds Wireless</h1>
      <QuantityPicker value={qty} onChange={setQty} />
      <p>Total: \${(99 * qty).toFixed(2)}</p>
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useState } from "react";

type QuantityPickerProps = {
  value?: number;
  defaultValue?: number;
  onChange?: (next: number) => void;
  min?: number;
  max?: number;
};

export function QuantityPicker({ value, defaultValue = 1, onChange, min = 1, max = 10 }: QuantityPickerProps) {
  const [inner, setInner] = useState(defaultValue);
  const isControlled = value !== undefined;
  const current = isControlled ? value : inner;

  function set(next: number) {
    if (next < min || next > max) return;
    if (!isControlled) setInner(next);
    onChange?.(next);
  }

  return (
    <div className="inline-flex items-center gap-3 rounded-lg border border-slate-200 px-3 py-1.5">
      <button disabled={current <= min} onClick={() => set(current - 1)} className="disabled:opacity-40">Decrease</button>
      <span className="font-medium">Quantity: {current}</span>
      <button disabled={current >= max} onClick={() => set(current + 1)} className="disabled:opacity-40">Increase</button>
    </div>
  );
}

export default function App() {
  const [qty, setQty] = useState(1);
  return (
    <div className="space-y-2 p-6">
      <h1 className="font-semibold">AirBuds Wireless</h1>
      <QuantityPicker value={qty} onChange={setQty} />
      <p>Total: \${(99 * qty).toFixed(2)}</p>
    </div>
  );
}
`,
          },
          note: "This is the same contract <code>&lt;input&gt;</code> follows with <code>value</code> / <code>defaultValue</code>. In TypeScript, <code>value?: number</code> makes the prop optional.",
        },
        {
          label: "a reusable useControllableState hook",
          files: {
            "App.jsx": `import { useState } from "react";

function useControllableState(value, defaultValue, onChange) {
  const [inner, setInner] = useState(defaultValue);
  const isControlled = value !== undefined;
  const current = isControlled ? value : inner;
  const set = (next) => {
    if (!isControlled) setInner(next);
    onChange?.(next);
  };
  return [current, set];
}

export function QuantityPicker({ value, defaultValue = 1, onChange, min = 1, max = 10 }) {
  const [qty, setQty] = useControllableState(value, defaultValue, onChange);
  return (
    <div className="inline-flex items-center gap-3">
      <button disabled={qty <= min} onClick={() => setQty(qty - 1)}>Decrease</button>
      <span>Quantity: {qty}</span>
      <button disabled={qty >= max} onClick={() => setQty(qty + 1)}>Increase</button>
    </div>
  );
}

export default function App() {
  const [qty, setQty] = useState(1);
  return (
    <div className="p-6">
      <QuantityPicker value={qty} onChange={setQty} />
      <p>Total: \${(99 * qty).toFixed(2)}</p>
    </div>
  );
}
`,
          },
          note: "Component libraries (Radix, Chakra, React Aria) ship exactly this hook so every component supports both modes. The disabled buttons already enforce the limits, so the hook needs no range check.",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `import { useState } from "react";
export function QuantityPicker({ value, defaultValue = 1, onChange, min = 1, max = 10 }) {
  const [qty, setQty] = useState(value ?? defaultValue);
  function set(n) { setQty(n); onChange?.(n); }
  return (
    <div>
      <button disabled={qty <= min} onClick={() => set(qty - 1)}>Decrease</button>
      <span>Quantity: {qty}</span>
      <button disabled={qty >= max} onClick={() => set(qty + 1)}>Increase</button>
    </div>
  );
}
export default function App() {
  const [qty, setQty] = useState(1);
  return <div><QuantityPicker value={qty} onChange={setQty} /><p>Total: \${(99 * qty).toFixed(2)}</p></div>;
}
`,
          },
        },
      ],
    },
    {
      id: "w11-04",
      title: "Compound accordion",
      difficulty: 3,
      prompt: `<p>Build an FAQ accordion as compound components. Export <code>Accordion</code>, and attach the part as <code>Accordion.Item</code>.</p>
<ul>
<li><code>Accordion</code> remembers which item is open (none at first, <b>at most one</b> at a time) and shares it with context.</li>
<li><code>Accordion.Item({ id, title, children })</code> renders <code>&lt;h3&gt;&lt;button aria-expanded={…} aria-controls={id + "-panel"}&gt;{title}&lt;/button&gt;&lt;/h3&gt;</code>, and when open, a <code>&lt;div id={id + "-panel"} role="region" aria-label={title}&gt;</code> with the children.</li>
<li>Clicking an open item's button closes it.</li>
</ul>
<p><code>App</code> shows three items: <b>Shipping</b> (Free shipping over $50.), <b>Returns</b> (30-day returns.) and <b>Warranty</b> (2-year warranty.).</p>`,
      hint: [
        "<code>const AccordionContext = createContext(null);</code> and keep <code>openId</code> in <code>Accordion</code>'s state.",
        "In Item: <code>const { openId, setOpenId } = useContext(AccordionContext); const open = openId === id;</code>",
        "Toggle: <code>setOpenId(open ? null : id)</code>.",
      ],
      files: {
        "App.jsx": `import { createContext, useContext, useState } from "react";

export function Accordion({ children }) {
  return <div className="divide-y rounded-xl border">{children}</div>;
}

function Item({ id, title, children }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <h3>
        <button aria-expanded={open} aria-controls={id + "-panel"} onClick={() => setOpen(!open)}>
          {title}
        </button>
      </h3>
      {open && <div id={id + "-panel"} role="region" aria-label={title}>{children}</div>}
    </div>
  );
}
Accordion.Item = Item;

export default function App() {
  return (
    <div className="max-w-md p-6">
      <Accordion>
        <Accordion.Item id="shipping" title="Shipping">Free shipping over $50.</Accordion.Item>
        <Accordion.Item id="returns" title="Returns">30-day returns.</Accordion.Item>
        <Accordion.Item id="warranty" title="Warranty">2-year warranty.</Accordion.Item>
      </Accordion>
    </div>
  );
}
`,
      },
      tests: `
test("all items start closed", () => {
  render(<App />);
  expect(screen.queryByRole("region")).toBeNull();
  for (const name of ["Shipping", "Returns", "Warranty"])
    expect(screen.getByRole("button", { name })).toHaveAttribute("aria-expanded", "false");
});
test("clicking an item opens its panel", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Shipping" }));
  expect(screen.getByRole("region", { name: "Shipping" })).toHaveTextContent("Free shipping over $50.");
  expect(screen.getByRole("button", { name: "Shipping" })).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByRole("button", { name: "Shipping" })).toHaveAttribute("aria-controls", "shipping-panel");
  expect(screen.getByRole("region")).toHaveAttribute("id", "shipping-panel");
});
test("only one item is open at a time", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Shipping" }));
  await user.click(screen.getByRole("button", { name: "Returns" }));
  expect(screen.getAllByRole("region")).toHaveLength(1);
  expect(screen.getByRole("region", { name: "Returns" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Shipping" })).toHaveAttribute("aria-expanded", "false");
});
test("clicking the open item closes it", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Warranty" }));
  await user.click(screen.getByRole("button", { name: "Warranty" }));
  expect(screen.queryByRole("region")).toBeNull();
});
test("works with any items, even wrapped in other elements", async () => {
  render(
    <mod.Accordion>
      <section><mod.Accordion.Item id="a" title="Alpha">aaa</mod.Accordion.Item></section>
      <mod.Accordion.Item id="b" title="Beta">bbb</mod.Accordion.Item>
    </mod.Accordion>
  );
  await user.click(screen.getByRole("button", { name: "Alpha" }));
  await user.click(screen.getByRole("button", { name: "Beta" }));
  expect(screen.queryByText("aaa")).toBeNull();
  expect(screen.getByText("bbb")).toBeInTheDocument();
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { createContext, useContext, useState } from "react";

const AccordionContext = createContext(null);

export function Accordion({ children }) {
  const [openId, setOpenId] = useState(null);
  return (
    <AccordionContext value={{ openId, setOpenId }}>
      <div className="divide-y divide-slate-200 rounded-xl border border-slate-200">{children}</div>
    </AccordionContext>
  );
}

function Item({ id, title, children }) {
  const ctx = useContext(AccordionContext);
  if (!ctx) throw new Error("Accordion.Item must be used inside <Accordion>");
  const open = ctx.openId === id;
  return (
    <div>
      <h3>
        <button
          aria-expanded={open}
          aria-controls={id + "-panel"}
          onClick={() => ctx.setOpenId(open ? null : id)}
          className="flex w-full justify-between px-4 py-3 text-left font-medium"
        >
          {title}
          <span aria-hidden="true">{open ? "-" : "+"}</span>
        </button>
      </h3>
      {open && (
        <div id={id + "-panel"} role="region" aria-label={title} className="px-4 pb-4 text-slate-600">
          {children}
        </div>
      )}
    </div>
  );
}
Accordion.Item = Item;

export default function App() {
  return (
    <div className="max-w-md p-6">
      <Accordion>
        <Accordion.Item id="shipping" title="Shipping">Free shipping over $50.</Accordion.Item>
        <Accordion.Item id="returns" title="Returns">30-day returns.</Accordion.Item>
        <Accordion.Item id="warranty" title="Warranty">2-year warranty.</Accordion.Item>
      </Accordion>
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { createContext, useContext, useState } from "react";

type AccordionState = { openId: string | null; setOpenId: (id: string | null) => void };
const AccordionContext = createContext<AccordionState | null>(null);

export function Accordion({ children }: { children: React.ReactNode }) {
  const [openId, setOpenId] = useState<string | null>(null);
  return (
    <AccordionContext value={{ openId, setOpenId }}>
      <div className="divide-y divide-slate-200 rounded-xl border border-slate-200">{children}</div>
    </AccordionContext>
  );
}

type ItemProps = { id: string; title: string; children: React.ReactNode };

function Item({ id, title, children }: ItemProps) {
  const ctx = useContext(AccordionContext);
  if (!ctx) throw new Error("Accordion.Item must be used inside <Accordion>");
  const open = ctx.openId === id;
  return (
    <div>
      <h3>
        <button
          aria-expanded={open}
          aria-controls={id + "-panel"}
          onClick={() => ctx.setOpenId(open ? null : id)}
          className="flex w-full justify-between px-4 py-3 text-left font-medium"
        >
          {title}
        </button>
      </h3>
      {open && (
        <div id={id + "-panel"} role="region" aria-label={title} className="px-4 pb-4 text-slate-600">
          {children}
        </div>
      )}
    </div>
  );
}
Accordion.Item = Item;

export default function App() {
  return (
    <div className="max-w-md p-6">
      <Accordion>
        <Accordion.Item id="shipping" title="Shipping">Free shipping over $50.</Accordion.Item>
        <Accordion.Item id="returns" title="Returns">30-day returns.</Accordion.Item>
        <Accordion.Item id="warranty" title="Warranty">2-year warranty.</Accordion.Item>
      </Accordion>
    </div>
  );
}
`,
          },
          note: "Lifting <code>openId</code> into the parent is what makes \"at most one open\" possible: siblings can't see each other's state. The thrown error gives a clear message when an Item is used on its own.",
        },
        {
          label: "allow several open (a Set of ids)",
          files: {
            "App.jsx": `import { createContext, useContext, useState } from "react";

const AccordionContext = createContext(null);

export function Accordion({ multiple = false, children }) {
  const [open, setOpen] = useState(() => new Set());
  function toggle(id) {
    setOpen((prev) => {
      const next = new Set(multiple ? prev : []);
      if (prev.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }
  return <AccordionContext value={{ open, toggle }}><div>{children}</div></AccordionContext>;
}

function Item({ id, title, children }) {
  const { open, toggle } = useContext(AccordionContext);
  const isOpen = open.has(id);
  return (
    <div>
      <h3>
        <button aria-expanded={isOpen} aria-controls={id + "-panel"} onClick={() => toggle(id)}>{title}</button>
      </h3>
      {isOpen && <div id={id + "-panel"} role="region" aria-label={title}>{children}</div>}
    </div>
  );
}
Accordion.Item = Item;

export default function App() {
  return (
    <Accordion>
      <Accordion.Item id="shipping" title="Shipping">Free shipping over $50.</Accordion.Item>
      <Accordion.Item id="returns" title="Returns">30-day returns.</Accordion.Item>
      <Accordion.Item id="warranty" title="Warranty">2-year warranty.</Accordion.Item>
    </Accordion>
  );
}
`,
          },
          note: "Storing a <code>Set</code> of open ids lets one prop, <code>multiple</code>, switch between \"one at a time\" and \"many\". Always build a <i>new</i> Set: mutating the old one wouldn't re-render.",
        },
      ],
    },
    {
      id: "w11-05",
      title: "A modal in a portal",
      difficulty: 3,
      prompt: `<p>Finish the exported <code>Modal({ title, onClose, children })</code>. The parent renders it only while it should be open.</p>
<ul>
<li>Render it into <code>document.body</code> with <code>createPortal</code> (from <code>react-dom</code>), not inside the parent's markup.</li>
<li>The dialog element has <code>role="dialog"</code>, <code>aria-modal="true"</code>, and is named by an <code>&lt;h2&gt;</code> with the <code>title</code> (<code>aria-labelledby</code>).</li>
<li>A <b>Close</b> button calls <code>onClose</code>, and so does pressing <kbd>Escape</kbd>.</li>
<li>When the modal unmounts, Escape must no longer call <code>onClose</code> (clean up your listener).</li>
</ul>
<p><code>App</code>: a <b>View cart</b> button opens a modal titled <b>Your cart</b> with the text <b>2 items</b>.</p>`,
      hint: [
        "<code>return createPortal(&lt;div role=\"dialog\" …&gt;…&lt;/div&gt;, document.body);</code>",
        "Escape: in <code>useEffect</code>, <code>document.addEventListener(\"keydown\", onKey)</code> and return a cleanup that removes it.",
      ],
      files: {
        "App.jsx": `import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

export function Modal({ title, onClose, children }) {
  return (
    <div>
      <h2>{title}</h2>
      {children}
      <button onClick={onClose}>Close</button>
    </div>
  );
}

export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <div className="p-6">
      <button onClick={() => setOpen(true)} className="rounded-lg border px-3 py-1.5">View cart</button>
      {open && <Modal title="Your cart" onClose={() => setOpen(false)}>2 items</Modal>}
    </div>
  );
}
`,
      },
      tests: `
test("View cart opens a dialog named Your cart", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "View cart" }));
  const dialog = screen.getByRole("dialog", { name: "Your cart" });
  expect(dialog).toHaveTextContent("2 items");
  expect(dialog).toHaveAttribute("aria-modal", "true");
});
test("the dialog is rendered into document.body, outside the app", async () => {
  const { container } = render(<App />);
  await user.click(screen.getByRole("button", { name: "View cart" }));
  const dialog = screen.getByRole("dialog");
  expect(container.contains(dialog)).toBe(false);
  expect(document.body.contains(dialog)).toBe(true);
});
test("Close closes it", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "View cart" }));
  await user.click(screen.getByRole("button", { name: "Close" }));
  expect(screen.queryByRole("dialog")).toBeNull();
});
test("Escape closes it", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "View cart" }));
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).toBeNull();
});
test("Modal calls onClose on Escape, and stops listening after it unmounts", async () => {
  const onClose = fn();
  const { unmount } = render(<mod.Modal title="T" onClose={onClose}>x</mod.Modal>);
  await user.keyboard("{Escape}");
  expect(onClose).toHaveBeenCalledTimes(1);
  unmount();
  await user.keyboard("{Escape}");
  expect(onClose).toHaveBeenCalledTimes(1);
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

export function Modal({ title, onClose, children }) {
  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 grid place-items-center bg-black/40">
      <div role="dialog" aria-modal="true" aria-labelledby="modal-title" className="w-80 rounded-xl bg-white p-5 shadow-xl">
        <h2 id="modal-title" className="text-lg font-semibold">{title}</h2>
        <div className="py-3 text-slate-600">{children}</div>
        <button onClick={onClose} className="rounded-lg bg-blue-600 px-3 py-1.5 text-white">Close</button>
      </div>
    </div>,
    document.body
  );
}

export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <div className="p-6">
      <button onClick={() => setOpen(true)} className="rounded-lg border px-3 py-1.5">View cart</button>
      {open && <Modal title="Your cart" onClose={() => setOpen(false)}>2 items</Modal>}
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

type ModalProps = { title: string; onClose: () => void; children: React.ReactNode };

export function Modal({ title, onClose, children }: ModalProps) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 grid place-items-center bg-black/40">
      <div role="dialog" aria-modal="true" aria-labelledby="modal-title" className="w-80 rounded-xl bg-white p-5 shadow-xl">
        <h2 id="modal-title" className="text-lg font-semibold">{title}</h2>
        <div className="py-3 text-slate-600">{children}</div>
        <button onClick={onClose} className="rounded-lg bg-blue-600 px-3 py-1.5 text-white">Close</button>
      </div>
    </div>,
    document.body
  );
}

export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <div className="p-6">
      <button onClick={() => setOpen(true)} className="rounded-lg border px-3 py-1.5">View cart</button>
      {open && <Modal title="Your cart" onClose={() => setOpen(false)}>2 items</Modal>}
    </div>
  );
}
`,
          },
          note: "The listener lives on <code>document</code>, so Escape works wherever focus is. The cleanup is essential: without it every opened modal leaves a listener behind. In TypeScript the DOM event type is <code>KeyboardEvent</code> (not React's).",
        },
        {
          label: "focus the dialog and use onKeyDown",
          files: {
            "App.jsx": `import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export function Modal({ title, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const opener = document.activeElement;
    ref.current.focus();
    return () => opener?.focus?.();
  }, []);

  return createPortal(
    <div
      ref={ref}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onKeyDown={(e) => e.key === "Escape" && onClose()}
      className="fixed inset-x-0 top-20 mx-auto w-80 rounded-xl bg-white p-5 shadow-xl outline-none"
    >
      <h2 id="modal-title">{title}</h2>
      <div>{children}</div>
      <button onClick={onClose}>Close</button>
    </div>,
    document.body
  );
}

export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <div className="p-6">
      <button onClick={() => setOpen(true)}>View cart</button>
      {open && <Modal title="Your cart" onClose={() => setOpen(false)}>2 items</Modal>}
    </div>
  );
}
`,
          },
          note: "Moving focus into the dialog (and back to the opener on close) is what screen-reader and keyboard users need. Here the keydown handler is a normal React prop, so React removes it for you; the trade-off is that Escape only works while focus is inside the dialog.",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
export function Modal({ title, onClose, children }) {
  useEffect(() => {
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") onClose(); });
  }, []);
  return createPortal(
    <div role="dialog" aria-modal="true" aria-labelledby="t"><h2 id="t">{title}</h2>{children}<button onClick={onClose}>Close</button></div>,
    document.body
  );
}
export default function App() {
  const [open, setOpen] = useState(false);
  return <div><button onClick={() => setOpen(true)}>View cart</button>{open && <Modal title="Your cart" onClose={() => setOpen(false)}>2 items</Modal>}</div>;
}
`,
          },
        },
      ],
    },
    {
      id: "w11-06",
      title: "An error boundary with retry",
      difficulty: 3,
      prompt: `<p>Finish the exported class component <code>ErrorBoundary</code>:</p>
<ul>
<li>With no error, it renders its <code>children</code>.</li>
<li>When a child throws while rendering, it renders <code>&lt;div role="alert"&gt;</code> containing <b>Something went wrong: </b> followed by the error's <code>message</code>, and a button <b>Try again</b>.</li>
<li><b>Try again</b> clears the error so the children render again.</li>
<li>If an <code>onError</code> prop is passed, call it with the error (use <code>componentDidCatch</code>).</li>
</ul>
<p><code>App</code> wraps a broken <code>PriceTag</code> so the rest of the page keeps working.</p>`,
      hint: [
        "<code>static getDerivedStateFromError(error) { return { error }; }</code>",
        "<code>componentDidCatch(error) { this.props.onError?.(error); }</code>",
        "Try again: <code>onClick={() =&gt; this.setState({ error: null })}</code>",
      ],
      files: {
        "App.jsx": `import { Component } from "react";

export class ErrorBoundary extends Component {
  state = { error: null };

  render() {
    return this.props.children;
  }
}

function PriceTag({ price }) {
  return <p>\${price.toFixed(2)}</p>;
}

export default function App() {
  return (
    <div className="space-y-3 p-6">
      <h1 className="font-semibold">Nova X1 Smartphone</h1>
      <ErrorBoundary>
        <PriceTag price={null} />
      </ErrorBoundary>
      <p>Free shipping over $50.</p>
    </div>
  );
}
`,
      },
      tests: `
let shouldThrow = true;
function Flaky() {
  if (shouldThrow) throw new Error("Price service down");
  return <p>Fine now</p>;
}
test("renders the children when nothing throws", () => {
  render(<mod.ErrorBoundary><p>All good</p></mod.ErrorBoundary>);
  expect(screen.getByText("All good")).toBeInTheDocument();
});
test("shows the fallback with the error message", () => {
  shouldThrow = true;
  render(<mod.ErrorBoundary><Flaky /></mod.ErrorBoundary>);
  expect(screen.getByRole("alert")).toHaveTextContent("Something went wrong: Price service down");
});
test("calls onError with the error", () => {
  shouldThrow = true;
  const onError = fn();
  render(<mod.ErrorBoundary onError={onError}><Flaky /></mod.ErrorBoundary>);
  expect(onError).toHaveBeenCalled();
  expect(onError.mock.calls[0][0].message).toBe("Price service down");
});
test("Try again renders the children again", async () => {
  shouldThrow = true;
  render(<mod.ErrorBoundary><Flaky /></mod.ErrorBoundary>);
  shouldThrow = false;
  await user.click(screen.getByRole("button", { name: "Try again" }));
  expect(screen.getByText("Fine now")).toBeInTheDocument();
  expect(screen.queryByRole("alert")).toBeNull();
});
test("App keeps the rest of the page working", () => {
  render(<App />);
  expect(screen.getByRole("alert")).toHaveTextContent("Something went wrong");
  expect(screen.getByText("Free shipping over $50.")).toBeInTheDocument();
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { Component } from "react";

export class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    this.props.onError?.(error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
          <p>Something went wrong: {this.state.error.message}</p>
          <button onClick={() => this.setState({ error: null })} className="mt-2 font-medium underline">
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function PriceTag({ price }) {
  return <p>\${price.toFixed(2)}</p>;
}

export default function App() {
  return (
    <div className="space-y-3 p-6">
      <h1 className="font-semibold">Nova X1 Smartphone</h1>
      <ErrorBoundary onError={(e) => console.log("Logged:", e.message)}>
        <PriceTag price={null} />
      </ErrorBoundary>
      <p>Free shipping over $50.</p>
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { Component, type ErrorInfo } from "react";

type Props = { children: React.ReactNode; onError?: (error: Error, info: ErrorInfo) => void };
type State = { error: Error | null };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    this.props.onError?.(error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
          <p>Something went wrong: {this.state.error.message}</p>
          <button onClick={() => this.setState({ error: null })} className="mt-2 font-medium underline">
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function PriceTag({ price }: { price: number | null }) {
  return <p>\${price!.toFixed(2)}</p>;
}

export default function App() {
  return (
    <div className="space-y-3 p-6">
      <h1 className="font-semibold">Nova X1 Smartphone</h1>
      <ErrorBoundary onError={(e) => console.log("Logged:", e.message)}>
        <PriceTag price={null} />
      </ErrorBoundary>
      <p>Free shipping over $50.</p>
    </div>
  );
}
`,
          },
          note: "<code>getDerivedStateFromError</code> switches to the fallback during rendering; <code>componentDidCatch</code> runs afterwards for side effects such as logging. <code>Component&lt;Props, State&gt;</code> types the class in TypeScript.",
        },
      ],
      explain: "In production you would wrap each independent area (product details, reviews, recommendations) in its own boundary, so one failing widget doesn't take the whole page down. Remember that boundaries don't catch errors in event handlers or async code.",
    },
    {
      id: "w11-07",
      title: "Lazy-loaded reviews",
      difficulty: 2,
      prompt: `<p>The reviews section is rarely opened, so its code shouldn't load up front. Change <code>App</code> so that:</p>
<ul>
<li><code>Reviews</code> is loaded with <code>lazy()</code>. To make the loading visible, use the provided <code>wait</code> helper: <code>lazy(() =&gt; wait(300).then(() =&gt; import("./Reviews")))</code>.</li>
<li>Nothing from the reviews shows until the <b>Show reviews</b> button is clicked.</li>
<li>While the code loads, a <code>&lt;Suspense&gt;</code> fallback shows <b>Loading reviews...</b></li>
</ul>`,
      hint: ["Remove the normal <code>import Reviews from \"./Reviews\"</code> line.", "<code>&lt;Suspense fallback={&lt;p&gt;Loading reviews...&lt;/p&gt;}&gt;&lt;Reviews /&gt;&lt;/Suspense&gt;</code>"],
      files: {
        "App.jsx": `import { lazy, Suspense, useState } from "react";
import Reviews from "./Reviews";

export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export default function App() {
  const [show, setShow] = useState(false);
  return (
    <div className="space-y-3 p-6">
      <h1 className="text-xl font-semibold">Nova X1 Smartphone</h1>
      <button onClick={() => setShow(true)} className="rounded-lg border px-3 py-1.5">Show reviews</button>
      {show && <Reviews />}
    </div>
  );
}
`,
        "Reviews.jsx": `export default function Reviews() {
  return (
    <section>
      <h2 className="font-semibold">Reviews</h2>
      <p>4.6 out of 5 from 214 reviews.</p>
    </section>
  );
}
`,
      },
      tests: `
test("shows no reviews before the click", () => {
  render(<App />);
  expect(screen.queryByRole("heading", { name: "Reviews" })).toBeNull();
});
test("shows the fallback while loading, then the reviews", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Show reviews" }));
  expect(screen.getByText("Loading reviews...")).toBeInTheDocument();
  expect(await screen.findByRole("heading", { name: "Reviews" })).toBeInTheDocument();
  expect(screen.queryByText("Loading reviews...")).toBeNull();
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { lazy, Suspense, useState } from "react";

export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const Reviews = lazy(() => wait(300).then(() => import("./Reviews")));

export default function App() {
  const [show, setShow] = useState(false);
  return (
    <div className="space-y-3 p-6">
      <h1 className="text-xl font-semibold">Nova X1 Smartphone</h1>
      <button onClick={() => setShow(true)} className="rounded-lg border px-3 py-1.5">Show reviews</button>
      {show && (
        <Suspense fallback={<p className="text-slate-400">Loading reviews...</p>}>
          <Reviews />
        </Suspense>
      )}
    </div>
  );
}
`,
          },
          note: "<code>lazy</code> sits at the top level of the module, so it's created once. In a real app it's just <code>lazy(() =&gt; import(\"./Reviews\"))</code>: the bundler splits that file into its own chunk.",
        },
        {
          label: "Suspense around the whole section",
          files: {
            "App.jsx": `import { lazy, Suspense, useState } from "react";

export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const Reviews = lazy(() => wait(300).then(() => import("./Reviews")));

export default function App() {
  const [show, setShow] = useState(false);
  return (
    <Suspense fallback={<p>Loading reviews...</p>}>
      <div className="space-y-3 p-6">
        <h1>Nova X1 Smartphone</h1>
        <button onClick={() => setShow(true)}>Show reviews</button>
        {show && <Reviews />}
      </div>
    </Suspense>
  );
}
`,
          },
          note: "This passes too, but the whole page (heading and button included) is replaced by the fallback while the reviews load. Put Suspense as close to the lazy part as you can.",
        },
      ],
    },
    {
      id: "w11-08",
      title: "A polymorphic Button",
      difficulty: 2,
      prompt: `<p>Finish the exported <code>Button({ as = "button", variant = "primary", className = "", ...rest })</code>:</p>
<ul>
<li>Render the element or component given by <code>as</code> (a tag name such as <code>"a"</code>, or a component).</li>
<li>Always add the classes <code>rounded-lg px-4 py-2 font-medium</code>.</li>
<li><code>variant="primary"</code> adds <code>bg-blue-600 text-white</code>; <code>variant="secondary"</code> adds <code>bg-slate-100 text-slate-900</code>.</li>
<li>Append any extra <code>className</code>, and pass all other props (<code>href</code>, <code>onClick</code>, <code>type</code>…) through.</li>
</ul>`,
      hint: ["JSX needs a capitalised name: <code>const Tag = as;</code> then <code>&lt;Tag … /&gt;</code>.", "Build the class string with an array: <code>[base, variants[variant], className].join(\" \")</code>."],
      files: {
        "App.jsx": `export function Button({ children, ...rest }) {
  return <button className="rounded-lg px-4 py-2 font-medium bg-blue-600 text-white">{children}</button>;
}

export default function App() {
  return (
    <div className="flex gap-3 p-6">
      <Button onClick={() => console.log("added")}>Add to cart</Button>
      <Button as="a" href="#deals" variant="secondary">See deals</Button>
    </div>
  );
}
`,
      },
      tests: `
test("renders a primary button by default", () => {
  render(<mod.Button>Buy</mod.Button>);
  const b = screen.getByRole("button", { name: "Buy" });
  expect(b).toHaveClass("rounded-lg", "px-4", "py-2", "font-medium", "bg-blue-600", "text-white");
});
test("as=\\"a\\" renders a link with its href", () => {
  render(<mod.Button as="a" href="/deals">Deals</mod.Button>);
  const link = screen.getByRole("link", { name: "Deals" });
  expect(link).toHaveAttribute("href", "/deals");
  expect(link).toHaveClass("rounded-lg", "bg-blue-600");
});
test("variant secondary uses the secondary colours", () => {
  render(<mod.Button variant="secondary">Later</mod.Button>);
  const b = screen.getByRole("button");
  expect(b).toHaveClass("bg-slate-100", "text-slate-900");
  expect(b).not.toHaveClass("bg-blue-600");
});
test("appends an extra className", () => {
  render(<mod.Button className="w-full">Wide</mod.Button>);
  expect(screen.getByRole("button")).toHaveClass("w-full", "rounded-lg");
});
test("passes other props through", async () => {
  const onClick = fn();
  render(<mod.Button type="submit" onClick={onClick}>Go</mod.Button>);
  await user.click(screen.getByRole("button"));
  expect(onClick).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("button")).toHaveAttribute("type", "submit");
});
test("accepts a component in as", () => {
  function Fancy(props) { return <span data-testid="fancy" {...props} />; }
  render(<mod.Button as={Fancy}>Hi</mod.Button>);
  expect(screen.getByTestId("fancy")).toHaveClass("rounded-lg");
  expect(screen.getByTestId("fancy")).toHaveTextContent("Hi");
});`,
      solutions: [
        {
          files: {
            "App.jsx": `const VARIANTS = {
  primary: "bg-blue-600 text-white hover:bg-blue-700",
  secondary: "bg-slate-100 text-slate-900 hover:bg-slate-200",
};

export function Button({ as = "button", variant = "primary", className = "", ...rest }) {
  const Tag = as;
  const classes = ["rounded-lg px-4 py-2 font-medium", VARIANTS[variant], className].filter(Boolean).join(" ");
  return <Tag className={classes} {...rest} />;
}

export default function App() {
  return (
    <div className="flex gap-3 p-6">
      <Button onClick={() => console.log("added")}>Add to cart</Button>
      <Button as="a" href="#deals" variant="secondary">See deals</Button>
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import type { ComponentPropsWithoutRef, ElementType } from "react";

const VARIANTS = {
  primary: "bg-blue-600 text-white hover:bg-blue-700",
  secondary: "bg-slate-100 text-slate-900 hover:bg-slate-200",
};

type ButtonProps<T extends ElementType> = {
  as?: T;
  variant?: keyof typeof VARIANTS;
  className?: string;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "className">;

export function Button<T extends ElementType = "button">({ as, variant = "primary", className = "", ...rest }: ButtonProps<T>) {
  const Tag: ElementType = as || "button";
  const classes = ["rounded-lg px-4 py-2 font-medium", VARIANTS[variant], className].filter(Boolean).join(" ");
  return <Tag className={classes} {...rest} />;
}

export default function App() {
  return (
    <div className="flex gap-3 p-6">
      <Button onClick={() => console.log("added")}>Add to cart</Button>
      <Button as="a" href="#deals" variant="secondary">See deals</Button>
    </div>
  );
}
`,
          },
          note: "<code>children</code> travels inside <code>rest</code>, so it doesn't need special handling. The TypeScript version is generic: with <code>as=\"a\"</code> it accepts <code>href</code>, with the default it accepts button props.",
        },
        {
          label: "createElement",
          files: {
            "App.jsx": `import { createElement } from "react";

const VARIANTS = { primary: "bg-blue-600 text-white", secondary: "bg-slate-100 text-slate-900" };

export function Button({ as = "button", variant = "primary", className = "", ...rest }) {
  return createElement(as, {
    ...rest,
    className: "rounded-lg px-4 py-2 font-medium " + VARIANTS[variant] + (className ? " " + className : ""),
  });
}

export default function App() {
  return (
    <div className="flex gap-3 p-6">
      <Button>Add to cart</Button>
      <Button as="a" href="#deals" variant="secondary">See deals</Button>
    </div>
  );
}
`,
          },
          note: "JSX compiles to <code>createElement(type, props)</code>, so calling it directly avoids the capital-letter rule. Most people find the JSX version easier to read.",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `const VARIANTS = { primary: "bg-blue-600 text-white", secondary: "bg-slate-100 text-slate-900" };
export function Button({ as = "button", variant = "primary", className = "", ...rest }) {
  return <as className={"rounded-lg px-4 py-2 font-medium " + VARIANTS[variant] + " " + className} {...rest} />;
}
export default function App() {
  return <Button>Add to cart</Button>;
}
`,
          },
        },
      ],
    },
    {
      id: "w11-09",
      title: "A higher-order component",
      difficulty: 2,
      prompt: `<p>Write the exported function <code>withLoading(Component)</code>. It returns a new component that:</p>
<ul>
<li>shows <code>&lt;p role="status"&gt;Loading...&lt;/p&gt;</code> when its <code>isLoading</code> prop is true;</li>
<li>otherwise renders <code>Component</code> with all the other props, <b>without</b> passing <code>isLoading</code> on;</li>
<li>has the <code>displayName</code> <code>withLoading(Name)</code>, where <code>Name</code> is the wrapped component's <code>displayName</code> or <code>name</code>.</li>
</ul>`,
      hint: ["Inside, define <code>function WithLoading({ isLoading, ...props }) { … }</code> and return it.", "<code>WithLoading.displayName = \"withLoading(\" + (Component.displayName || Component.name) + \")\";</code>"],
      files: {
        "App.jsx": `export function withLoading(Component) {
  return Component;
}

function ProductList({ items }) {
  return (
    <ul className="list-disc pl-6">
      {items.map((name) => <li key={name}>{name}</li>)}
    </ul>
  );
}

const ProductListWithLoading = withLoading(ProductList);

export default function App() {
  return (
    <div className="space-y-4 p-6">
      <ProductListWithLoading isLoading={true} items={[]} />
      <ProductListWithLoading isLoading={false} items={["Yoga Mat", "Air Fryer 5L"]} />
    </div>
  );
}
`,
      },
      tests: `
function ProductList({ items }) { return <ul>{items.map((n) => <li key={n}>{n}</li>)}</ul>; }
test("shows Loading... while isLoading is true", () => {
  const Wrapped = mod.withLoading(ProductList);
  render(<Wrapped isLoading={true} items={["A"]} />);
  expect(screen.getByRole("status")).toHaveTextContent("Loading...");
  expect(screen.queryByRole("listitem")).toBeNull();
});
test("renders the wrapped component with its props", () => {
  const Wrapped = mod.withLoading(ProductList);
  render(<Wrapped isLoading={false} items={["Yoga Mat", "Air Fryer 5L"]} />);
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
  expect(screen.queryByRole("status")).toBeNull();
});
test("does not pass isLoading on", () => {
  const inner = fn(() => null);
  const Wrapped = mod.withLoading(inner);
  render(<Wrapped isLoading={false} title="x" />);
  expect(inner.mock.calls[0][0]).toEqual({ title: "x" });
});
test("sets a helpful displayName", () => {
  expect(mod.withLoading(ProductList).displayName).toBe("withLoading(ProductList)");
  function Other() { return null; }
  Other.displayName = "FancyName";
  expect(mod.withLoading(Other).displayName).toBe("withLoading(FancyName)");
});`,
      solutions: [
        {
          files: {
            "App.jsx": `export function withLoading(Component) {
  function WithLoading({ isLoading, ...props }) {
    if (isLoading) return <p role="status" className="text-slate-500">Loading...</p>;
    return <Component {...props} />;
  }
  WithLoading.displayName = "withLoading(" + (Component.displayName || Component.name) + ")";
  return WithLoading;
}

function ProductList({ items }) {
  return (
    <ul className="list-disc pl-6">
      {items.map((name) => <li key={name}>{name}</li>)}
    </ul>
  );
}

const ProductListWithLoading = withLoading(ProductList);

export default function App() {
  return (
    <div className="space-y-4 p-6">
      <ProductListWithLoading isLoading={true} items={[]} />
      <ProductListWithLoading isLoading={false} items={["Yoga Mat", "Air Fryer 5L"]} />
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import type { ComponentType } from "react";

export function withLoading<P extends object>(Component: ComponentType<P>) {
  function WithLoading({ isLoading, ...props }: P & { isLoading?: boolean }) {
    if (isLoading) return <p role="status" className="text-slate-500">Loading...</p>;
    return <Component {...(props as P)} />;
  }
  WithLoading.displayName = "withLoading(" + (Component.displayName || Component.name) + ")";
  return WithLoading;
}

function ProductList({ items }: { items: string[] }) {
  return (
    <ul className="list-disc pl-6">
      {items.map((name) => <li key={name}>{name}</li>)}
    </ul>
  );
}

const ProductListWithLoading = withLoading(ProductList);

export default function App() {
  return (
    <div className="space-y-4 p-6">
      <ProductListWithLoading isLoading={true} items={[]} />
      <ProductListWithLoading isLoading={false} items={["Yoga Mat", "Air Fryer 5L"]} />
    </div>
  );
}
`,
          },
          note: "Destructuring <code>isLoading</code> out of the props keeps it from leaking into the wrapped component. The TypeScript version is generic over the wrapped component's props <code>P</code>.",
        },
        {
          label: "the hook version you'd write today",
          files: {
            "App.jsx": `export function withLoading(Component) {
  const WithLoading = ({ isLoading, ...props }) =>
    isLoading ? <p role="status">Loading...</p> : <Component {...props} />;
  WithLoading.displayName = "withLoading(" + (Component.displayName || Component.name) + ")";
  return WithLoading;
}

// Modern alternative: no wrapper at all, the component decides.
function ProductList({ items, isLoading }) {
  if (isLoading) return <p role="status">Loading...</p>;
  return <ul>{items.map((name) => <li key={name}>{name}</li>)}</ul>;
}

export default function App() {
  return <ProductList isLoading={false} items={["Yoga Mat"]} />;
}
`,
          },
          note: "The HOC still passes, but notice the simpler alternative below it: with hooks and plain props, many HOCs become unnecessary.",
        },
      ],
    },
    {
      id: "w11-10",
      title: "BOSS: Product page with tabs and a modal",
      difficulty: 4,
      prompt: `<p>Build the Nova X1 product page. Export <code>Tabs</code> as compound components and use it with a modal in <code>App</code>.</p>
<p><b>Tabs</b> (<code>Tabs({ defaultValue, children })</code>, <code>Tabs.List</code>, <code>Tabs.Tab({ value })</code>, <code>Tabs.Panel({ value })</code>):</p>
<ul>
<li><code>Tabs.List</code> renders <code>role="tablist"</code>.</li>
<li><code>Tabs.Tab</code> renders a button with <code>role="tab"</code>, <code>id="tab-" + value</code>, <code>aria-controls="panel-" + value</code> and <code>aria-selected</code>; clicking selects it.</li>
<li><code>Tabs.Panel</code> renders only when selected: <code>role="tabpanel"</code>, <code>id="panel-" + value</code>, <code>aria-labelledby="tab-" + value</code>.</li>
<li><kbd>ArrowRight</kbd> / <kbd>ArrowLeft</kbd> on a tab selects <b>and focuses</b> the next / previous tab, wrapping around.</li>
</ul>
<p><b>App</b>:</p>
<ul>
<li>An <code>&lt;h1&gt;</code> <b>Nova X1 Smartphone</b> and tabs <b>Details</b> (6.1-inch display, 128 GB storage.), <b>Reviews</b> (4.6 out of 5 from 214 reviews.) and <b>Shipping</b> (Ships in 1-2 days.), with Details selected first.</li>
<li>A button <b>Ask a question</b> opens a dialog in a portal on <code>document.body</code>: <code>role="dialog"</code>, <code>aria-modal="true"</code>, named <b>Ask a question</b>, with a textarea labelled <b>Your question</b> that gets focus when it opens.</li>
<li><b>Cancel</b> and <kbd>Escape</kbd> close it and return focus to the <b>Ask a question</b> button.</li>
<li><b>Send</b> closes it and shows <code>role="status"</code> text <b>Thanks! We'll answer within 24 hours.</b></li>
</ul>`,
      hint: [
        "Tabs: a context holding <code>{ value, setValue }</code>, like the lesson example.",
        "Arrow keys: in the tab's <code>onKeyDown</code>, collect <code>[...e.currentTarget.parentElement.querySelectorAll('[role=\"tab\"]')]</code>, find the next one, then <code>next.focus(); next.click();</code>.",
        "Focus return: in the modal's effect save <code>document.activeElement</code> before focusing the textarea, and call <code>.focus()</code> on it in the cleanup.",
      ],
      files: {
        "App.jsx": `import { createContext, useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export function Tabs({ defaultValue, children }) {
  return <div>{children}</div>;
}
Tabs.List = function TabList({ children }) {
  return <div>{children}</div>;
};
Tabs.Tab = function Tab({ value, children }) {
  return <button>{children}</button>;
};
Tabs.Panel = function Panel({ value, children }) {
  return null;
};

export default function App() {
  return (
    <main className="mx-auto max-w-xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Nova X1 Smartphone</h1>
      {/* tabs and the "Ask a question" modal go here */}
    </main>
  );
}
`,
      },
      tests: `
test("Details is selected first", () => {
  render(<App />);
  expect(screen.getByRole("heading", { level: 1, name: "Nova X1 Smartphone" })).toBeInTheDocument();
  expect(screen.getByRole("tablist")).toBeInTheDocument();
  expect(screen.getByRole("tab", { name: "Details" })).toHaveAttribute("aria-selected", "true");
  expect(screen.getByRole("tabpanel")).toHaveTextContent("6.1-inch display, 128 GB storage.");
});
test("clicking a tab shows only its panel", async () => {
  render(<App />);
  await user.click(screen.getByRole("tab", { name: "Reviews" }));
  expect(screen.getAllByRole("tabpanel")).toHaveLength(1);
  expect(screen.getByRole("tabpanel")).toHaveTextContent("4.6 out of 5 from 214 reviews.");
  expect(screen.getByRole("tab", { name: "Details" })).toHaveAttribute("aria-selected", "false");
});
test("tabs and panels are wired together", async () => {
  render(<App />);
  await user.click(screen.getByRole("tab", { name: "Shipping" }));
  const tab = screen.getByRole("tab", { name: "Shipping" });
  const panel = screen.getByRole("tabpanel");
  expect(tab).toHaveAttribute("id", "tab-" + tab.getAttribute("aria-controls").replace("panel-", ""));
  expect(panel).toHaveAttribute("id", tab.getAttribute("aria-controls"));
  expect(panel).toHaveAttribute("aria-labelledby", tab.id);
});
test("arrow keys move between tabs and wrap", async () => {
  render(<App />);
  await user.click(screen.getByRole("tab", { name: "Details" }));
  await user.keyboard("{ArrowRight}");
  expect(screen.getByRole("tab", { name: "Reviews" })).toHaveFocus();
  expect(screen.getByRole("tab", { name: "Reviews" })).toHaveAttribute("aria-selected", "true");
  await user.keyboard("{ArrowLeft}{ArrowLeft}");
  expect(screen.getByRole("tab", { name: "Shipping" })).toHaveFocus();
  expect(screen.getByRole("tabpanel")).toHaveTextContent("Ships in 1-2 days.");
});
test("Tabs works on its own", async () => {
  const { Tabs } = mod;
  render(
    <Tabs defaultValue="b">
      <Tabs.List><Tabs.Tab value="a">A</Tabs.Tab><Tabs.Tab value="b">B</Tabs.Tab></Tabs.List>
      <Tabs.Panel value="a">panel a</Tabs.Panel><Tabs.Panel value="b">panel b</Tabs.Panel>
    </Tabs>
  );
  expect(screen.getByRole("tabpanel")).toHaveTextContent("panel b");
  await user.click(screen.getByRole("tab", { name: "A" }));
  expect(screen.getByRole("tabpanel")).toHaveTextContent("panel a");
});
test("Ask a question opens a modal dialog with the textarea focused", async () => {
  const { container } = render(<App />);
  await user.click(screen.getByRole("button", { name: "Ask a question" }));
  const dialog = screen.getByRole("dialog", { name: "Ask a question" });
  expect(dialog).toHaveAttribute("aria-modal", "true");
  expect(container.contains(dialog)).toBe(false);
  expect(screen.getByLabelText("Your question")).toHaveFocus();
});
test("Escape and Cancel close it and give focus back", async () => {
  render(<App />);
  const opener = screen.getByRole("button", { name: "Ask a question" });
  await user.click(opener);
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(opener).toHaveFocus();
  await user.click(opener);
  await user.click(screen.getByRole("button", { name: "Cancel" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(opener).toHaveFocus();
});
test("Send closes it and thanks the customer", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Ask a question" }));
  await user.type(screen.getByLabelText("Your question"), "Is it waterproof?");
  await user.click(screen.getByRole("button", { name: "Send" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.getByRole("status")).toHaveTextContent("Thanks! We'll answer within 24 hours.");
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { createContext, useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const TabsContext = createContext(null);

export function Tabs({ defaultValue, children }) {
  const [value, setValue] = useState(defaultValue);
  return <TabsContext value={{ value, setValue }}>{children}</TabsContext>;
}

function useTabs() {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error("Tabs parts must be used inside <Tabs>");
  return ctx;
}

Tabs.List = function TabList({ children }) {
  return <div role="tablist" className="flex gap-1 border-b border-slate-200">{children}</div>;
};

Tabs.Tab = function Tab({ value, children }) {
  const tabs = useTabs();
  const selected = tabs.value === value;
  function onKeyDown(e) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const all = [...e.currentTarget.parentElement.querySelectorAll('[role="tab"]')];
    const i = all.indexOf(e.currentTarget);
    const next = all[(i + (e.key === "ArrowRight" ? 1 : -1) + all.length) % all.length];
    next.focus();
    next.click();
  }
  return (
    <button
      role="tab"
      id={"tab-" + value}
      aria-controls={"panel-" + value}
      aria-selected={selected}
      tabIndex={selected ? 0 : -1}
      onClick={() => tabs.setValue(value)}
      onKeyDown={onKeyDown}
      className={"-mb-px border-b-2 px-4 py-2 text-sm " + (selected ? "border-blue-600 font-semibold text-blue-700" : "border-transparent text-slate-500")}
    >
      {children}
    </button>
  );
};

Tabs.Panel = function Panel({ value, children }) {
  const tabs = useTabs();
  if (tabs.value !== value) return null;
  return (
    <div role="tabpanel" id={"panel-" + value} aria-labelledby={"tab-" + value} className="py-4 text-slate-700">
      {children}
    </div>
  );
};

function QuestionModal({ onCancel, onSend }) {
  const fieldRef = useRef(null);
  useEffect(() => {
    const opener = document.activeElement;
    fieldRef.current.focus();
    function onKey(e) {
      if (e.key === "Escape") onCancel();
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      opener?.focus?.();
    };
  }, [onCancel]);

  return createPortal(
    <div className="fixed inset-0 grid place-items-center bg-black/40 p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="ask-title" className="w-full max-w-sm space-y-3 rounded-xl bg-white p-5 shadow-xl">
        <h2 id="ask-title" className="text-lg font-semibold">Ask a question</h2>
        <label className="block text-sm font-medium">
          Your question
          <textarea ref={fieldRef} rows={3} className="mt-1 w-full rounded-lg border border-slate-300 p-2" />
        </label>
        <div className="flex justify-end gap-2">
          <button onClick={onCancel} className="rounded-lg px-3 py-1.5 text-slate-600">Cancel</button>
          <button onClick={onSend} className="rounded-lg bg-blue-600 px-3 py-1.5 text-white">Send</button>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default function App() {
  const [asking, setAsking] = useState(false);
  const [sent, setSent] = useState(false);
  const close = () => setAsking(false);
  return (
    <main className="mx-auto max-w-xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Nova X1 Smartphone</h1>
      <Tabs defaultValue="details">
        <Tabs.List>
          <Tabs.Tab value="details">Details</Tabs.Tab>
          <Tabs.Tab value="reviews">Reviews</Tabs.Tab>
          <Tabs.Tab value="shipping">Shipping</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="details">6.1-inch display, 128 GB storage.</Tabs.Panel>
        <Tabs.Panel value="reviews">4.6 out of 5 from 214 reviews.</Tabs.Panel>
        <Tabs.Panel value="shipping">Ships in 1-2 days.</Tabs.Panel>
      </Tabs>
      <button onClick={() => setAsking(true)} className="rounded-lg border border-slate-300 px-3 py-1.5">Ask a question</button>
      {sent && <p role="status" className="text-green-700">Thanks! We'll answer within 24 hours.</p>}
      {asking && <QuestionModal onCancel={close} onSend={() => { close(); setSent(true); }} />}
    </main>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { createContext, useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

type TabsState = { value: string; setValue: (v: string) => void };
const TabsContext = createContext<TabsState | null>(null);

export function Tabs({ defaultValue, children }: { defaultValue: string; children: React.ReactNode }) {
  const [value, setValue] = useState(defaultValue);
  return <TabsContext value={{ value, setValue }}>{children}</TabsContext>;
}

function useTabs() {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error("Tabs parts must be used inside <Tabs>");
  return ctx;
}

type PartProps = { value: string; children: React.ReactNode };

Tabs.List = function TabList({ children }: { children: React.ReactNode }) {
  return <div role="tablist" className="flex gap-1 border-b border-slate-200">{children}</div>;
};

Tabs.Tab = function Tab({ value, children }: PartProps) {
  const tabs = useTabs();
  const selected = tabs.value === value;
  function onKeyDown(e: React.KeyboardEvent<HTMLButtonElement>) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const all = [...e.currentTarget.parentElement!.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
    const i = all.indexOf(e.currentTarget);
    const next = all[(i + (e.key === "ArrowRight" ? 1 : -1) + all.length) % all.length];
    next.focus();
    next.click();
  }
  return (
    <button
      role="tab"
      id={"tab-" + value}
      aria-controls={"panel-" + value}
      aria-selected={selected}
      tabIndex={selected ? 0 : -1}
      onClick={() => tabs.setValue(value)}
      onKeyDown={onKeyDown}
      className={"-mb-px border-b-2 px-4 py-2 text-sm " + (selected ? "border-blue-600 font-semibold text-blue-700" : "border-transparent text-slate-500")}
    >
      {children}
    </button>
  );
};

Tabs.Panel = function Panel({ value, children }: PartProps) {
  const tabs = useTabs();
  if (tabs.value !== value) return null;
  return (
    <div role="tabpanel" id={"panel-" + value} aria-labelledby={"tab-" + value} className="py-4 text-slate-700">
      {children}
    </div>
  );
};

function QuestionModal({ onCancel, onSend }: { onCancel: () => void; onSend: () => void }) {
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    fieldRef.current?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onCancel();
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      opener?.focus?.();
    };
  }, [onCancel]);

  return createPortal(
    <div className="fixed inset-0 grid place-items-center bg-black/40 p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="ask-title" className="w-full max-w-sm space-y-3 rounded-xl bg-white p-5 shadow-xl">
        <h2 id="ask-title" className="text-lg font-semibold">Ask a question</h2>
        <label className="block text-sm font-medium">
          Your question
          <textarea ref={fieldRef} rows={3} className="mt-1 w-full rounded-lg border border-slate-300 p-2" />
        </label>
        <div className="flex justify-end gap-2">
          <button onClick={onCancel} className="rounded-lg px-3 py-1.5 text-slate-600">Cancel</button>
          <button onClick={onSend} className="rounded-lg bg-blue-600 px-3 py-1.5 text-white">Send</button>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default function App() {
  const [asking, setAsking] = useState(false);
  const [sent, setSent] = useState(false);
  const close = () => setAsking(false);
  return (
    <main className="mx-auto max-w-xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Nova X1 Smartphone</h1>
      <Tabs defaultValue="details">
        <Tabs.List>
          <Tabs.Tab value="details">Details</Tabs.Tab>
          <Tabs.Tab value="reviews">Reviews</Tabs.Tab>
          <Tabs.Tab value="shipping">Shipping</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="details">6.1-inch display, 128 GB storage.</Tabs.Panel>
        <Tabs.Panel value="reviews">4.6 out of 5 from 214 reviews.</Tabs.Panel>
        <Tabs.Panel value="shipping">Ships in 1-2 days.</Tabs.Panel>
      </Tabs>
      <button onClick={() => setAsking(true)} className="rounded-lg border border-slate-300 px-3 py-1.5">Ask a question</button>
      {sent && <p role="status" className="text-green-700">Thanks! We'll answer within 24 hours.</p>}
      {asking && <QuestionModal onCancel={close} onSend={() => { close(); setSent(true); }} />}
    </main>
  );
}
`,
          },
          note: "<code>tabIndex={selected ? 0 : -1}</code> is the \"roving tabindex\" pattern: <kbd>Tab</kbd> reaches only the selected tab, and the arrow keys move between tabs, as screen-reader users expect.",
        },
      ],
      explain: "Libraries such as Radix UI, Headless UI and React Aria implement exactly these patterns (compound parts, context, roving focus, focus-returning portals), with every edge case handled. Building them once by hand is the best way to understand what those libraries do for you.",
    },
  ],
});
