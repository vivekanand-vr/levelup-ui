import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w29-19",
  title: "Feature flag component",
  difficulty: 2,
  prompt: `<p>Release features without a deploy. In <code>flags.jsx</code> write:</p>
<ul>
<li><code>&lt;FlagsProvider load={fn}&gt;</code>: calls <code>load()</code> <b>once</b>. It returns a promise of an object such as <code>{ newCheckout: true }</code>.</li>
<li><code>&lt;Feature name="newCheckout" fallback={…}&gt;</code>: shows its children when the flag is <code>true</code>, otherwise <code>fallback</code> (default: nothing).</li>
<li>While the flags load, show neither the children nor the fallback, so the page does not flicker.</li>
<li>When loading fails, or a flag is unknown, the feature is off.</li>
</ul>`,
  hint: [`The context value can be <code>null</code> while loading and an object afterwards. A failed load is simply an empty object.`],
  files: {
    "App.jsx": `import { FlagsProvider, Feature } from "./flags";

const loadFlags = () => new Promise((resolve) => setTimeout(() => resolve({ newCheckout: true, darkMode: false }), 500));

export default function App({ load = loadFlags }) {
  return (
    <FlagsProvider load={load}>
      <main className="space-y-3 p-6">
        <h1 className="text-xl font-bold">Your cart</h1>
        <Feature name="newCheckout" fallback={<button>Go to checkout</button>}>
          <button className="rounded-lg bg-green-600 px-4 py-2 text-white">Buy in one click</button>
        </Feature>
        <Feature name="darkMode">
          <button>Dark mode</button>
        </Feature>
      </main>
    </FlagsProvider>
  );
}
`,
    "flags.jsx": `export function FlagsProvider({ load, children }) {
  // TODO
  return children;
}

export function Feature({ name, fallback = null, children }) {
  // TODO
  return children;
}
`,
  },
  tests: `
const button = (name) => screen.queryByRole("button", { name });
test("shows features that are on, and the fallback for the others", async () => {
  render(<App load={async () => ({ newCheckout: true })} />);
  expect(await screen.findByRole("button", { name: "Buy in one click" })).toBeInTheDocument();
  expect(button("Go to checkout")).toBeNull();
  expect(button("Dark mode")).toBeNull();
});
test("shows nothing while loading", async () => {
  render(<App load={() => sleep(50).then(() => ({ newCheckout: false }))} />);
  expect(screen.getByRole("heading", { name: "Your cart" })).toBeInTheDocument();
  expect(button("Go to checkout")).toBeNull();
  expect(button("Buy in one click")).toBeNull();
  expect(await screen.findByRole("button", { name: "Go to checkout" })).toBeInTheDocument();
});
test("loads once for the whole page", async () => {
  const load = fn(async () => ({ newCheckout: true, darkMode: true }));
  const { rerender } = render(<App load={load} />);
  await screen.findByRole("button", { name: "Dark mode" });
  rerender(<App load={load} />);
  expect(load).toHaveBeenCalledTimes(1);
});
test("a failed load turns everything off", async () => {
  render(<App load={() => Promise.reject(new Error("offline"))} />);
  expect(await screen.findByRole("button", { name: "Go to checkout" })).toBeInTheDocument();
});`,
  solutions: [
    {
      label: 'context, with null for "not known yet"',
      files: {
        "flags.jsx": `import { createContext, use, useEffect, useState } from "react";

const FlagsContext = createContext(null);

export function FlagsProvider({ load, children }) {
  const [flags, setFlags] = useState(null); // null: not known yet

  useEffect(() => {
    let ignore = false;
    load().then(
      (loaded) => !ignore && setFlags(loaded),
      () => !ignore && setFlags({}), // a broken flag service must not break the page
    );
    return () => {
      ignore = true;
    };
  }, [load]);

  return <FlagsContext value={flags}>{children}</FlagsContext>;
}

export function Feature({ name, fallback = null, children }) {
  const flags = use(FlagsContext);
  if (!flags) return null;
  return flags[name] === true ? children : fallback;
}
`,
      },
    },
  ],
  traps: [
    {
      label: "the fallback flickers while loading",
      files: {
        "flags.jsx": `import { createContext, useContext, useEffect, useState } from "react";
const C = createContext({});
export function FlagsProvider({ load, children }) {
  const [flags, setFlags] = useState({});
  useEffect(() => { load().then(setFlags, () => {}); }, []);
  return <C.Provider value={flags}>{children}</C.Provider>;
}
export function Feature({ name, fallback = null, children }) {
  return useContext(C)[name] ? children : fallback;
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> what happens before the answer arrives and when it never does. With server rendering, load the flags on the server and there is nothing to flicker.`,
};
