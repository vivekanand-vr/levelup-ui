import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w0-05",
  title: "Components in their own files",
  difficulty: 2,
  prompt: `<p>Finish <code>Header.jsx</code>: it should render a <code>&lt;header&gt;</code> element containing the text <b>ShopVerse</b>.</p>
<p>Then use it in <code>App.jsx</code>: render <code>&lt;Header /&gt;</code> followed by a <code>&lt;main&gt;</code> element with the text <b>Welcome!</b></p>`,
  hint: [
    'In App.jsx: <code>import Header from "./Header";</code>',
    "Wrap both in a fragment: <code>&lt;&gt;&lt;Header /&gt;&lt;main&gt;Welcome!&lt;/main&gt;&lt;/&gt;</code>",
  ],
  files: {
    "App.jsx": `export default function App() {
  return <main>Welcome!</main>;
}
`,
    "Header.jsx": `export default function Header() {
  return null;
}
`,
  },
  tests: `
import Header from "./Header";
test("Header renders a header element with ShopVerse", () => {
  render(<Header />);
  expect(screen.getByRole("banner")).toHaveTextContent("ShopVerse");
});
test("App shows the header", () => {
  render(<App />);
  expect(screen.getByRole("banner")).toHaveTextContent("ShopVerse");
});
test("App shows the main area after the header", () => {
  render(<App />);
  const main = screen.getByRole("main");
  expect(main).toHaveTextContent("Welcome!");
  expect(screen.getByRole("banner").compareDocumentPosition(main) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import Header from "./Header";\n\nexport default function App() {\n  return (\n    <>\n      <Header />\n      <main>Welcome!</main>\n    </>\n  );\n}\n`,
        "Header.jsx": `export default function Header() {\n  return <header>ShopVerse</header>;\n}\n`,
      },
      note: "<code>&lt;header&gt;</code> and <code>&lt;main&gt;</code> are landmark elements: screen readers use them to jump around the page. The tests find them by those roles (<code>banner</code> and <code>main</code>).",
    },
    {
      label: "named export",
      files: {
        "App.jsx": `import { Header } from "./Header";\n\nexport default function App() {\n  return (\n    <>\n      <Header />\n      <main>Welcome!</main>\n    </>\n  );\n}\n`,
        "Header.jsx": `export function Header() {\n  return <header>ShopVerse</header>;\n}\n\nexport default Header;\n`,
      },
      note: "A file can have both a named and a default export. Named imports must use the exact name, in braces.",
    },
  ],
};
