import type { Challenge } from "../../types";
import { button, fieldFile } from "../shared";

const schemaFile = (refine: string) => `import { z } from "zod";

export const signUpSchema = z
  .object({
    email: z.email({ error: "Enter a valid email" }),
    password: z.string().min(8, { error: "Use at least 8 characters" }),
    confirm: z.string(),
  })${refine};
`;
const refine = `
  .refine((data) => data.password === data.confirm, { error: "The passwords are different", path: ["confirm"] })`;
const formFile = (options: string, reg = true) => `import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Field from "./Field";
import { signUpSchema } from "./schema";

export default function SignUp({ onSignUp }) {
  const { register, handleSubmit, formState: { errors } } = useForm({
${options}
    defaultValues: { email: "", password: "", confirm: "" },
  });
  return (
    <form onSubmit={handleSubmit(({ email, password }) => onSignUp({ email, password }))} noValidate className="max-w-sm space-y-3 p-4">
      <Field label="Email" type="email"${reg ? ` error={errors.email} {...register("email")}` : ""} />
      <Field label="Password" type="password"${reg ? ` error={errors.password} {...register("password")}` : ""} />
      <Field label="Repeat password" type="password"${reg ? ` error={errors.confirm} {...register("confirm")}` : ""} />
      <button className="${button}">Create account</button>
    </form>
  );
}
`;

export const challenge: Challenge = {
  id: "w26-03",
  title: "Sign up with a schema",
  difficulty: 2,
  prompt: `<p>Move the rules out of the form. In <code>schema.js</code>, finish <code>signUpSchema</code>: the email and password rules are there, but the two passwords must also be equal, otherwise <b>The passwords are different</b> shows at <b>Repeat password</b>.</p>
<p>In <code>SignUp.jsx</code>, connect the form to the schema with <code>zodResolver</code>, register the three fields and show their errors. A valid form calls <code>onSignUp</code> with <code>{ email, password }</code>.</p>`,
  hint: [
    "A rule about two fields goes on the object: <code>z.object({ … }).refine((data) =&gt; data.password === data.confirm, { error: \"…\", path: [\"confirm\"] })</code>.",
    "<code>useForm({ resolver: zodResolver(signUpSchema), defaultValues: … })</code>. Then <code>register(\"email\")</code> needs no rules.",
  ],
  files: {
    "SignUp.jsx": formFile("    // TODO: the resolver, and register the fields below", false),
    "schema.js": schemaFile("\n  // TODO: the passwords must be equal"),
    "Field.jsx": fieldFile,
    "App.jsx": `import { useState } from "react";
import SignUp from "./SignUp";

export default function App() {
  const [email, setEmail] = useState("");
  return email ? <p className="p-4">Account created for {email}</p> : <SignUp onSignUp={(user) => setEmail(user.email)} />;
}
`,
  },
  entry: "App.jsx",
  tests: `
import SignUp from "./SignUp";
import { signUpSchema } from "./schema";
async function fill(email, password, confirm) {
  const onSignUp = fn();
  render(<SignUp onSignUp={onSignUp} />);
  await user.type(screen.getByLabelText("Email"), email);
  await user.type(screen.getByLabelText("Password"), password);
  await user.type(screen.getByLabelText("Repeat password"), confirm);
  await user.click(screen.getByRole("button", { name: "Create account" }));
  return onSignUp;
}
test("the schema compares the passwords and blames the second field", () => {
  const result = signUpSchema.safeParse({ email: "a@b.co", password: "correct-horse", confirm: "wrong-horse" });
  expect(result.success).toBe(false);
  expect(result.error.issues.map((i) => [i.path.join("."), i.message])).toEqual([["confirm", "The passwords are different"]]);
  expect(signUpSchema.safeParse({ email: "a@b.co", password: "correct-horse", confirm: "correct-horse" }).success).toBe(true);
});
test("a valid form signs up", async () => {
  const onSignUp = await fill("emma@example.com", "correct-horse", "correct-horse");
  await waitFor(() => expect(onSignUp).toHaveBeenCalledWith({ email: "emma@example.com", password: "correct-horse" }));
});
test("wrong values show the schema's messages", async () => {
  const onSignUp = await fill("emma", "short", "short");
  expect(await screen.findByText("Enter a valid email")).toBeInTheDocument();
  expect(screen.getByText("Use at least 8 characters")).toBeInTheDocument();
  expect(onSignUp).not.toHaveBeenCalled();
});
test("different passwords are reported at the second field", async () => {
  await fill("emma@example.com", "correct-horse", "wrong-horse");
  const message = await screen.findByText("The passwords are different");
  expect(screen.getByLabelText("Repeat password").getAttribute("aria-describedby")).toBe(message.id);
});`,
  solutions: [
    {
      label: "refine + zodResolver",
      files: { "SignUp.jsx": formFile("    resolver: zodResolver(signUpSchema),"), "schema.js": schemaFile(refine) },
      note: "The form only knows the names of its fields. The server action or API route can import the same <code>signUpSchema</code>.",
    },
  ],
  traps: [
    {
      label: "a refine without a path: the error has no field",
      files: {
        "SignUp.jsx": formFile("    resolver: zodResolver(signUpSchema),"),
        "schema.js": schemaFile(refine.replace(`, path: ["confirm"]`, "")),
      },
    },
  ],
};
