import type { Challenge } from "../../types";
import { button, fieldFile } from "../shared";

const form = (hook: string, email: string, name: string, submit = "handleSubmit(onSubmit)") => `import { useForm } from "react-hook-form";
import Field from "./Field";

export default function Newsletter({ onSubmit }) {
${hook}
  return (
    <form onSubmit={${submit}} noValidate className="max-w-sm space-y-3 p-4">
      <Field label="Name" ${name} />
      <Field label="Email" ${email} />
      <button className="${button}">Subscribe</button>
    </form>
  );
}
`;
const hook = `  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues: { name: "", email: "" } });`;

export const challenge: Challenge = {
  id: "w26-01",
  title: "Register and submit",
  difficulty: 1,
  prompt: `<p>Build the newsletter form in <code>Newsletter.jsx</code> with <code>useForm</code>. <code>Field</code> is ready: it shows a label, an input and the <code>error</code> it is given, and passes all other props to the input.</p>
<ul>
<li>Register <code>name</code> and <code>email</code>, both starting empty.</li>
<li>A missing name: <b>Enter your name</b>. A missing email: <b>Enter your email</b>. An email without <code>@</code>: <b>This is not an email address</b>.</li>
<li>With valid values, call the <code>onSubmit</code> prop with <code>{ name, email }</code>. With invalid ones, do not call it.</li>
</ul>`,
  hint: [
    "<code>const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues: { name: \"\", email: \"\" } });</code>",
    "<code>&lt;Field label=\"Name\" error={errors.name} {...register(\"name\", { required: \"Enter your name\" })} /&gt;</code>",
    "For the email add <code>pattern: { value: /@/, message: \"…\" }</code>. The form gets <code>onSubmit={handleSubmit(onSubmit)}</code>.",
  ],
  files: {
    "Newsletter.jsx": form("  // TODO: useForm", "", "", "(e) => e.preventDefault()"),
    "Field.jsx": fieldFile,
    "App.jsx": `import { useState } from "react";
import Newsletter from "./Newsletter";

export default function App() {
  const [sent, setSent] = useState(null);
  return sent ? <p className="p-4">Welcome, {sent.name}!</p> : <Newsletter onSubmit={(values) => setSent(values)} />;
}
`,
  },
  entry: "App.jsx",
  tests: `
import Newsletter from "./Newsletter";
const field = (name) => screen.getByRole("textbox", { name });
const submit = () => user.click(screen.getByRole("button", { name: "Subscribe" }));
test("sends the values", async () => {
  const onSubmit = fn();
  render(<Newsletter onSubmit={onSubmit} />);
  await user.type(field("Name"), "Emma");
  await user.type(field("Email"), "emma@example.com");
  await submit();
  await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
  expect(onSubmit.mock.calls[0][0]).toEqual({ name: "Emma", email: "emma@example.com" });
});
test("shows an error for each empty field and sends nothing", async () => {
  const onSubmit = fn();
  render(<Newsletter onSubmit={onSubmit} />);
  await submit();
  expect(await screen.findByText("Enter your name")).toBeInTheDocument();
  expect(screen.getByText("Enter your email")).toBeInTheDocument();
  expect(field("Name")).toHaveFocus();
  expect(onSubmit).not.toHaveBeenCalled();
});
test("a wrong email is reported, and the message goes away when it is fixed", async () => {
  render(<Newsletter onSubmit={() => {}} />);
  await user.type(field("Name"), "Emma");
  await user.type(field("Email"), "emma");
  await submit();
  expect(await screen.findByRole("alert")).toHaveTextContent("This is not an email address");
  await user.type(field("Email"), "@example.com");
  await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
});`,
  solutions: [
    {
      label: "register with rules",
      files: {
        "Newsletter.jsx": form(
          hook,
          `error={errors.email} {...register("email", { required: "Enter your email", pattern: { value: /@/, message: "This is not an email address" } })}`,
          `error={errors.name} {...register("name", { required: "Enter your name" })}`,
        ),
      },
      note: "No state and no <code>onChange</code> of your own. On a failed submit RHF also moves the focus to the first wrong field.",
    },
  ],
  traps: [
    {
      label: "errors that are never shown",
      files: {
        "Newsletter.jsx": form(
          hook,
          `{...register("email", { required: "Enter your email", pattern: { value: /@/, message: "This is not an email address" } })}`,
          `{...register("name", { required: "Enter your name" })}`,
        ),
      },
    },
  ],
};
