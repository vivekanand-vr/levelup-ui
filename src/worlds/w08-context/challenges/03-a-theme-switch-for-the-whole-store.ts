import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w8-03",
  title: "A theme switch for the whole store",
  difficulty: 2,
  prompt: `<p>Everything is wired up except <code>ThemeProvider</code>, which always provides <code>"light"</code> and a <code>toggleTheme</code> that does nothing. Make it keep the theme in state and provide <code>{ theme, toggleTheme }</code>, where <code>toggleTheme</code> switches between <code>"light"</code> and <code>"dark"</code>.</p>
<p>Result: the header button reads <b>Switch to dark mode</b> or <b>Switch to light mode</b>, and the <code>&lt;main&gt;</code> element gets the class <code>dark</code> in dark mode.</p>`,
  hint: [
    '<code>const [theme, setTheme] = useState("light");</code>',
    '<code>const toggleTheme = () =&gt; setTheme((t) =&gt; (t === "light" ? "dark" : "light"));</code>',
  ],
  files: {
    "App.jsx": `import { createContext, useContext } from "react";

export const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  // TODO: keep the theme in state and provide { theme, toggleTheme }
  const value = { theme: "light", toggleTheme: () => {} };
  return <ThemeContext value={value}>{children}</ThemeContext>;
}

function ThemeToggle() {
  const { theme, toggleTheme } = useContext(ThemeContext);
  return (
    <button onClick={toggleTheme} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-600">
      {theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
    </button>
  );
}

function Header() {
  return (
    <header className="flex items-center justify-between border-b border-slate-200 p-4 dark:border-slate-700">
      <b>ShopVerse</b>
      <ThemeToggle />
    </header>
  );
}

export function Page() {
  const { theme } = useContext(ThemeContext);
  return (
    <main className={(theme === "dark" ? "dark bg-slate-900 text-white" : "bg-white text-slate-900") + " min-h-screen"}>
      <Header />
      <p className="p-4">Today's deals are waiting for you.</p>
    </main>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <Page />
    </ThemeProvider>
  );
}
`,
  },
  tests: `
test("starts in light mode", () => {
  render(<App />);
  expect(screen.getByRole("main")).not.toHaveClass("dark");
  expect(screen.getByRole("button", { name: "Switch to dark mode" })).toBeInTheDocument();
});
test("the header button switches to dark mode", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Switch to dark mode" }));
  expect(screen.getByRole("main")).toHaveClass("dark");
  expect(screen.getByRole("button", { name: "Switch to light mode" })).toBeInTheDocument();
});
test("clicking again goes back to light", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Switch to dark mode" }));
  await user.click(screen.getByRole("button", { name: "Switch to light mode" }));
  expect(screen.getByRole("main")).not.toHaveClass("dark");
});
test("any component inside the provider can toggle", async () => {
  const { ThemeProvider, ThemeContext } = mod;
  function Probe() {
    const { theme, toggleTheme } = React.useContext(ThemeContext);
    return <button onClick={toggleTheme}>Theme is {theme}</button>;
  }
  render(<ThemeProvider><Probe /></ThemeProvider>);
  await user.click(screen.getByRole("button", { name: "Theme is light" }));
  expect(screen.getByRole("button", { name: "Theme is dark" })).toBeInTheDocument();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { createContext, useContext, useState } from "react";

export const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("light");
  const toggleTheme = () => setTheme((t) => (t === "light" ? "dark" : "light"));
  return <ThemeContext value={{ theme, toggleTheme }}>{children}</ThemeContext>;
}

function ThemeToggle() {
  const { theme, toggleTheme } = useContext(ThemeContext);
  return (
    <button onClick={toggleTheme} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-600">
      {theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
    </button>
  );
}

function Header() {
  return (
    <header className="flex items-center justify-between border-b border-slate-200 p-4 dark:border-slate-700">
      <b>ShopVerse</b>
      <ThemeToggle />
    </header>
  );
}

export function Page() {
  const { theme } = useContext(ThemeContext);
  return (
    <main className={(theme === "dark" ? "dark bg-slate-900 text-white" : "bg-white text-slate-900") + " min-h-screen"}>
      <Header />
      <p className="p-4">Today's deals are waiting for you.</p>
    </main>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <Page />
    </ThemeProvider>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";

type Theme = "light" | "dark";
type ThemeValue = { theme: Theme; toggleTheme: () => void };

export const ThemeContext = createContext<ThemeValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");
  const toggleTheme = () => setTheme((t) => (t === "light" ? "dark" : "light"));
  return <ThemeContext value={{ theme, toggleTheme }}>{children}</ThemeContext>;
}

function useThemeValue(): ThemeValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("Missing <ThemeProvider>");
  return ctx;
}

function ThemeToggle() {
  const { theme, toggleTheme } = useThemeValue();
  return (
    <button onClick={toggleTheme} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-600">
      {theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
    </button>
  );
}

function Header() {
  return (
    <header className="flex items-center justify-between border-b border-slate-200 p-4 dark:border-slate-700">
      <b>ShopVerse</b>
      <ThemeToggle />
    </header>
  );
}

export function Page() {
  const { theme } = useThemeValue();
  return (
    <main className={(theme === "dark" ? "dark bg-slate-900 text-white" : "bg-white text-slate-900") + " min-h-screen"}>
      <Header />
      <p className="p-4">Today's deals are waiting for you.</p>
    </main>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <Page />
    </ThemeProvider>
  );
}
`,
      },
      note: "The state lives in the provider; the context just carries it down together with the function that changes it. Adding the <code>dark</code> class also turns on every Tailwind <code>dark:</code> utility inside <code>&lt;main&gt;</code>.",
    },
    {
      label: "a one-line reducer",
      files: {
        "App.jsx": `import { createContext, useContext, useReducer } from "react";

export const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, toggleTheme] = useReducer((t) => (t === "light" ? "dark" : "light"), "light");
  return <ThemeContext value={{ theme, toggleTheme }}>{children}</ThemeContext>;
}

function ThemeToggle() {
  const { theme, toggleTheme } = useContext(ThemeContext);
  return (
    <button onClick={() => toggleTheme()} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-600">
      {theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
    </button>
  );
}

function Header() {
  return (
    <header className="flex items-center justify-between border-b border-slate-200 p-4 dark:border-slate-700">
      <b>ShopVerse</b>
      <ThemeToggle />
    </header>
  );
}

export function Page() {
  const { theme } = useContext(ThemeContext);
  return (
    <main className={(theme === "dark" ? "dark bg-slate-900 text-white" : "bg-white text-slate-900") + " min-h-screen"}>
      <Header />
      <p className="p-4">Today's deals are waiting for you.</p>
    </main>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <Page />
    </ThemeProvider>
  );
}
`,
      },
      note: "A reducer that ignores its action is a neat toggle: <code>dispatch()</code> flips the value. As a bonus, <code>dispatch</code> is stable across renders.",
    },
  ],
};
