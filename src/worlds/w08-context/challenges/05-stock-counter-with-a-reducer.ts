import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w8-05",
  title: "Stock counter with a reducer",
  difficulty: 2,
  prompt: `<p>The warehouse screen already uses <code>useReducer(stockReducer, { qty: 10 })</code>, but <code>stockReducer</code> ignores every action. Implement it:</p>
<ul>
<li><code>{ type: "increment" }</code> adds 1.</li>
<li><code>{ type: "decrement" }</code> subtracts 1, but never goes below <b>0</b>.</li>
<li><code>{ type: "set", qty }</code> sets the quantity.</li>
<li>Any other type throws <code>new Error("Unknown action: " + action.type)</code>.</li>
</ul>
<p>Always return a <b>new</b> object and never change the old one.</p>`,
  hint: [
    'Use <code>switch (action.type) { case "increment": return { ...state, qty: state.qty + 1 }; … }</code>.',
    "Never below zero: <code>Math.max(0, state.qty - 1)</code>.",
  ],
  files: {
    "App.jsx": `import { useReducer } from "react";

export function stockReducer(state, action) {
  // TODO: handle "increment", "decrement" (never below 0) and "set" ({ type: "set", qty })
  // Unknown action types should throw new Error("Unknown action: " + action.type)
  return state;
}

export default function App() {
  const [state, dispatch] = useReducer(stockReducer, { qty: 10 });

  return (
    <div className="flex items-center gap-3 p-6">
      <button
        aria-label="Decrease stock"
        onClick={() => dispatch({ type: "decrement" })}
        className="h-9 w-9 rounded-lg border border-slate-300"
      >
        -
      </button>
      <p className="w-28 text-center font-semibold">In stock: {state.qty}</p>
      <button
        aria-label="Increase stock"
        onClick={() => dispatch({ type: "increment" })}
        className="h-9 w-9 rounded-lg border border-slate-300"
      >
        +
      </button>
      <button
        onClick={() => dispatch({ type: "set", qty: 0 })}
        className="rounded-lg bg-red-600 px-3 py-1.5 text-sm text-white"
      >
        Mark sold out
      </button>
    </div>
  );
}
`,
  },
  tests: `
const reduce = (...a) => mod.stockReducer(...a);
test("increment returns a new object with qty + 1", () => {
  const before = Object.freeze({ qty: 10 });
  const after = reduce(before, { type: "increment" });
  expect(after).toEqual({ qty: 11 });
  expect(after === before).toBe(false);
});
test("decrement never goes below 0", () => {
  expect(reduce(Object.freeze({ qty: 1 }), { type: "decrement" })).toEqual({ qty: 0 });
  expect(reduce(Object.freeze({ qty: 0 }), { type: "decrement" })).toEqual({ qty: 0 });
});
test("set replaces the quantity", () => {
  expect(reduce(Object.freeze({ qty: 10 }), { type: "set", qty: 4 })).toEqual({ qty: 4 });
});
test("unknown actions throw", () => {
  let error = null;
  try { reduce({ qty: 1 }, { type: "explode" }); } catch (e) { error = e; }
  expect(error && error.message).toBe("Unknown action: explode");
});
test("the buttons update the screen", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Increase stock" }));
  await user.click(screen.getByRole("button", { name: "Increase stock" }));
  expect(screen.getByText("In stock: 12")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Mark sold out" }));
  expect(screen.getByText("In stock: 0")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Decrease stock" }));
  expect(screen.getByText("In stock: 0")).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "switch",
      files: {
        "App.jsx": `import { useReducer } from "react";

export function stockReducer(state, action) {
  switch (action.type) {
    case "increment":
      return { ...state, qty: state.qty + 1 };
    case "decrement":
      return { ...state, qty: Math.max(0, state.qty - 1) };
    case "set":
      return { ...state, qty: action.qty };
    default:
      throw new Error("Unknown action: " + action.type);
  }
}

export default function App() {
  const [state, dispatch] = useReducer(stockReducer, { qty: 10 });

  return (
    <div className="flex items-center gap-3 p-6">
      <button
        aria-label="Decrease stock"
        onClick={() => dispatch({ type: "decrement" })}
        className="h-9 w-9 rounded-lg border border-slate-300"
      >
        -
      </button>
      <p className="w-28 text-center font-semibold">In stock: {state.qty}</p>
      <button
        aria-label="Increase stock"
        onClick={() => dispatch({ type: "increment" })}
        className="h-9 w-9 rounded-lg border border-slate-300"
      >
        +
      </button>
      <button
        onClick={() => dispatch({ type: "set", qty: 0 })}
        className="rounded-lg bg-red-600 px-3 py-1.5 text-sm text-white"
      >
        Mark sold out
      </button>
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useReducer } from "react";

type StockState = { qty: number };
type StockAction =
  | { type: "increment" }
  | { type: "decrement" }
  | { type: "set"; qty: number };

export function stockReducer(state: StockState, action: StockAction): StockState {
  switch (action.type) {
    case "increment":
      return { ...state, qty: state.qty + 1 };
    case "decrement":
      return { ...state, qty: Math.max(0, state.qty - 1) };
    case "set":
      return { ...state, qty: action.qty }; // TypeScript knows "set" actions have qty
    default:
      throw new Error("Unknown action: " + (action as { type: string }).type);
  }
}

export default function App() {
  const [state, dispatch] = useReducer(stockReducer, { qty: 10 });

  return (
    <div className="flex items-center gap-3 p-6">
      <button
        aria-label="Decrease stock"
        onClick={() => dispatch({ type: "decrement" })}
        className="h-9 w-9 rounded-lg border border-slate-300"
      >
        -
      </button>
      <p className="w-28 text-center font-semibold">In stock: {state.qty}</p>
      <button
        aria-label="Increase stock"
        onClick={() => dispatch({ type: "increment" })}
        className="h-9 w-9 rounded-lg border border-slate-300"
      >
        +
      </button>
      <button
        onClick={() => dispatch({ type: "set", qty: 0 })}
        className="rounded-lg bg-red-600 px-3 py-1.5 text-sm text-white"
      >
        Mark sold out
      </button>
    </div>
  );
}
`,
      },
      note: "Spreading <code>...state</code> first keeps any other fields when more are added later. The discriminated union lets TypeScript check every <code>dispatch</code> call.",
    },
    {
      label: "a lookup table of handlers",
      files: {
        "App.jsx": `import { useReducer } from "react";

const handlers = {
  increment: (state) => ({ ...state, qty: state.qty + 1 }),
  decrement: (state) => ({ ...state, qty: Math.max(0, state.qty - 1) }),
  set: (state, action) => ({ ...state, qty: action.qty }),
};

export function stockReducer(state, action) {
  const handle = handlers[action.type];
  if (!handle) throw new Error("Unknown action: " + action.type);
  return handle(state, action);
}

export default function App() {
  const [state, dispatch] = useReducer(stockReducer, { qty: 10 });

  return (
    <div className="flex items-center gap-3 p-6">
      <button aria-label="Decrease stock" onClick={() => dispatch({ type: "decrement" })} className="h-9 w-9 rounded-lg border border-slate-300">-</button>
      <p className="w-28 text-center font-semibold">In stock: {state.qty}</p>
      <button aria-label="Increase stock" onClick={() => dispatch({ type: "increment" })} className="h-9 w-9 rounded-lg border border-slate-300">+</button>
      <button onClick={() => dispatch({ type: "set", qty: 0 })} className="rounded-lg bg-red-600 px-3 py-1.5 text-sm text-white">
        Mark sold out
      </button>
    </div>
  );
}
`,
      },
      note: "An object of small functions instead of a <code>switch</code>. Same behaviour; some teams find it easier to scan.",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `import { useReducer } from "react";

export function stockReducer(state, action) {
  if (action.type === "increment") state.qty += 1;
  else if (action.type === "decrement") state.qty = Math.max(0, state.qty - 1);
  else if (action.type === "set") state.qty = action.qty;
  else throw new Error("Unknown action: " + action.type);
  return state;
}

export default function App() {
  const [state, dispatch] = useReducer(stockReducer, { qty: 10 });
  return (
    <div>
      <button aria-label="Decrease stock" onClick={() => dispatch({ type: "decrement" })}>-</button>
      <p>In stock: {state.qty}</p>
      <button aria-label="Increase stock" onClick={() => dispatch({ type: "increment" })}>+</button>
      <button onClick={() => dispatch({ type: "set", qty: 0 })}>Mark sold out</button>
    </div>
  );
}
`,
      },
    },
  ],
  explain:
    'The trap mutates <code>state</code> and returns the same object. React compares old and new state with <code>Object.is</code>: same object means "nothing changed", so the screen never updates.',
};
