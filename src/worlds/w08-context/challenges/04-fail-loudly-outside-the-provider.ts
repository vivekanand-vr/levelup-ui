import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w8-04",
  title: "Fail loudly outside the provider",
  difficulty: 2,
  prompt: `<p><code>useTheme()</code> is the hook every component uses to read the theme. Used outside a <code>&lt;ThemeProvider&gt;</code>, it returns <code>null</code> and the app crashes later with a confusing <i>"Cannot read properties of null"</i>.</p>
<p>Make <code>useTheme</code> throw an <code>Error</code> with exactly this message when there's no provider: <b>useTheme must be used inside &lt;ThemeProvider&gt;</b>. Inside a provider it keeps returning <code>{ theme, setTheme }</code>.</p>`,
  hint: '<code>const ctx = useContext(ThemeContext); if (!ctx) throw new Error("…"); return ctx;</code>',
  files: {
    "App.jsx": `import { createContext, useContext, useState } from "react";

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("light");
  return <ThemeContext value={{ theme, setTheme }}>{children}</ThemeContext>;
}

export function useTheme() {
  // TODO: throw a helpful error when there's no ThemeProvider above
  return useContext(ThemeContext);
}

export function ThemeBadge() {
  const { theme } = useTheme();
  return <span className="rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-700">Theme: {theme}</span>;
}

export default function App() {
  return (
    <ThemeProvider>
      <div className="p-6">
        <ThemeBadge />
      </div>
    </ThemeProvider>
  );
}
`,
  },
  tests: `
test("works inside the provider", () => {
  render(<App />);
  expect(screen.getByText("Theme: light")).toBeInTheDocument();
});
test("outside a provider it throws the helpful error", () => {
  let error = null;
  try { render(<mod.ThemeBadge />); } catch (e) { error = e; }
  expect(error && error.message).toBe("useTheme must be used inside <ThemeProvider>");
});
test("setTheme from the hook still works", async () => {
  const { ThemeProvider, useTheme, ThemeBadge } = mod;
  function Dark() {
    const { setTheme } = useTheme();
    return <button onClick={() => setTheme("dark")}>Go dark</button>;
  }
  render(<ThemeProvider><ThemeBadge /><Dark /></ThemeProvider>);
  await user.click(screen.getByRole("button", { name: "Go dark" }));
  expect(screen.getByText("Theme: dark")).toBeInTheDocument();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { createContext, useContext, useState } from "react";

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("light");
  return <ThemeContext value={{ theme, setTheme }}>{children}</ThemeContext>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}

export function ThemeBadge() {
  const { theme } = useTheme();
  return <span className="rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-700">Theme: {theme}</span>;
}

export default function App() {
  return (
    <ThemeProvider>
      <div className="p-6">
        <ThemeBadge />
      </div>
    </ThemeProvider>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { createContext, useContext, useState } from "react";
import type { Dispatch, ReactNode, SetStateAction } from "react";

type Theme = "light" | "dark";
type ThemeValue = { theme: Theme; setTheme: Dispatch<SetStateAction<Theme>> };

const ThemeContext = createContext<ThemeValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");
  return <ThemeContext value={{ theme, setTheme }}>{children}</ThemeContext>;
}

export function useTheme(): ThemeValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx; // TypeScript now knows ctx is not null
}

export function ThemeBadge() {
  const { theme } = useTheme();
  return <span className="rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-700">Theme: {theme}</span>;
}

export default function App() {
  return (
    <ThemeProvider>
      <div className="p-6">
        <ThemeBadge />
      </div>
    </ThemeProvider>
  );
}
`,
      },
      note: "In TypeScript this pattern also removes <code>null</code> from the type, so callers never need <code>?.</code>. <code>Dispatch&lt;SetStateAction&lt;Theme&gt;&gt;</code> is the exact type of a <code>useState</code> setter.",
    },
    {
      label: "use() inside the hook",
      files: {
        "App.jsx": `import { createContext, use, useState } from "react";

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("light");
  return <ThemeContext value={{ theme, setTheme }}>{children}</ThemeContext>;
}

export function useTheme() {
  const ctx = use(ThemeContext);
  if (ctx === null) {
    throw new Error("useTheme must be used inside <ThemeProvider>");
  }
  return ctx;
}

export function ThemeBadge() {
  const { theme } = useTheme();
  return <span className="rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-700">Theme: {theme}</span>;
}

export default function App() {
  return (
    <ThemeProvider>
      <div className="p-6">
        <ThemeBadge />
      </div>
    </ThemeProvider>
  );
}
`,
      },
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `import { createContext, useContext, useState } from "react";

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("light");
  return <ThemeContext value={{ theme, setTheme }}>{children}</ThemeContext>;
}

export function useTheme() {
  return useContext(ThemeContext) ?? { theme: "light", setTheme() {} };
}

export function ThemeBadge() {
  const { theme } = useTheme();
  return <span>Theme: {theme}</span>;
}

export default function App() {
  return <ThemeProvider><ThemeBadge /></ThemeProvider>;
}
`,
      },
    },
  ],
  explain:
    "Quietly returning a fake value (the trap) hides the bug: the theme simply never changes and nobody knows why. A thrown error points straight at the component that's in the wrong place.",
};
