import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w11-09",
  title: "A higher-order component",
  difficulty: 2,
  prompt: `<p>Write the exported function <code>withLoading(Component)</code>. It returns a new component that:</p>
<ul>
<li>shows <code>&lt;p role="status"&gt;Loading...&lt;/p&gt;</code> when its <code>isLoading</code> prop is true;</li>
<li>otherwise renders <code>Component</code> with all the other props, <b>without</b> passing <code>isLoading</code> on;</li>
<li>has the <code>displayName</code> <code>withLoading(Name)</code>, where <code>Name</code> is the wrapped component's <code>displayName</code> or <code>name</code>.</li>
</ul>`,
  hint: [
    "Inside, define <code>function WithLoading({ isLoading, ...props }) { … }</code> and return it.",
    '<code>WithLoading.displayName = "withLoading(" + (Component.displayName || Component.name) + ")";</code>',
  ],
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
};
