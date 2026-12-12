import type { Challenge } from "../../types";
import { button, globalsCss, input, label, utils } from "../ui";

const form = (body: string) => `import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const EMAIL = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;

export default function NewsletterForm() {
${body}
}
`;

const good = form(`  const [email, setEmail] = useState("");
  const [error, setError] = useState(null);
  const [done, setDone] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    const value = email.trim();
    if (!value) return setError("Enter your email");
    if (!EMAIL.test(value)) return setError("That doesn't look like an email address");
    setError(null);
    setDone(true);
    setEmail("");
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid w-80 gap-2">
      <Label htmlFor="email">Email</Label>
      <Input
        id="email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? "email-description email-error" : "email-description"}
      />
      <p id="email-description" className="text-sm text-muted-foreground">We send one email a month.</p>
      {error && (
        <p id="email-error" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit">Subscribe</Button>
      {done && <p role="status" className="text-sm">Thanks! Check your inbox.</p>}
    </form>
  );`);

export const challenge: Challenge = {
  id: "w16-06",
  title: "An accessible, validated form",
  difficulty: 3,
  prompt: `<p>Build <code>NewsletterForm</code> in <code>NewsletterForm.jsx</code> with <code>Label</code>, <code>Input</code> and <code>Button</code>, wired the way shadcn's <code>Form</code> component wires fields:</p>
<ul>
<li>A <code>Label</code> <b>Email</b> connected to the <code>Input</code> (<code>htmlFor</code> / <code>id="email"</code>), a description <b>We send one email a month.</b> with <code>id="email-description"</code>, and a <b>Subscribe</b> submit button.</li>
<li>On submit, validate the trimmed value: empty → <b>Enter your email</b>; not like <code>name@domain.tld</code> (use the <code>EMAIL</code> pattern) → <b>That doesn't look like an email address</b>. Show the message in an element with <code>id="email-error"</code>.</li>
<li>While there is an error, the input has <code>aria-invalid="true"</code> (shadcn's classes turn it red) and <code>aria-describedby="email-description email-error"</code>; otherwise <code>aria-describedby="email-description"</code> and no <code>aria-invalid</code>.</li>
<li>A valid address clears the field and shows <b>Thanks! Check your inbox.</b> in a <code>role="status"</code>.</li>
</ul>`,
  hint: [
    "Keep <code>email</code>, <code>error</code> and a <code>done</code> flag in state. Add <code>noValidate</code> to the form so the browser's own bubbles stay out of the way.",
    "<code>aria-invalid={error ? true : undefined}</code>: <code>undefined</code> removes the attribute.",
    "A screen reader reads the elements listed in <code>aria-describedby</code> after the label, so a learner hears the error together with the field.",
  ],
  files: {
    "NewsletterForm.jsx": form(`  // TODO: label, description, validation messages and the aria attributes
  return (
    <form className="grid w-80 gap-2">
      <span className="text-sm font-medium">Email</span>
      <Input type="email" />
      <Button type="submit">Subscribe</Button>
    </form>
  );`),
    "App.jsx": `import "./globals.css";
import NewsletterForm from "./NewsletterForm";

export default function App() {
  return (
    <main className="p-6">
      <h1 className="mb-4 text-xl font-semibold">The ShopVerse newsletter</h1>
      <NewsletterForm />
    </main>
  );
}
`,
    "components/ui/label.jsx": label,
    "components/ui/input.jsx": input,
    "components/ui/button.jsx": button,
    "lib/utils.js": utils,
    "globals.css": globalsCss,
  },
  entry: "App.jsx",
  tests: `
const field = () => screen.getByRole("textbox", { name: "Email" });
const submit = () => user.click(screen.getByRole("button", { name: "Subscribe" }));
test("the field has a label and a description", () => {
  render(<App />);
  expect(field()).toHaveAttribute("aria-describedby", "email-description");
  expect(screen.getByText("We send one email a month.")).toHaveAttribute("id", "email-description");
  expect(field()).not.toHaveAttribute("aria-invalid");
});
test("an empty submit shows an error linked to the field", async () => {
  render(<App />);
  await submit();
  expect(screen.getByText("Enter your email")).toHaveAttribute("id", "email-error");
  expect(field()).toHaveAttribute("aria-invalid", "true");
  expect(field()).toHaveAttribute("aria-describedby", "email-description email-error");
  expect(screen.queryByRole("status")).toBeNull();
});
test("a malformed address gets its own message", async () => {
  render(<App />);
  await user.type(field(), "aarav@example");
  await submit();
  expect(screen.getByText("That doesn't look like an email address")).toBeInTheDocument();
  expect(screen.queryByText("Enter your email")).toBeNull();
});
test("a valid address clears the error and the field", async () => {
  render(<App />);
  await submit();
  await user.type(field(), "  aarav@example.com ");
  await submit();
  expect(screen.getByRole("status")).toHaveTextContent("Thanks! Check your inbox.");
  expect(field()).toHaveValue("");
  expect(field()).not.toHaveAttribute("aria-invalid");
  expect(field()).toHaveAttribute("aria-describedby", "email-description");
  expect(screen.queryByText("Enter your email")).toBeNull();
});`,
  solutions: [
    {
      label: "state and aria attributes",
      files: { "NewsletterForm.jsx": good },
      note: "shadcn's <code>Form</code> (built on react-hook-form and zod) generates exactly these ids and aria attributes for each field. Knowing what it does for you makes it easy to debug, and to do by hand for a small form like this one.",
    },
  ],
  traps: [
    {
      label: "a label that is not connected",
      files: { "NewsletterForm.jsx": good.replace('<Label htmlFor="email">Email</Label>', "<Label>Email</Label>") },
    },
    {
      label: "a red message but no aria-invalid",
      files: { "NewsletterForm.jsx": good.replace("aria-invalid={error ? true : undefined}", "") },
    },
  ],
  explain:
    "Accessible error messages need three links: the label names the field, <code>aria-invalid</code> says it is wrong, and <code>aria-describedby</code> says why. Colour alone tells a screen reader nothing.",
};
