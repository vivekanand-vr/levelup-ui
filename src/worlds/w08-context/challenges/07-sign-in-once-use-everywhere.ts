import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w8-07",
  title: "Sign in once, use everywhere",
  difficulty: 3,
  prompt: `<p>The screens in <code>App.jsx</code> are done and read everything through <code>useAuth()</code>. Finish <code>AuthProvider</code> in <code>auth.jsx</code> so it provides <code>{ user, error, login, logout }</code>:</p>
<ul>
<li><code>login(email, password)</code> calls <code>login</code> from <code>"shopverse"</code> (imported as <code>loginRequest</code>). On success, store the returned user (<code>{ id, name, email }</code>) and clear any error. On failure, store the error's message (for example <b>Wrong email or password</b>).</li>
<li><code>logout()</code> forgets the user.</li>
</ul>
<p>The header then shows <b>Hi, Aarav Sharma</b> after signing in with <code>aarav@example.com</code> and the password <code>secret</code>, and <b>Hi, guest</b> otherwise.</p>`,
  hint: [
    "Two pieces of state: <code>const [user, setUser] = useState(null)</code> and <code>const [error, setError] = useState(null)</code>.",
    "<code>async function login(email, password) { try { setUser(await loginRequest(email, password)); setError(null); } catch (e) { setError(e.message); } }</code>",
  ],
  files: {
    "App.jsx": `import { useState } from "react";
import { AuthProvider, useAuth } from "./auth";

function Header() {
  const { user } = useAuth();
  return (
    <header className="flex items-center justify-between border-b border-slate-200 p-4">
      <b>ShopVerse</b>
      <span className="text-sm">{user ? "Hi, " + user.name : "Hi, guest"}</span>
    </header>
  );
}

function LoginForm() {
  const { login, error } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        login(email, password);
      }}
      className="max-w-sm space-y-3 p-4"
    >
      <label className="block text-sm font-medium">
        Email
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2"
        />
      </label>
      <label className="block text-sm font-medium">
        Password
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2"
        />
      </label>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <button className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white">Sign in</button>
    </form>
  );
}

function Account() {
  const { user, logout } = useAuth();
  return (
    <div className="space-y-2 p-4">
      <p>Signed in as {user.email}</p>
      <button onClick={logout} className="rounded-lg border border-slate-300 px-3 py-1.5">Sign out</button>
    </div>
  );
}

function Main() {
  const { user } = useAuth();
  return user ? <Account /> : <LoginForm />;
}

export default function App() {
  return (
    <AuthProvider>
      <Header />
      <Main />
    </AuthProvider>
  );
}
`,
    "auth.jsx": `import { createContext, useContext } from "react";
import { login as loginRequest } from "shopverse";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // TODO: keep the signed-in user and the last error message in state.
  // login(email, password) calls loginRequest(email, password).
  // logout() forgets the user.
  const value = { user: null, error: null, login: async () => {}, logout: () => {} };
  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
`,
  },
  tests: `
async function signIn(email, password) {
  await user.type(screen.getByLabelText("Email"), email);
  await user.type(screen.getByLabelText("Password"), password);
  await user.click(screen.getByRole("button", { name: "Sign in" }));
}
test("starts signed out", () => {
  render(<App />);
  expect(screen.getByText("Hi, guest")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Sign in" })).toBeInTheDocument();
});
test("signing in shows the customer everywhere", async () => {
  render(<App />);
  await signIn("aarav@example.com", "secret");
  expect(await screen.findByText("Hi, Aarav Sharma")).toBeInTheDocument();
  expect(screen.getByText("Signed in as aarav@example.com")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Sign in" })).toBeNull();
});
test("the store's login function is used", async () => {
  render(<App />);
  await signIn("aarav@example.com", "secret");
  await screen.findByText("Hi, Aarav Sharma");
  expect(api.calls("login")).toHaveLength(1);
  expect(api.calls("login")[0].args).toEqual(["aarav@example.com"]);
});
test("a wrong password shows the error", async () => {
  render(<App />);
  await signIn("aarav@example.com", "wrong");
  expect(await screen.findByRole("alert")).toHaveTextContent("Wrong email or password");
  expect(screen.getByText("Hi, guest")).toBeInTheDocument();
});
test("signing out goes back to guest", async () => {
  render(<App />);
  await signIn("emma@example.com", "secret");
  await screen.findByText("Hi, Emma Johansson");
  await user.click(screen.getByRole("button", { name: "Sign out" }));
  expect(screen.getByText("Hi, guest")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Sign in" })).toBeInTheDocument();
});
test("a successful sign-in clears an earlier error", async () => {
  render(<App />);
  await signIn("aarav@example.com", "nope");
  await screen.findByRole("alert");
  await user.clear(screen.getByLabelText("Password"));
  await user.type(screen.getByLabelText("Password"), "secret");
  await user.click(screen.getByRole("button", { name: "Sign in" }));
  await screen.findByText("Hi, Aarav Sharma");
  await user.click(screen.getByRole("button", { name: "Sign out" }));
  expect(screen.queryByRole("alert")).toBeNull();
});`,
  solutions: [
    {
      label: "useState",
      files: {
        "auth.jsx": `import { createContext, useContext, useState } from "react";
import { login as loginRequest } from "shopverse";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);

  async function login(email, password) {
    try {
      const signedIn = await loginRequest(email, password);
      setUser(signedIn);
      setError(null);
    } catch (e) {
      setError(e.message);
    }
  }

  function logout() {
    setUser(null);
  }

  return <AuthContext value={{ user, error, login, logout }}>{children}</AuthContext>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
`,
      },
      ts: {
        "auth.tsx": `import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";
import { login as loginRequest } from "shopverse";

export type User = { id: number; name: string; email: string };

type AuthValue = {
  user: User | null;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function login(email: string, password: string) {
    try {
      const signedIn: User = await loginRequest(email, password);
      setUser(signedIn);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sign-in failed");
    }
  }

  function logout() {
    setUser(null);
  }

  return <AuthContext value={{ user, error, login, logout }}>{children}</AuthContext>;
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
`,
      },
      note: "In TypeScript, a caught error is <code>unknown</code>, so check <code>e instanceof Error</code> before reading <code>.message</code>.",
    },
    {
      label: "useReducer",
      files: {
        "auth.jsx": `import { createContext, useContext, useReducer } from "react";
import { login as loginRequest } from "shopverse";

function authReducer(state, action) {
  switch (action.type) {
    case "signedIn":
      return { user: action.user, error: null };
    case "failed":
      return { ...state, error: action.message };
    case "signedOut":
      return { user: null, error: null };
    default:
      throw new Error("Unknown action: " + action.type);
  }
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, { user: null, error: null });

  async function login(email, password) {
    try {
      dispatch({ type: "signedIn", user: await loginRequest(email, password) });
    } catch (e) {
      dispatch({ type: "failed", message: e.message });
    }
  }

  const value = { ...state, login, logout: () => dispatch({ type: "signedOut" }) };
  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
`,
      },
      note: "<code>user</code> and <code>error</code> always change together, which makes them a natural fit for one reducer: it's impossible to forget to clear the error on success.",
    },
  ],
};
