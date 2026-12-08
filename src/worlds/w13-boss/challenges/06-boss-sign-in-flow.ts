import type { Challenge } from "../../types";

// ------------------------------------------------------------------ 6
export const challenge: Challenge = {
  id: "w13-06",
  title: "BOSS: Sign-in flow",
  difficulty: 4,
  prompt: `<p>Add accounts to ShopVerse. The fake API's <code>login(email, password)</code> resolves with <code>{ id, name, email }</code> or rejects with <b>Wrong email or password</b>. The password is always <code>secret</code> (try <code>aarav@example.com</code>).</p>
<ul>
<li><b>auth.jsx</b> exports <code>AuthProvider</code> and <code>useAuth()</code>, which returns <code>{ user, login, logout }</code>. <code>user</code> is <code>null</code> when signed out. <code>useAuth</code> throws an error if used outside the provider.</li>
<li><b>Signed out:</b> <code>LoginForm</code> shows inputs labelled <b>Email</b> and <b>Password</b> (<code>type="password"</code>) and a <b>Sign in</b> submit button. While signing in, the button is disabled and reads <b>Signing in...</b>. A failure shows the error message in a <code>role="alert"</code> element.</li>
<li><b>Signed in:</b> instead of the form, show an <code>&lt;h2&gt;</code> <b>Account</b>, the text <b>Signed in as {name}</b>, and a <b>Sign out</b> button that returns to the form.</li>
</ul>`,
  hint: [
    "<code>AuthProvider</code> holds <code>user</code> in state; its <code>login</code> awaits the API's <code>login</code> and then calls <code>setUser</code>. Let errors propagate to the caller.",
    "<code>LoginForm</code> owns <code>pending</code> and <code>error</code>: <code>e.preventDefault()</code>, set pending, <code>try { await login(...) } catch (err) { setError(err.message); setPending(false); }</code>.",
    "In <code>App</code>, a small component inside the provider picks the view: <code>user ? &lt;Account /&gt; : &lt;LoginForm /&gt;</code>.",
  ],
  files: {
    "App.jsx": `import { AuthProvider, useAuth } from "./auth";
import LoginForm from "./LoginForm";

function Account() {
  // TODO: <h2>Account</h2>, "Signed in as {name}", Sign out button
  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <main className="mx-auto max-w-sm p-6">
        <LoginForm />
      </main>
    </AuthProvider>
  );
}
`,
    "auth.jsx": `import { createContext, useContext } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // TODO: user state, login (via shopverse), logout
  return children;
}

export function useAuth() {
  // TODO: throw when there's no provider
  return useContext(AuthContext) || {};
}
`,
    "LoginForm.jsx": `export default function LoginForm() {
  // TODO: Email, Password, Sign in / Signing in..., error alert
  return (
    <form className="space-y-3">
      <button>Sign in</button>
    </form>
  );
}
`,
  },
  tests: `
import { useAuth } from "./auth";
async function signIn(email, password) {
  await user.type(screen.getByLabelText("Email"), email);
  await user.type(screen.getByLabelText("Password"), password);
  await user.click(screen.getByRole("button", { name: "Sign in" }));
}
test("shows the sign-in form when signed out", () => {
  render(<App />);
  expect(screen.getByLabelText("Email")).toBeInTheDocument();
  expect(screen.getByLabelText("Password")).toHaveAttribute("type", "password");
  expect(screen.getByRole("button", { name: "Sign in" })).toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Account" })).toBeNull();
});
test("a wrong password shows an error and stays signed out", async () => {
  render(<App />);
  await signIn("aarav@example.com", "nope");
  expect(await screen.findByRole("alert")).toHaveTextContent("Wrong email or password");
  expect(screen.queryByRole("heading", { name: "Account" })).toBeNull();
  expect(screen.getByRole("button", { name: "Sign in" })).toBeEnabled();
});
test("the button is disabled while signing in", async () => {
  render(<App />);
  api.setDelay(250);
  await signIn("aarav@example.com", "secret");
  expect(screen.getByRole("button", { name: "Signing in..." })).toBeDisabled();
  expect(await screen.findByRole("heading", { name: "Account" }, { timeout: 2000 })).toBeInTheDocument();
});
test("signing in shows the account page", async () => {
  render(<App />);
  await signIn("aarav@example.com", "secret");
  expect(await screen.findByRole("heading", { name: "Account" })).toBeInTheDocument();
  expect(screen.getByText("Signed in as Aarav Sharma")).toBeInTheDocument();
  expect(api.calls("login")[0].args[0]).toBe("aarav@example.com");
  expect(screen.queryByLabelText("Password")).toBeNull();
});
test("Sign out returns to the form", async () => {
  render(<App />);
  await signIn("emma@example.com", "secret");
  await screen.findByText("Signed in as Emma Johansson");
  await user.click(screen.getByRole("button", { name: "Sign out" }));
  expect(screen.getByRole("button", { name: "Sign in" })).toBeInTheDocument();
  expect(screen.queryByText(/Signed in as/)).toBeNull();
});
test("useAuth throws outside AuthProvider", () => {
  let caught = null;
  function Probe() {
    try {
      useAuth();
    } catch (e) {
      caught = e;
    }
    return null;
  }
  render(<Probe />);
  expect(caught).toBeInstanceOf(Error);
});`,
  solutions: [
    {
      label: "context with user state",
      files: {
        "auth.jsx": `import { createContext, useContext, useState } from "react";
import { login as apiLogin } from "shopverse";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  async function login(email, password) {
    const signedIn = await apiLogin(email, password); // throws on failure
    setUser(signedIn);
    return signedIn;
  }
  function logout() {
    setUser(null);
  }

  return <AuthContext value={{ user, login, logout }}>{children}</AuthContext>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
`,
        "LoginForm.jsx": `import { useState } from "react";
import { useAuth } from "./auth";

export default function LoginForm() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setPending(true);
    setError("");
    try {
      await login(email, password);
      // on success this component unmounts, so there's nothing else to do
    } catch (err) {
      setError(err.message);
      setPending(false);
    }
  }

  const input = "mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2";
  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border p-6 shadow-sm">
      <h2 className="text-lg font-semibold">Sign in to ShopVerse</h2>
      <div>
        <label htmlFor="email" className="text-sm font-medium">Email</label>
        <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
      </div>
      <div>
        <label htmlFor="password" className="text-sm font-medium">Password</label>
        <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={input} />
      </div>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <button type="submit" disabled={pending} className="w-full rounded-lg bg-blue-600 py-2 font-medium text-white disabled:opacity-50">
        {pending ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
`,
        "App.jsx": `import { AuthProvider, useAuth } from "./auth";
import LoginForm from "./LoginForm";

function Account() {
  const { user, logout } = useAuth();
  return (
    <section className="space-y-3 rounded-2xl border p-6">
      <h2 className="text-lg font-semibold">Account</h2>
      <p className="text-slate-600">Signed in as {user.name}</p>
      <button onClick={logout} className="rounded-lg border px-4 py-2 text-sm">Sign out</button>
    </section>
  );
}

function Screen() {
  const { user } = useAuth();
  return user ? <Account /> : <LoginForm />;
}

export default function App() {
  return (
    <AuthProvider>
      <main className="mx-auto max-w-sm p-6">
        <Screen />
      </main>
    </AuthProvider>
  );
}
`,
      },
      ts: {
        "auth.tsx": `import { createContext, useContext, useState, type ReactNode } from "react";
import { login as apiLogin } from "shopverse";

export type User = { id: number; name: string; email: string };
type AuthValue = {
  user: User | null;
  login: (email: string, password: string) => Promise<User>;
  logout: () => void;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  async function login(email: string, password: string): Promise<User> {
    const signedIn: User = await apiLogin(email, password);
    setUser(signedIn);
    return signedIn;
  }

  return <AuthContext value={{ user, login, logout: () => setUser(null) }}>{children}</AuthContext>;
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
`,
        "LoginForm.tsx": `import { useState, type FormEvent } from "react";
import { useAuth } from "./auth";

export default function LoginForm() {
  const { login } = useAuth();
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [pending, setPending] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError("");
    try {
      await login(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed");
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border p-6">
      <label htmlFor="email" className="block text-sm font-medium">Email</label>
      <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-lg border px-3 py-2" />
      <label htmlFor="password" className="block text-sm font-medium">Password</label>
      <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-lg border px-3 py-2" />
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <button type="submit" disabled={pending} className="w-full rounded-lg bg-blue-600 py-2 text-white disabled:opacity-50">
        {pending ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
`,
        "App.tsx": `import { AuthProvider, useAuth } from "./auth";
import LoginForm from "./LoginForm";

function Account() {
  const { user, logout } = useAuth();
  if (!user) return null;
  return (
    <section className="space-y-3 rounded-2xl border p-6">
      <h2 className="text-lg font-semibold">Account</h2>
      <p>Signed in as {user.name}</p>
      <button onClick={logout}>Sign out</button>
    </section>
  );
}

function Screen() {
  const { user } = useAuth();
  return user ? <Account /> : <LoginForm />;
}

export default function App() {
  return (
    <AuthProvider>
      <main className="mx-auto max-w-sm p-6">
        <Screen />
      </main>
    </AuthProvider>
  );
}
`,
      },
      note: "The provider only knows <i>who</i> is signed in; the form owns its own pending and error state. Because <code>login</code> re-throws, the form can react to failures without the provider knowing anything about forms.",
    },
    {
      label: "status lives in the provider (reducer)",
      files: {
        "auth.jsx": `import { createContext, useContext, useReducer } from "react";
import { login as apiLogin } from "shopverse";

const AuthContext = createContext(null);
const initial = { status: "signedOut", user: null, error: "" };

function reducer(state, action) {
  switch (action.type) {
    case "start":
      return { status: "pending", user: null, error: "" };
    case "success":
      return { status: "signedIn", user: action.user, error: "" };
    case "failure":
      return { status: "signedOut", user: null, error: action.error };
    case "logout":
      return initial;
    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initial);
  async function login(email, password) {
    dispatch({ type: "start" });
    try {
      const user = await apiLogin(email, password);
      dispatch({ type: "success", user });
    } catch (err) {
      dispatch({ type: "failure", error: err.message });
    }
  }
  const value = { ...state, login, logout: () => dispatch({ type: "logout" }) };
  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
`,
        "LoginForm.jsx": `import { useAuth } from "./auth";

export default function LoginForm() {
  const { login, status, error } = useAuth();
  const pending = status === "pending";

  function handleSubmit(e) {
    e.preventDefault();
    const { email, password } = e.currentTarget.elements; // inputs by their name
    login(email.value, password.value);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <label htmlFor="email">Email</label>
      <input id="email" name="email" type="email" />
      <label htmlFor="password">Password</label>
      <input id="password" name="password" type="password" />
      {error && <p role="alert">{error}</p>}
      <button type="submit" disabled={pending}>{pending ? "Signing in..." : "Sign in"}</button>
    </form>
  );
}
`,
        "App.jsx": `import { AuthProvider, useAuth } from "./auth";
import LoginForm from "./LoginForm";

function Screen() {
  const { user, logout } = useAuth();
  if (!user) return <LoginForm />;
  return (
    <section>
      <h2>Account</h2>
      <p>Signed in as {user.name}</p>
      <button onClick={logout}>Sign out</button>
    </section>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <main className="p-6">
        <Screen />
      </main>
    </AuthProvider>
  );
}
`,
      },
      note: "Here the provider is a small state machine (<code>signedOut → pending → signedIn</code>) and the form is uncontrolled, reading values from <code>form.elements</code> by input name. Good when several parts of the app need to know a sign-in is in progress, such as a spinner in the header.",
    },
  ],
  traps: [
    {
      files: {
        "auth.jsx": `import { createContext, useContext, useState } from "react";
import { login as apiLogin } from "shopverse";
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  async function login(email, password) {
    setUser({ email, name: email });
    apiLogin(email, password).then(setUser).catch(() => {});
  }
  return <AuthContext value={{ user, login, logout: () => setUser(null) }}>{children}</AuthContext>;
}
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
`,
        "LoginForm.jsx": `import { useState } from "react";
import { useAuth } from "./auth";
export default function LoginForm() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  return (
    <form onSubmit={(e) => { e.preventDefault(); login(email, password); }}>
      <label htmlFor="e">Email</label><input id="e" value={email} onChange={(e) => setEmail(e.target.value)} />
      <label htmlFor="p">Password</label><input id="p" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <button>Sign in</button>
    </form>
  );
}
`,
        "App.jsx": `import { AuthProvider, useAuth } from "./auth";
import LoginForm from "./LoginForm";
function Screen() {
  const { user, logout } = useAuth();
  return user ? <section><h2>Account</h2><p>Signed in as {user.name}</p><button onClick={logout}>Sign out</button></section> : <LoginForm />;
}
export default function App() {
  return <AuthProvider><Screen /></AuthProvider>;
}
`,
      },
    },
  ],
  explain:
    "The trap signs the user in <i>before</i> the server answers. Showing an account page for a wrong password is a security bug, not just a UI bug: only trust the server's response.",
};
