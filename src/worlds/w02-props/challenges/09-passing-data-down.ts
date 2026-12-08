import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w2-09",
  title: "Passing data down",
  difficulty: 3,
  prompt: `<p>The signed-in <code>user</code> lives in <code>App</code>, but the <code>UserMenu</code> two levels down needs it. Pass it through:</p>
<ul>
<li><code>App</code> renders <code>&lt;Header user={user} /&gt;</code>.</li>
<li><code>Header</code> (in <code>Header.jsx</code>) renders a <code>&lt;header&gt;</code> with the text <b>ShopVerse</b> and <code>&lt;UserMenu user={user} /&gt;</code>.</li>
<li><code>UserMenu</code> (in <code>UserMenu.jsx</code>) shows <b>Signed in as NAME</b> using <code>user.name</code>.</li>
</ul>`,
  hint: [
    "Each component needs <code>{ user }</code> in its parameters.",
    "Header doesn't use the user itself; it just passes it on. That's prop drilling.",
  ],
  files: {
    "App.jsx": `import Header from "./Header";

const user = { id: 1, name: "Aarav Sharma" };

export default function App() {
  return <Header />;
}
`,
    "Header.jsx": `import UserMenu from "./UserMenu";

export default function Header() {
  return (
    <header className="flex justify-between p-4">
      <span className="font-bold">ShopVerse</span>
      <UserMenu />
    </header>
  );
}
`,
    "UserMenu.jsx": `export default function UserMenu() {
  return <span>Signed in as ...</span>;
}
`,
  },
  tests: `
import Header from "./Header";
import UserMenu from "./UserMenu";
test("App shows the signed-in user in the header", () => {
  render(<App />);
  expect(within(screen.getByRole("banner")).getByText("Signed in as Aarav Sharma")).toBeInTheDocument();
});
test("UserMenu shows the user it receives", () => {
  render(<UserMenu user={{ id: 2, name: "Emma Johansson" }} />);
  expect(screen.getByText("Signed in as Emma Johansson")).toBeInTheDocument();
});
test("Header passes its user down", () => {
  render(<Header user={{ id: 3, name: "Liam Smith" }} />);
  expect(screen.getByRole("banner")).toHaveTextContent("ShopVerse");
  expect(screen.getByText("Signed in as Liam Smith")).toBeInTheDocument();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import Header from "./Header";

const user = { id: 1, name: "Aarav Sharma" };

export default function App() {
  return <Header user={user} />;
}
`,
        "Header.jsx": `import UserMenu from "./UserMenu";

export default function Header({ user }) {
  return (
    <header className="flex justify-between p-4">
      <span className="font-bold">ShopVerse</span>
      <UserMenu user={user} />
    </header>
  );
}
`,
        "UserMenu.jsx": `export default function UserMenu({ user }) {
  return <span>Signed in as {user.name}</span>;
}
`,
      },
      ts: {
        "App.tsx": `import Header from "./Header";

export type User = { id: number; name: string };

const user: User = { id: 1, name: "Aarav Sharma" };

export default function App() {
  return <Header user={user} />;
}
`,
        "Header.tsx": `import UserMenu from "./UserMenu";
import type { User } from "./App";

export default function Header({ user }: { user: User }) {
  return (
    <header className="flex justify-between p-4">
      <span className="font-bold">ShopVerse</span>
      <UserMenu user={user} />
    </header>
  );
}
`,
        "UserMenu.tsx": `import type { User } from "./App";

export default function UserMenu({ user }: { user: User }) {
  return <span>Signed in as {user.name}</span>;
}
`,
      },
      note: "<code>import type</code> imports only a type; it disappears when the code is compiled, so it can't create a circular import at runtime.",
    },
    {
      label: "pass only what's needed",
      files: {
        "App.jsx": `import Header from "./Header";

const user = { id: 1, name: "Aarav Sharma" };

export default function App() {
  return <Header user={user} />;
}
`,
        "Header.jsx": `import UserMenu from "./UserMenu";

export default function Header({ user }) {
  return (
    <header className="flex justify-between p-4">
      <span className="font-bold">ShopVerse</span>
      <UserMenu user={user} />
    </header>
  );
}
`,
        "UserMenu.jsx": `export default function UserMenu({ user: { name } }) {
  return <span>Signed in as {name}</span>;
}
`,
      },
      note: "Nested destructuring pulls <code>name</code> straight out of the <code>user</code> prop.",
    },
  ],
};
