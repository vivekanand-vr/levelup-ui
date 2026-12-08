import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w11-02",
  title: "A render-prop Toggle",
  difficulty: 2,
  prompt: `<p>Write the exported <code>Toggle</code> component. It keeps an <code>on</code> boolean in state (starting at its <code>initial</code> prop, default <code>false</code>) and renders whatever its <code>children</code> <b>function</b> returns when called with <code>{ on, toggle }</code>.</p>
<p>Then finish <code>App</code> with it: a button labelled <b>Show specs</b> that becomes <b>Hide specs</b> when on, and a paragraph <b>6.1-inch screen, 128 GB storage</b> visible only when on.</p>`,
  hint: [
    "<code>return children({ on, toggle });</code>",
    "In App: <code>&lt;Toggle&gt;{({ on, toggle }) =&gt; ( … )}&lt;/Toggle&gt;</code>",
  ],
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
};
