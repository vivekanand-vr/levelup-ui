import type { Examples } from "../types";

export const examples: Examples = {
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
};
