import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w12-05",
  title: "Sign in with useActionState",
  difficulty: 3,
  prompt: `<p>Build the sign-in form with a form <b>Action</b>:</p>
<ul>
<li>Inputs labelled <b>Email</b> (<code>name="email"</code>) and <b>Password</b> (<code>name="password"</code>, <code>type="password"</code>).</li>
<li>Use <code>useActionState</code>: the action calls <code>login(email, password)</code> from <code>shopverse</code> (the password is <code>secret</code>).</li>
<li>While pending, the submit button reads <b>Signing in...</b> and is disabled; otherwise it reads <b>Sign in</b>.</li>
<li>On failure, show the error message in <code>&lt;p role="alert"&gt;</code>. On success, show <b>Welcome, </b> and the user's name (for example <b>Welcome, Aarav Sharma</b>).</li>
</ul>`,
  hint: [
    "<code>const [state, formAction, isPending] = useActionState(signIn, {});</code> and <code>&lt;form action={formAction}&gt;</code>.",
    'In <code>signIn(prev, formData)</code>: <code>try { return { user: await login(formData.get("email"), formData.get("password")) }; } catch (e) { return { error: e.message }; }</code>',
  ],
  files: {
    "App.jsx": `import { useActionState } from "react";
import { login } from "shopverse";

export default function App() {
  return (
    <form onSubmit={(e) => e.preventDefault()} className="max-w-xs space-y-3 p-6">
      <label className="block text-sm font-medium">
        Email
        <input name="email" className="mt-1 w-full rounded-lg border px-3 py-2" />
      </label>
      <label className="block text-sm font-medium">
        Password
        <input name="password" type="password" className="mt-1 w-full rounded-lg border px-3 py-2" />
      </label>
      <button className="w-full rounded-lg bg-blue-600 py-2 text-white">Sign in</button>
    </form>
  );
}
`,
  },
  tests: `
async function fill(email, password) {
  await user.clear(screen.getByLabelText("Email"));
  await user.type(screen.getByLabelText("Email"), email);
  await user.clear(screen.getByLabelText("Password"));
  await user.type(screen.getByLabelText("Password"), password);
  await user.click(screen.getByRole("button", { name: "Sign in" }));
}
test("shows the error for a wrong password", async () => {
  render(<App />);
  await fill("aarav@example.com", "nope");
  expect(await screen.findByRole("alert")).toHaveTextContent("Wrong email or password");
});
test("welcomes the user on success", async () => {
  render(<App />);
  await fill("aarav@example.com", "secret");
  expect(await screen.findByText("Welcome, Aarav Sharma")).toBeInTheDocument();
  expect(api.calls("login")[0].args).toEqual(["aarav@example.com"]);
});
test("the button shows Signing in... and is disabled while pending", async () => {
  api.setDelay(250);
  render(<App />);
  await fill("emma@example.com", "secret");
  const btn = await screen.findByRole("button", { name: "Signing in..." });
  expect(btn).toBeDisabled();
  expect(await screen.findByText("Welcome, Emma Johansson")).toBeInTheDocument();
});
test("the error goes away after a successful retry", async () => {
  render(<App />);
  await fill("liam@example.com", "x");
  await screen.findByRole("alert");
  await fill("liam@example.com", "secret");
  expect(await screen.findByText("Welcome, Liam Smith")).toBeInTheDocument();
  expect(screen.queryByRole("alert")).toBeNull();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useActionState } from "react";
import { login } from "shopverse";

async function signIn(prev, formData) {
  try {
    const user = await login(formData.get("email"), formData.get("password"));
    return { user };
  } catch (e) {
    return { error: e.message };
  }
}

export default function App() {
  const [state, formAction, isPending] = useActionState(signIn, {});

  return (
    <form action={formAction} className="max-w-xs space-y-3 p-6">
      <label className="block text-sm font-medium">
        Email
        <input name="email" className="mt-1 w-full rounded-lg border px-3 py-2" />
      </label>
      <label className="block text-sm font-medium">
        Password
        <input name="password" type="password" className="mt-1 w-full rounded-lg border px-3 py-2" />
      </label>
      <button disabled={isPending} className="w-full rounded-lg bg-blue-600 py-2 text-white disabled:opacity-50">
        {isPending ? "Signing in..." : "Sign in"}
      </button>
      {state.error && <p role="alert" className="text-sm text-red-600">{state.error}</p>}
      {state.user && <p className="text-green-700">Welcome, {state.user.name}</p>}
    </form>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useActionState } from "react";
import { login } from "shopverse";

type User = { id: number; name: string; email: string };
type State = { user?: User; error?: string };

async function signIn(prev: State, formData: FormData): Promise<State> {
  try {
    const user = await login(String(formData.get("email")), String(formData.get("password")));
    return { user };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export default function App() {
  const [state, formAction, isPending] = useActionState<State, FormData>(signIn, {});

  return (
    <form action={formAction} className="max-w-xs space-y-3 p-6">
      <label className="block text-sm font-medium">
        Email
        <input name="email" className="mt-1 w-full rounded-lg border px-3 py-2" />
      </label>
      <label className="block text-sm font-medium">
        Password
        <input name="password" type="password" className="mt-1 w-full rounded-lg border px-3 py-2" />
      </label>
      <button disabled={isPending} className="w-full rounded-lg bg-blue-600 py-2 text-white disabled:opacity-50">
        {isPending ? "Signing in..." : "Sign in"}
      </button>
      {state.error && <p role="alert" className="text-sm text-red-600">{state.error}</p>}
      {state.user && <p className="text-green-700">Welcome, {state.user.name}</p>}
    </form>
  );
}
`,
      },
      note: "No <code>useState</code> for the fields, no <code>preventDefault</code>, no manual pending flag. Each submission returns a fresh state, so an old error disappears automatically.",
    },
    {
      label: "onSubmit + useTransition",
      files: {
        "App.jsx": `import { useState, useTransition } from "react";
import { login } from "shopverse";

export default function App() {
  const [state, setState] = useState({});
  const [isPending, startTransition] = useTransition();

  function onSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      try {
        const user = await login(formData.get("email"), formData.get("password"));
        startTransition(() => setState({ user }));
      } catch (err) {
        startTransition(() => setState({ error: err.message }));
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="p-6">
      <label>Email <input name="email" /></label>
      <label>Password <input name="password" type="password" /></label>
      <button disabled={isPending}>{isPending ? "Signing in..." : "Sign in"}</button>
      {state.error && <p role="alert">{state.error}</p>}
      {state.user && <p>Welcome, {state.user.name}</p>}
    </form>
  );
}
`,
      },
      note: "This is what <code>useActionState</code> does for you behind the scenes. You'll still see this shape in codebases written before React 19.",
    },
  ],
};
