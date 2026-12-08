import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w12-04",
  title: "Context with use() and <Context value>",
  difficulty: 2,
  prompt: `<p>ShopVerse sells in several currencies.</p>
<ul>
<li>Export <code>CurrencyContext</code>, created with the default <code>"USD"</code>.</li>
<li>Export <code>Price({ amount, plain = false })</code>. With <code>plain</code>, render <code>&lt;span&gt;</code> with just <code>amount.toFixed(2)</code>, for example <b>29.00</b>. Otherwise read the currency with <code>use(CurrencyContext)</code> and render <b>29.00 EUR</b>.</li>
<li><code>App</code> provides <code>"EUR"</code> with the React 19 syntax <code>&lt;CurrencyContext value="EUR"&gt;</code> and shows <code>&lt;Price amount={699} /&gt;</code>.</li>
</ul>`,
  hint: [
    '<code>export const CurrencyContext = createContext("USD");</code>',
    "<code>if (plain) return …;</code> first, then <code>const currency = use(CurrencyContext);</code>",
  ],
  files: {
    "App.jsx": `import { createContext, use } from "react";

export function Price({ amount, plain = false }) {
  return <span>{amount.toFixed(2)} USD</span>;
}

export default function App() {
  return (
    <p className="p-6">
      Nova X1 Smartphone: <Price amount={699} />
    </p>
  );
}
`,
  },
  tests: `
test("defaults to USD", () => {
  render(<mod.Price amount={10} />);
  expect(screen.getByText("10.00 USD")).toBeInTheDocument();
});
test("reads the currency from the nearest provider", () => {
  const { CurrencyContext, Price } = mod;
  render(<CurrencyContext value="SEK"><Price amount={10} /></CurrencyContext>);
  expect(screen.getByText("10.00 SEK")).toBeInTheDocument();
});
test("plain shows only the number", () => {
  const { container } = render(<mod.Price amount={29} plain />);
  expect(container.textContent).toBe("29.00");
});
test("App shows the price in EUR", () => {
  render(<App />);
  expect(screen.getByText("699.00 EUR")).toBeInTheDocument();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { createContext, use } from "react";

export const CurrencyContext = createContext("USD");

export function Price({ amount, plain = false }) {
  if (plain) return <span>{amount.toFixed(2)}</span>;
  const currency = use(CurrencyContext);
  return <span>{amount.toFixed(2)} {currency}</span>;
}

export default function App() {
  return (
    <CurrencyContext value="EUR">
      <p className="p-6">
        Nova X1 Smartphone: <Price amount={699} />
      </p>
    </CurrencyContext>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { createContext, use } from "react";

type Currency = "USD" | "EUR" | "SEK" | "INR";
export const CurrencyContext = createContext<Currency>("USD");

export function Price({ amount, plain = false }: { amount: number; plain?: boolean }) {
  if (plain) return <span>{amount.toFixed(2)}</span>;
  const currency = use(CurrencyContext);
  return <span>{amount.toFixed(2)} {currency}</span>;
}

export default function App() {
  return (
    <CurrencyContext value="EUR">
      <p className="p-6">
        Nova X1 Smartphone: <Price amount={699} />
      </p>
    </CurrencyContext>
  );
}
`,
      },
      note: "<code>use()</code> may come after the early return; <code>useContext</code> may not, because of the rules of hooks.",
    },
    {
      label: "useContext and .Provider (still valid)",
      files: {
        "App.jsx": `import { createContext, useContext } from "react";

export const CurrencyContext = createContext("USD");

export function Price({ amount, plain = false }) {
  const currency = useContext(CurrencyContext);
  return <span>{plain ? amount.toFixed(2) : amount.toFixed(2) + " " + currency}</span>;
}

export default function App() {
  return (
    <CurrencyContext.Provider value="EUR">
      <p className="p-6">Nova X1 Smartphone: <Price amount={699} /></p>
    </CurrencyContext.Provider>
  );
}
`,
      },
      note: "Pre-19 code looks like this and still works. Note the hook has to run before the condition, every render.",
    },
  ],
};
