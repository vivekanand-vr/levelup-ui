import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w2-04",
  title: "Tell the parent: callback props",
  difficulty: 2,
  prompt: `<p>Finish the exported <code>AddButton</code>. It takes <code>productId</code> and <code>onAdd</code>. It renders a button <b>Add to cart</b> that calls <code>onAdd(productId)</code> when clicked, and only then.</p>
<p>In <code>App</code>, keep the <code>handleAdd</code> function and pass it to <code>&lt;AddButton productId={7} … /&gt;</code>.</p>`,
  hint: [
    "Wrap the call in an arrow function: <code>onClick={() =&gt; onAdd(productId)}</code>.",
    "Without the arrow, <code>onAdd(productId)</code> runs during rendering.",
  ],
  files: {
    "App.jsx": `export function AddButton({ productId, onAdd }) {
  return <button>Add to cart</button>;
}

export default function App() {
  function handleAdd(id) {
    console.log("Added product", id);
  }
  return (
    <div className="p-6">
      <AddButton productId={7} />
    </div>
  );
}
`,
  },
  tests: `
import { AddButton } from "./App";
test("does not call onAdd before a click", () => {
  const onAdd = fn();
  render(<AddButton productId={3} onAdd={onAdd} />);
  expect(onAdd).not.toHaveBeenCalled();
});
test("calls onAdd with the product id on click", async () => {
  const onAdd = fn();
  render(<AddButton productId={3} onAdd={onAdd} />);
  await user.click(screen.getByRole("button", { name: "Add to cart" }));
  expect(onAdd).toHaveBeenCalledTimes(1);
  expect(onAdd).toHaveBeenCalledWith(3);
});
test("App wires handleAdd: clicking logs the product", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Add to cart" }));
  expect(logs.map((l) => l.text).join(" ")).toContain("Added product 7");
});`,
  solutions: [
    {
      files: {
        "App.jsx": `export function AddButton({ productId, onAdd }) {
  return (
    <button
      onClick={() => onAdd(productId)}
      className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
    >
      Add to cart
    </button>
  );
}

export default function App() {
  function handleAdd(id) {
    console.log("Added product", id);
  }
  return (
    <div className="p-6">
      <AddButton productId={7} onAdd={handleAdd} />
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `type AddButtonProps = { productId: number; onAdd: (id: number) => void };

export function AddButton({ productId, onAdd }: AddButtonProps) {
  return (
    <button
      onClick={() => onAdd(productId)}
      className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
    >
      Add to cart
    </button>
  );
}

export default function App() {
  function handleAdd(id: number) {
    console.log("Added product", id);
  }
  return (
    <div className="p-6">
      <AddButton productId={7} onAdd={handleAdd} />
    </div>
  );
}
`,
      },
    },
    {
      label: "named handler inside the child",
      files: {
        "App.jsx": `export function AddButton({ productId, onAdd }) {
  function handleClick() {
    onAdd(productId);
  }
  return <button onClick={handleClick}>Add to cart</button>;
}

export default function App() {
  function handleAdd(id) {
    console.log("Added product", id);
  }
  return (
    <div className="p-6">
      <AddButton productId={7} onAdd={handleAdd} />
    </div>
  );
}
`,
      },
      note: "A named <code>handleClick</code> reads well when the handler grows (for example, tracking analytics before calling <code>onAdd</code>).",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `export function AddButton({ productId, onAdd }) {\n  return <button onClick={onAdd(productId)}>Add to cart</button>;\n}\nexport default function App() {\n  return <AddButton productId={7} onAdd={(id) => console.log("Added product", id)} />;\n}\n`,
      },
    },
  ],
};
