import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w8-02",
  title: "A sensible default",
  difficulty: 1,
  prompt: `<p><code>Greeting</code> shows a greeting in the language from <code>LanguageContext</code>: <b>Hello</b> (<code>"en"</code>), <b>Hej</b> (<code>"sv"</code>) or <b>Namaste</b> (<code>"hi"</code>), followed by <b>, shopper!</b></p>
<p>The first greeting in <code>App</code> has no provider above it, so it shows only ", shopper!". Make English the language used when there's no provider, so it shows <b>Hello, shopper!</b>, without wrapping it in a provider.</p>`,
  hint: "The argument of <code>createContext(…)</code> is the value components get when no provider is above them.",
  files: {
    "App.jsx": `import { createContext, useContext } from "react";

export const LanguageContext = createContext();

const greetings = { en: "Hello", sv: "Hej", hi: "Namaste" };

export function Greeting() {
  const lang = useContext(LanguageContext);
  return <p className="text-xl font-semibold">{greetings[lang]}, shopper!</p>;
}

export default function App() {
  return (
    <div className="space-y-2 p-6">
      <Greeting />
      <LanguageContext value="sv">
        <Greeting />
      </LanguageContext>
    </div>
  );
}
`,
  },
  tests: `
test("without a provider the greeting is in English", () => {
  render(<mod.Greeting />);
  expect(screen.getByText("Hello, shopper!")).toBeInTheDocument();
});
test("App shows the English and the Swedish greeting", () => {
  render(<App />);
  expect(screen.getByText("Hello, shopper!")).toBeInTheDocument();
  expect(screen.getByText("Hej, shopper!")).toBeInTheDocument();
});
test("a provider still overrides the default", () => {
  const { LanguageContext, Greeting } = mod;
  render(<LanguageContext.Provider value="hi"><Greeting /></LanguageContext.Provider>);
  expect(screen.getByText("Namaste, shopper!")).toBeInTheDocument();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { createContext, useContext } from "react";

export const LanguageContext = createContext("en");

const greetings = { en: "Hello", sv: "Hej", hi: "Namaste" };

export function Greeting() {
  const lang = useContext(LanguageContext);
  return <p className="text-xl font-semibold">{greetings[lang]}, shopper!</p>;
}

export default function App() {
  return (
    <div className="space-y-2 p-6">
      <Greeting />
      <LanguageContext value="sv">
        <Greeting />
      </LanguageContext>
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { createContext, useContext } from "react";

type Lang = "en" | "sv" | "hi";

export const LanguageContext = createContext<Lang>("en");

const greetings: Record<Lang, string> = { en: "Hello", sv: "Hej", hi: "Namaste" };

export function Greeting() {
  const lang = useContext(LanguageContext);
  return <p className="text-xl font-semibold">{greetings[lang]}, shopper!</p>;
}

export default function App() {
  return (
    <div className="space-y-2 p-6">
      <Greeting />
      <LanguageContext value="sv">
        <Greeting />
      </LanguageContext>
    </div>
  );
}
`,
      },
      note: "The default is only used when there's <i>no</i> provider above. It isn't a fallback for a provider whose value is <code>undefined</code>.",
    },
    {
      label: "fallback in the component",
      files: {
        "App.jsx": `import { createContext, useContext } from "react";

export const LanguageContext = createContext();

const greetings = { en: "Hello", sv: "Hej", hi: "Namaste" };

export function Greeting() {
  const lang = useContext(LanguageContext) ?? "en";
  return <p className="text-xl font-semibold">{greetings[lang]}, shopper!</p>;
}

export default function App() {
  return (
    <div className="space-y-2 p-6">
      <Greeting />
      <LanguageContext value="sv">
        <Greeting />
      </LanguageContext>
    </div>
  );
}
`,
      },
      note: "This also works, but every consumer has to remember the fallback. Putting the default in <code>createContext</code> keeps it in one place.",
    },
  ],
};
