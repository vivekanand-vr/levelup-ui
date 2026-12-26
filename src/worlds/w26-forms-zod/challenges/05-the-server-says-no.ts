import type { Challenge } from "../../types";
import { button, fieldFile } from "../shared";

const form = (submit: string, imports: string, extra: string, btn: string) => `import { useForm } from "react-hook-form";
import { login } from "shopverse";
import Field from "./Field";

export default function Login({ onLogin }) {
  const { ${imports} } = useForm({ defaultValues: { email: "", password: "" } });

${submit}

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="max-w-sm space-y-3 p-4">
      <Field label="Email" error={errors.email} {...register("email", { required: "Enter your email" })} />
      <Field label="Password" type="password" error={errors.password} {...register("password", { required: "Enter your password" })} />
${extra}      ${btn}
    </form>
  );
}
`;
const goodButton = `<button disabled={isSubmitting} className="${button}">{isSubmitting ? "Signing in…" : "Sign in"}</button>`;
const goodSubmit = `  async function onSubmit({ email, password }) {
    try {
      onLogin(await login(email, password));
    } catch (error) {
      setError("root.server", { message: error.message });
      resetField("password");
    }
  }`;
const alert = `      {errors.root?.server && <p role="alert" className="rounded bg-red-50 p-2 text-red-700">{errors.root.server.message}</p>}
`;

export const challenge: Challenge = {
  id: "w26-05",
  title: "The server says no",
  difficulty: 3,
  prompt: `<p><code>login(email, password)</code> from <code>"shopverse"</code> returns a promise of the user, or rejects with a message. (The password of every customer is <code>secret</code>, for example <code>emma@example.com</code>.) Finish <code>Login.jsx</code>:</p>
<ul>
<li>A successful login calls <code>onLogin</code> with the user.</li>
<li>During the request the button is disabled and says <b>Signing in…</b> instead of <b>Sign in</b>.</li>
<li>If it fails, show the error's message in a <code>role="alert"</code>, <b>empty the password</b> and keep the email.</li>
<li>The next attempt starts without the old message.</li>
</ul>`,
  hint: [
    "Make <code>onSubmit</code> <code>async</code> and <code>await</code> the login: <code>formState.isSubmitting</code> is true until it finishes.",
    "In the <code>catch</code>: <code>setError(\"root.server\", { message: error.message })</code>, shown with <code>errors.root?.server</code>. RHF removes <code>root</code> errors at the next submit.",
    "<code>resetField(\"password\")</code> puts one field back to its default value.",
  ],
  files: {
    "Login.jsx": form(
      `  function onSubmit({ email, password }) {
    // TODO: wait for the answer, and handle a failed login
    login(email, password).then(onLogin, () => {});
  }`,
      "register, handleSubmit, formState: { errors }",
      "",
      `<button className="${button}">Sign in</button>`,
    ),
    "Field.jsx": fieldFile,
    "App.jsx": `import { useState } from "react";
import Login from "./Login";

export default function App() {
  const [user, setUser] = useState(null);
  return user ? <p className="p-4">Hello, {user.name}!</p> : <Login onLogin={setUser} />;
}
`,
  },
  entry: "App.jsx",
  tests: `
async function signIn(email, password) {
  if (email) { await user.clear(screen.getByLabelText("Email")); await user.type(screen.getByLabelText("Email"), email); }
  await user.type(screen.getByLabelText("Password"), password);
  await user.click(screen.getByRole("button", { name: "Sign in" }));
}
test("signs in, with a busy button meanwhile", async () => {
  render(<App />);
  api.setDelay(150);
  await signIn("emma@example.com", "secret");
  expect(await screen.findByRole("button", { name: "Signing in…" })).toBeDisabled();
  expect(await screen.findByText("Hello, Emma Johansson!")).toBeInTheDocument();
  expect(api.calls("login")).toHaveLength(1);
});
test("a refused login shows the reason, empties the password and keeps the email", async () => {
  render(<App />);
  await signIn("emma@example.com", "wrong");
  expect(await screen.findByRole("alert")).toHaveTextContent("Wrong email or password");
  expect(screen.getByLabelText("Email")).toHaveValue("emma@example.com");
  expect(screen.getByLabelText("Password")).toHaveValue("");
  expect(screen.getByRole("button", { name: "Sign in" })).toBeEnabled();
});
test("the next attempt starts without the old message", async () => {
  render(<App />);
  await signIn("emma@example.com", "wrong");
  await screen.findByRole("alert");
  api.setDelay(150);
  await signIn("", "secret");
  await screen.findByRole("button", { name: "Signing in…" });
  expect(screen.queryByRole("alert")).toBeNull();
  expect(await screen.findByText("Hello, Emma Johansson!")).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "setError on root.server",
      files: { "Login.jsx": form(goodSubmit, "register, handleSubmit, setError, resetField, formState: { errors, isSubmitting }", alert, goodButton) },
      note: "Do not say <i>which</i> of the two was wrong: \"no such email\" would tell an attacker who has an account. That is why this message belongs to the form and not to a field.",
    },
  ],
  traps: [
    {
      label: "not returning the promise: never busy",
      files: {
        "Login.jsx": form(
          `  function onSubmit({ email, password }) {
    login(email, password).then(onLogin, (error) => {
      setError("root.server", { message: error.message });
      resetField("password");
    });
  }`,
          "register, handleSubmit, setError, resetField, formState: { errors, isSubmitting }",
          alert,
          goodButton,
        ),
      },
    },
  ],
};
