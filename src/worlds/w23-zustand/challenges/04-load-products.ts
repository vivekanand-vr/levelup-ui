import type { Challenge } from "../../types";

const app = `import { formatPrice } from "shopverse";
import { useProductsStore } from "./store";

function CategoryPicker() {
  const category = useProductsStore((state) => state.category);
  const load = useProductsStore((state) => state.load);
  return (
    <div className="flex gap-2">
      {["Phones", "Audio", "Books"].map((c) => (
        <button
          key={c}
          aria-pressed={c === category}
          onClick={() => load(c)}
          className="rounded-full border border-slate-300 px-3 py-1 text-sm aria-pressed:bg-blue-600 aria-pressed:text-white"
        >
          {c}
        </button>
      ))}
    </div>
  );
}

function ProductList() {
  const { items, status, error, category, load } = useProductsStore();

  if (status === "idle") return <p className="text-slate-500">Pick a category</p>;
  if (status === "loading") return <p className="text-slate-500">Loading products…</p>;
  if (status === "failed") {
    return (
      <div role="alert" className="space-y-2 rounded-lg bg-red-50 p-3 text-red-700">
        <p>{error}</p>
        <button onClick={() => load(category)} className="text-sm font-medium underline">Try again</button>
      </div>
    );
  }
  return (
    <ul className="divide-y divide-slate-200">
      {items.map((p) => (
        <li key={p.id} className="flex justify-between py-2">
          <span>{p.name}</span>
          <span className="text-slate-500">{formatPrice(p.price)}</span>
        </li>
      ))}
    </ul>
  );
}

export default function App() {
  return (
    <main className="space-y-4 p-4">
      <CategoryPicker />
      <ProductList />
    </main>
  );
}
`;

const store = (loadBody: string) => `import { create } from "zustand";
import { fetchProducts } from "shopverse";

export const useProductsStore = create((set) => ({
  items: [],
  status: "idle", // "idle" | "loading" | "succeeded" | "failed"
  error: null,
  category: null,
${loadBody}
}));
`;

const good = `  load: async (category) => {
    set({ category, status: "loading", error: null });
    try {
      const { items } = await fetchProducts({ category });
      set({ items, status: "succeeded" });
    } catch (e) {
      set({ status: "failed", error: e.message });
    }
  },`;

export const challenge: Challenge = {
  id: "w23-04",
  title: "Load products",
  difficulty: 3,
  prompt: `<p>An action may be <code>async</code>: it calls <code>set</code> as often as it likes, before and after the <code>await</code>. <code>App.jsx</code> is finished; it reads the store <code>useProductsStore</code> from <code>store.js</code>. Write its <code>load(category)</code> action.</p>
<ol>
<li>Right away: <code>category</code> is the new category, <code>status</code> is <code>"loading"</code> and <code>error</code> is <code>null</code>.</li>
<li>Call <code>fetchProducts({ category })</code> from <code>"shopverse"</code>. On success put the <code>items</code> of the result in the store and set <code>status</code> to <code>"succeeded"</code>.</li>
<li>On failure set <code>status</code> to <code>"failed"</code> and <code>error</code> to the error's <code>message</code>. An error must not escape from the action.</li>
</ol>
<p>The page shows <b>Pick a category</b>, then <b>Loading products…</b>, then the list, or an alert with the message and a <b>Try again</b> button that calls <code>load(category)</code> again. A retry that succeeds leaves no error in the store. Tests reset the store with <code>useProductsStore.setState(useProductsStore.getInitialState(), true)</code>.</p>`,
  hint: [
    "<code>load: async (category) =&gt; { set({ … }); try { … } catch (e) { … } }</code>. <code>set</code> is just a function, so you can call it several times.",
    "<code>const { items } = await fetchProducts({ category })</code>, then <code>set({ items, status: \"succeeded\" })</code>.",
    "The first <code>set</code> must also reset <code>error</code> to <code>null</code>, otherwise an old message is still in the store after a successful retry.",
  ],
  files: {
    "store.js": store(`  // TODO: load(category), as described in the prompt
  load: async (category) => {},`),
    "App.jsx": app,
  },
  entry: "App.jsx",
  tests: `
import { useProductsStore } from "./store";
import { products } from "shopverse";
const reset = () => useProductsStore.setState(useProductsStore.getInitialState(), true);
const names = (category) => products.filter((p) => p.category === category).map((p) => p.name);
test("starts idle", () => {
  reset();
  render(<App />);
  expect(screen.getByText("Pick a category")).toBeInTheDocument();
});
test("loading, then the category's products", async () => {
  reset();
  api.setDelay(150);
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Phones" }));
  expect(screen.getByText("Loading products…")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Phones" })).toHaveAttribute("aria-pressed", "true");
  const first = names("Phones")[0];
  expect(await screen.findByText(first)).toBeInTheDocument();
  names("Phones").forEach((n) => expect(screen.getByText(n)).toBeInTheDocument());
  expect(screen.queryByText("Loading products…")).toBeNull();
  expect(api.calls("fetchProducts")).toHaveLength(1);
  expect(api.calls("fetchProducts")[0].args.category).toBe("Phones");
});
test("another category replaces the list", async () => {
  reset();
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Phones" }));
  await screen.findByText(names("Phones")[0]);
  await user.click(screen.getByRole("button", { name: "Audio" }));
  await screen.findByText(names("Audio")[0]);
  expect(screen.queryByText(names("Phones")[0])).toBeNull();
});
test("an error shows an alert, Try again recovers", async () => {
  reset();
  render(<App />);
  api.failNext("Server down");
  await user.click(screen.getByRole("button", { name: "Audio" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Server down");
  expect(useProductsStore.getState().status).toBe("failed");
  await user.click(screen.getByRole("button", { name: "Try again" }));
  expect(await screen.findByText(names("Audio")[0])).toBeInTheDocument();
  expect(screen.queryByRole("alert")).toBeNull();
  expect(useProductsStore.getState().error).toBeNull();
  expect(useProductsStore.getState().status).toBe("succeeded");
});
test("load can be awaited outside React", async () => {
  reset();
  const promise = useProductsStore.getState().load("Books");
  expect(useProductsStore.getState().status).toBe("loading");
  await promise;
  const state = useProductsStore.getState();
  expect(state.status).toBe("succeeded");
  expect(state.category).toBe("Books");
  expect(state.items.map((p) => p.name)).toEqual(names("Books"));
});`,
  solutions: [
    {
      label: "set before and after the await",
      files: { "store.js": store(good) },
      ts: {
        "store.ts": `import { create } from "zustand";
import { fetchProducts } from "shopverse";

interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
}

interface ProductsState {
  items: Product[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
  category: string | null;
  load: (category: string) => Promise<void>;
}

export const useProductsStore = create<ProductsState>()((set) => ({
  items: [],
  status: "idle",
  error: null,
  category: null,
  load: async (category) => {
    set({ category, status: "loading", error: null });
    try {
      const { items } = await fetchProducts({ category });
      set({ items, status: "succeeded" });
    } catch (e) {
      set({ status: "failed", error: e instanceof Error ? e.message : String(e) });
    }
  },
}));
`,
      },
      note: "There is no special async support to learn: an action is a function. The three <code>set</code> calls are the three states of the request, and a component reads whichever one it needs.",
    },
  ],
  traps: [
    {
      label: "the error is never stored",
      files: {
        "store.js": store(good.replace("set({ status: \"failed\", error: e.message });", "set({ status: \"failed\" });")),
      },
    },
    {
      label: "the old error stays after a retry",
      files: {
        "store.js": store(
          good.replace("set({ category, status: \"loading\", error: null });", "set({ category, status: \"loading\" });").replace(
            "set({ items, status: \"succeeded\" });",
            "set({ items, status: \"succeeded\" });",
          ),
        ),
      },
    },
    {
      label: "it never leaves the loading state",
      files: {
        "store.js": store(good.replace("set({ items, status: \"succeeded\" });", "set({ items });")),
      },
    },
  ],
  explain:
    "A store action can be <code>async</code>. Model the request with <code>status</code> (and <code>error</code>) next to the data, set <code>\"loading\"</code> before the call, and set the outcome after it. Catch errors inside the action: a rejected promise nobody awaits would otherwise be an unhandled rejection. The returned promise is still useful to callers that want to wait for the end.",
};
