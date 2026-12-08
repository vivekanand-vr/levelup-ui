import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w8-01",
  title: "No more prop drilling",
  difficulty: 2,
  prompt: `<p><code>ThemedButton</code> currently has its theme hard-coded to <code>"light"</code>. Make it <b>read the theme from <code>ThemeContext</code></b>, and make <code>App</code> provide the value <code>"dark"</code> so both toolbar buttons show <b>Save (dark)</b> and <b>Share (dark)</b>.</p>
<p>Don't add a <code>theme</code> prop: the tests render <code>ThemedButton</code> inside their own providers.</p>`,
  hint: [
    "Inside <code>ThemedButton</code>: <code>const theme = useContext(ThemeContext);</code>",
    'In <code>App</code>: <code>return &lt;ThemeContext value="dark"&gt;&lt;Toolbar /&gt;&lt;/ThemeContext&gt;;</code>',
  ],
  files: {
    "App.jsx": `import { createContext } from "react";

export const ThemeContext = createContext("light");

export function ThemedButton({ children }) {
  const theme = "light"; // TODO: read the theme from ThemeContext
  const styles = theme === "dark" ? "bg-slate-800 text-white" : "border border-slate-300 bg-white text-slate-900";
  return (
    <button className={"rounded-lg px-3 py-1.5 font-medium " + styles}>
      {children} ({theme})
    </button>
  );
}

function Toolbar() {
  return (
    <div className="flex gap-2 p-4">
      <ThemedButton>Save</ThemedButton>
      <ThemedButton>Share</ThemedButton>
    </div>
  );
}

export default function App() {
  // TODO: provide "dark" to everything inside
  return <Toolbar />;
}
`,
  },
  tests: `
test("App's buttons use the dark theme", () => {
  render(<App />);
  expect(screen.getByRole("button", { name: "Save (dark)" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Share (dark)" })).toBeInTheDocument();
});
test("ThemedButton reads the nearest provider", () => {
  const { ThemeContext, ThemedButton } = mod;
  render(
    <ThemeContext.Provider value="dark">
      <ThemedButton>Buy</ThemedButton>
    </ThemeContext.Provider>
  );
  expect(screen.getByRole("button", { name: "Buy (dark)" })).toBeInTheDocument();
});
test("without a provider it falls back to light", () => {
  render(<mod.ThemedButton>Buy</mod.ThemedButton>);
  expect(screen.getByRole("button", { name: "Buy (light)" })).toBeInTheDocument();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { createContext, useContext } from "react";

export const ThemeContext = createContext("light");

export function ThemedButton({ children }) {
  const theme = useContext(ThemeContext);
  const styles = theme === "dark" ? "bg-slate-800 text-white" : "border border-slate-300 bg-white text-slate-900";
  return (
    <button className={"rounded-lg px-3 py-1.5 font-medium " + styles}>
      {children} ({theme})
    </button>
  );
}

function Toolbar() {
  return (
    <div className="flex gap-2 p-4">
      <ThemedButton>Save</ThemedButton>
      <ThemedButton>Share</ThemedButton>
    </div>
  );
}

export default function App() {
  return (
    <ThemeContext value="dark">
      <Toolbar />
    </ThemeContext>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { createContext, useContext } from "react";
import type { ReactNode } from "react";

type Theme = "light" | "dark";

export const ThemeContext = createContext<Theme>("light");

export function ThemedButton({ children }: { children: ReactNode }) {
  const theme = useContext(ThemeContext);
  const styles = theme === "dark" ? "bg-slate-800 text-white" : "border border-slate-300 bg-white text-slate-900";
  return (
    <button className={"rounded-lg px-3 py-1.5 font-medium " + styles}>
      {children} ({theme})
    </button>
  );
}

function Toolbar() {
  return (
    <div className="flex gap-2 p-4">
      <ThemedButton>Save</ThemedButton>
      <ThemedButton>Share</ThemedButton>
    </div>
  );
}

export default function App() {
  return (
    <ThemeContext value="dark">
      <Toolbar />
    </ThemeContext>
  );
}
`,
      },
      note: '<code>Toolbar</code> didn\'t change at all: that\'s the point of context. <code>createContext&lt;Theme&gt;</code> makes TypeScript reject any value other than <code>"light"</code> or <code>"dark"</code>.',
    },
    {
      label: "the classic Provider",
      files: {
        "App.jsx": `import { createContext, useContext } from "react";

export const ThemeContext = createContext("light");

export function ThemedButton({ children }) {
  const theme = useContext(ThemeContext);
  const styles = theme === "dark" ? "bg-slate-800 text-white" : "border border-slate-300 bg-white text-slate-900";
  return (
    <button className={"rounded-lg px-3 py-1.5 font-medium " + styles}>
      {children} ({theme})
    </button>
  );
}

function Toolbar() {
  return (
    <div className="flex gap-2 p-4">
      <ThemedButton>Save</ThemedButton>
      <ThemedButton>Share</ThemedButton>
    </div>
  );
}

export default function App() {
  return (
    <ThemeContext.Provider value="dark">
      <Toolbar />
    </ThemeContext.Provider>
  );
}
`,
      },
      note: "<code>&lt;ThemeContext.Provider&gt;</code> is the pre-React-19 syntax. It means exactly the same thing.",
    },
    {
      label: "use() (React 19)",
      files: {
        "App.jsx": `import { createContext, use } from "react";

export const ThemeContext = createContext("light");

export function ThemedButton({ children }) {
  const theme = use(ThemeContext);
  const styles = theme === "dark" ? "bg-slate-800 text-white" : "border border-slate-300 bg-white text-slate-900";
  return (
    <button className={"rounded-lg px-3 py-1.5 font-medium " + styles}>
      {children} ({theme})
    </button>
  );
}

function Toolbar() {
  return (
    <div className="flex gap-2 p-4">
      <ThemedButton>Save</ThemedButton>
      <ThemedButton>Share</ThemedButton>
    </div>
  );
}

export default function App() {
  return (
    <ThemeContext value="dark">
      <Toolbar />
    </ThemeContext>
  );
}
`,
      },
      note: "<code>use(Context)</code> reads context like <code>useContext</code>, and unlike hooks it may also be called inside conditions and loops.",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `import { createContext } from "react";

export const ThemeContext = createContext("light");

export function ThemedButton({ children, theme = "light" }) {
  return <button>{children} ({theme})</button>;
}

function Toolbar({ theme }) {
  return (
    <div>
      <ThemedButton theme={theme}>Save</ThemedButton>
      <ThemedButton theme={theme}>Share</ThemedButton>
    </div>
  );
}

export default function App() {
  return <Toolbar theme="dark" />;
}
`,
      },
    },
  ],
};
