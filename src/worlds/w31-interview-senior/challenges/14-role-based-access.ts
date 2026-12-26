import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w31-14",
  title: "Role-based access control",
  difficulty: 3,
  prompt: `<p>Use React Router (<code>react-router-dom</code>); <code>main.jsx</code> is ready. <code>signIn(email)</code> in <code>api.js</code> returns <code>{ name, role }</code> or throws. The roles are <code>viewer</code>, <code>editor</code> and <code>admin</code>.</p>
<ul>
<li>Pages (each with this heading): <code>/</code> <b>Dashboard</b> for everyone who is signed in, <code>/reports</code> <b>Reports</b> for editors and admins, <code>/users</code> <b>Users</b> for admins.</li>
<li>Signed out, every page leads to <code>/login</code>: heading <b>Sign in</b>, a box labelled <b>Email</b>, a button <b>Sign in</b>. A failure shows <b>Unknown email</b>. After signing in you land on the page you wanted.</li>
<li>Signed in without the right role: <b>You do not have access to this page</b>, at the same address.</li>
<li>A <code>&lt;nav&gt;</code> links only to the pages the role may open. It shows the name and a button <b>Sign out</b>.</li>
<li>Write the rules down once: the routes and the menu must use the same data.</li>
</ul>`,
  hint: [
    `A list <code>PAGES = [{ path, title, roles, element }]</code> can build both the routes and the menu.`,
    `Pass the wanted page along: <code>&lt;Navigate to="/login" replace state={{ from: location.pathname }} /&gt;</code>.`,
  ],
  files: {
    "App.jsx": `export default function App() {
  // TODO
  return <h1>Dashboard</h1>;
}
`,
    "main.jsx": `import { MemoryRouter } from "react-router-dom";
import App from "./App";

export default function Main({ initialPath = "/" }) {
  return (
    <MemoryRouter initialEntries={[initialPath]}>
      <App />
    </MemoryRouter>
  );
}
`,
    "api.js": `const USERS = {
  "vera@mail.com": { name: "Vera", role: "viewer" },
  "ed@mail.com": { name: "Ed", role: "editor" },
  "ada@mail.com": { name: "Ada", role: "admin" },
};

// The pretend server. Tests change these settings.
export const server = { delay: 200, expired: false };

export async function signIn(email) {
  await new Promise((resolve) => setTimeout(resolve, server.delay));
  if (!USERS[email]) throw new Error("401");
  return USERS[email];
}

/** Only for admins. Throws "401" when the session has expired. */
export async function fetchUserNames() {
  await new Promise((resolve) => setTimeout(resolve, server.delay));
  if (server.expired) throw new Error("401");
  return Object.values(USERS).map((user) => user.name);
}
`,
  },
  entry: "main.jsx",
  tests: `
import Main from "./main";
import { server } from "./api";
const start = (path) => { localStorage.clear(); sessionStorage.clear(); Object.assign(server, { delay: 5, expired: false }); return render(<Main initialPath={path} />); };
const heading = (name) => screen.findByRole("heading", { name });
const signIn = async (email) => { const box = await screen.findByLabelText("Email"); await user.clear(box); await user.type(box, email); await user.click(screen.getByRole("button", { name: "Sign in" })); };
const links = () => within(screen.getByRole("navigation")).queryAllByRole("link").map((l) => l.textContent);
test("signed out, every page asks you to sign in", async () => {
  start("/reports");
  expect(await heading("Sign in")).toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Reports" })).toBeNull();
  await signIn("who@mail.com");
  expect(await screen.findByText("Unknown email")).toBeInTheDocument();
  await signIn("ed@mail.com");
  expect(await heading("Reports")).toBeInTheDocument();
});
test("the menu follows the role", async () => {
  const { unmount } = start("/");
  await signIn("vera@mail.com");
  await heading("Dashboard");
  expect(links()).toEqual(["Dashboard"]);
  expect(screen.getByRole("navigation")).toHaveTextContent("Vera");
  unmount();
  start("/");
  await signIn("ada@mail.com");
  await heading("Dashboard");
  expect(links()).toEqual(["Dashboard", "Reports", "Users"]);
  await user.click(screen.getByRole("link", { name: "Users" }));
  expect(await heading("Users")).toBeInTheDocument();
});
test("the address alone does not open a page", async () => {
  start("/users");
  await signIn("ed@mail.com");
  expect(await screen.findByText("You do not have access to this page")).toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Users" })).toBeNull();
  expect(links()).toEqual(["Dashboard", "Reports"]);
});
test("signing out closes everything", async () => {
  start("/");
  await signIn("ada@mail.com");
  await heading("Dashboard");
  await user.click(screen.getByRole("button", { name: "Sign out" }));
  expect(await heading("Sign in")).toBeInTheDocument();
  expect(screen.queryByText("Ada")).toBeNull();
});`,
  followUps: [
    {
      title: "Requirements added during the round",
      prompt: `<ul>
<li>A reload keeps you signed in (<code>localStorage</code>, key <code>user</code>).</li>
<li>The Users page lists the names from <code>fetchUserNames()</code>. If that throws <code>"401"</code>, the session has expired: sign the user out and show <b>Your session has expired</b> on the sign-in page. Afterwards they return to Users.</li>
</ul>`,
      tests: `
test("a reload keeps the session", async () => {
  const { unmount } = start("/");
  await signIn("ed@mail.com");
  await heading("Dashboard");
  unmount();
  render(<Main initialPath="/reports" />);
  expect(await heading("Reports")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Sign out" }));
  expect(localStorage.getItem("user")).toBeNull();
});
test("an expired session signs out and comes back", async () => {
  start("/users");
  await signIn("ada@mail.com");
  expect(await screen.findByText("Vera")).toBeInTheDocument();
  await user.click(screen.getByRole("link", { name: "Dashboard" }));
  server.expired = true;
  await user.click(screen.getByRole("link", { name: "Users" }));
  expect(await screen.findByText("Your session has expired")).toBeInTheDocument();
  expect(await heading("Sign in")).toBeInTheDocument();
  server.expired = false;
  await signIn("ada@mail.com");
  expect(await heading("Users")).toBeInTheDocument();
  expect(await screen.findByText("Vera")).toBeInTheDocument();
});`,
    },
  ],
  solutions: [
    {
      label: "pages as data, one guard",
      files: {
        "auth.jsx": `import { createContext, useContext, useState } from "react";
import * as api from "./api";

const AuthContext = createContext(null);
const KEY = "user";

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(load);
  const [expired, setExpired] = useState(false);

  async function signIn(email) {
    const signedIn = await api.signIn(email);
    localStorage.setItem(KEY, JSON.stringify(signedIn));
    setUser(signedIn);
    setExpired(false);
  }

  function signOut({ expired: hasExpired = false } = {}) {
    localStorage.removeItem(KEY);
    setUser(null);
    setExpired(hasExpired);
  }

  return <AuthContext value={{ user, expired, signIn, signOut }}>{children}</AuthContext>;
}

export const useAuth = () => useContext(AuthContext);
`,
        "App.jsx": `import { useEffect, useEffectEvent, useState } from "react";
import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { fetchUserNames } from "./api";
import { AuthProvider, useAuth } from "./auth";

const Dashboard = () => <h1>Dashboard</h1>;
const Reports = () => <h1>Reports</h1>;

function Users() {
  const { signOut } = useAuth();
  const [names, setNames] = useState([]);
  const onError = useEffectEvent((error) => {
    if (error.message === "401") signOut({ expired: true });
  });

  useEffect(() => {
    let ignore = false;
    fetchUserNames().then(
      (loaded) => !ignore && setNames(loaded),
      (error) => !ignore && onError(error),
    );
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <>
      <h1>Users</h1>
      <ul>
        {names.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
    </>
  );
}

// The only place that knows who may see what
const PAGES = [
  { path: "/", title: "Dashboard", roles: ["viewer", "editor", "admin"], element: <Dashboard /> },
  { path: "/reports", title: "Reports", roles: ["editor", "admin"], element: <Reports /> },
  { path: "/users", title: "Users", roles: ["admin"], element: <Users /> },
];

function Guard({ page }) {
  const { user, signOut } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  return (
    <div className="p-6">
      <nav className="mb-6 flex gap-4">
        {PAGES.filter((p) => p.roles.includes(user.role)).map((p) => (
          <Link key={p.path} to={p.path}>
            {p.title}
          </Link>
        ))}
        <span className="ml-auto">{user.name}</span>
        <button onClick={() => signOut()}>Sign out</button>
      </nav>
      {page.roles.includes(user.role) ? page.element : <p role="alert">You do not have access to this page</p>}
    </div>
  );
}

function Login() {
  const { user, expired, signIn } = useAuth();
  const location = useLocation();
  const [failed, setFailed] = useState(false);
  if (user) return <Navigate to={location.state?.from ?? "/"} replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    setFailed(false);
    try {
      await signIn(new FormData(e.currentTarget).get("email").trim());
    } catch {
      setFailed(true);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-xs space-y-3 p-6">
      <h1 className="text-xl font-bold">Sign in</h1>
      {expired && <p>Your session has expired</p>}
      <label className="block">
        Email <input name="email" type="email" className="w-full rounded border px-3 py-1" />
      </label>
      {failed && <p role="alert">Unknown email</p>}
      <button className="rounded bg-blue-600 px-4 py-2 text-white">Sign in</button>
    </form>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        {PAGES.map((page) => (
          <Route key={page.path} path={page.path} element={<Guard page={page} />} />
        ))}
      </Routes>
    </AuthProvider>
  );
}
`,
      },
      note: `All of this only hides things. Anyone can change <code>localStorage</code> or call the API directly: the server has to check the role on every request.`,
    },
  ],
  traps: [
    {
      label: "the menu is filtered, the routes are not",
      files: {
        "App.jsx": `import { useState } from "react";
import { Link, Route, Routes } from "react-router-dom";
import { signIn } from "./api";
export default function App() {
  const [u, setU] = useState(null), [e, setE] = useState(""), [bad, setBad] = useState(false);
  if (!u) return (<><h1>Sign in</h1><input aria-label="Email" value={e} onChange={(x) => setE(x.target.value)} />{bad && "Unknown email"}<button onClick={() => signIn(e).then(setU, () => setBad(true))}>Sign in</button></>);
  return (<><nav><Link to="/">Dashboard</Link>{u.role !== "viewer" && <Link to="/reports">Reports</Link>}{u.role === "admin" && <Link to="/users">Users</Link>}{u.name}<button onClick={() => setU(null)}>Sign out</button></nav><Routes><Route path="/" element={<h1>Dashboard</h1>} /><Route path="/reports" element={<h1>Reports</h1>} /><Route path="/users" element={<h1>Users</h1>} /></Routes></>);
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> one table of rules, and the sentence "the server checks it again". Hiding a link is a courtesy, not protection.`,
};
