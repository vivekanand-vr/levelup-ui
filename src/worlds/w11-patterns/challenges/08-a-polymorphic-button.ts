import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w11-08",
  title: "A polymorphic Button",
  difficulty: 2,
  prompt: `<p>Finish the exported <code>Button({ as = "button", variant = "primary", className = "", ...rest })</code>:</p>
<ul>
<li>Render the element or component given by <code>as</code> (a tag name such as <code>"a"</code>, or a component).</li>
<li>Always add the classes <code>rounded-lg px-4 py-2 font-medium</code>.</li>
<li><code>variant="primary"</code> adds <code>bg-blue-600 text-white</code>; <code>variant="secondary"</code> adds <code>bg-slate-100 text-slate-900</code>.</li>
<li>Append any extra <code>className</code>, and pass all other props (<code>href</code>, <code>onClick</code>, <code>type</code>…) through.</li>
</ul>`,
  hint: [
    "JSX needs a capitalised name: <code>const Tag = as;</code> then <code>&lt;Tag … /&gt;</code>.",
    'Build the class string with an array: <code>[base, variants[variant], className].join(" ")</code>.',
  ],
  files: {
    "App.jsx": `export function Button({ children, ...rest }) {
  return <button className="rounded-lg px-4 py-2 font-medium bg-blue-600 text-white">{children}</button>;
}

export default function App() {
  return (
    <div className="flex gap-3 p-6">
      <Button onClick={() => console.log("added")}>Add to cart</Button>
      <Button as="a" href="#deals" variant="secondary">See deals</Button>
    </div>
  );
}
`,
  },
  tests: `
test("renders a primary button by default", () => {
  render(<mod.Button>Buy</mod.Button>);
  const b = screen.getByRole("button", { name: "Buy" });
  expect(b).toHaveClass("rounded-lg", "px-4", "py-2", "font-medium", "bg-blue-600", "text-white");
});
test("as=\\"a\\" renders a link with its href", () => {
  render(<mod.Button as="a" href="/deals">Deals</mod.Button>);
  const link = screen.getByRole("link", { name: "Deals" });
  expect(link).toHaveAttribute("href", "/deals");
  expect(link).toHaveClass("rounded-lg", "bg-blue-600");
});
test("variant secondary uses the secondary colours", () => {
  render(<mod.Button variant="secondary">Later</mod.Button>);
  const b = screen.getByRole("button");
  expect(b).toHaveClass("bg-slate-100", "text-slate-900");
  expect(b).not.toHaveClass("bg-blue-600");
});
test("appends an extra className", () => {
  render(<mod.Button className="w-full">Wide</mod.Button>);
  expect(screen.getByRole("button")).toHaveClass("w-full", "rounded-lg");
});
test("passes other props through", async () => {
  const onClick = fn();
  render(<mod.Button type="submit" onClick={onClick}>Go</mod.Button>);
  await user.click(screen.getByRole("button"));
  expect(onClick).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("button")).toHaveAttribute("type", "submit");
});
test("accepts a component in as", () => {
  function Fancy(props) { return <span data-testid="fancy" {...props} />; }
  render(<mod.Button as={Fancy}>Hi</mod.Button>);
  expect(screen.getByTestId("fancy")).toHaveClass("rounded-lg");
  expect(screen.getByTestId("fancy")).toHaveTextContent("Hi");
});`,
  solutions: [
    {
      files: {
        "App.jsx": `const VARIANTS = {
  primary: "bg-blue-600 text-white hover:bg-blue-700",
  secondary: "bg-slate-100 text-slate-900 hover:bg-slate-200",
};

export function Button({ as = "button", variant = "primary", className = "", ...rest }) {
  const Tag = as;
  const classes = ["rounded-lg px-4 py-2 font-medium", VARIANTS[variant], className].filter(Boolean).join(" ");
  return <Tag className={classes} {...rest} />;
}

export default function App() {
  return (
    <div className="flex gap-3 p-6">
      <Button onClick={() => console.log("added")}>Add to cart</Button>
      <Button as="a" href="#deals" variant="secondary">See deals</Button>
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import type { ComponentPropsWithoutRef, ElementType } from "react";

const VARIANTS = {
  primary: "bg-blue-600 text-white hover:bg-blue-700",
  secondary: "bg-slate-100 text-slate-900 hover:bg-slate-200",
};

type ButtonProps<T extends ElementType> = {
  as?: T;
  variant?: keyof typeof VARIANTS;
  className?: string;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "className">;

export function Button<T extends ElementType = "button">({ as, variant = "primary", className = "", ...rest }: ButtonProps<T>) {
  const Tag: ElementType = as || "button";
  const classes = ["rounded-lg px-4 py-2 font-medium", VARIANTS[variant], className].filter(Boolean).join(" ");
  return <Tag className={classes} {...rest} />;
}

export default function App() {
  return (
    <div className="flex gap-3 p-6">
      <Button onClick={() => console.log("added")}>Add to cart</Button>
      <Button as="a" href="#deals" variant="secondary">See deals</Button>
    </div>
  );
}
`,
      },
      note: '<code>children</code> travels inside <code>rest</code>, so it doesn\'t need special handling. The TypeScript version is generic: with <code>as="a"</code> it accepts <code>href</code>, with the default it accepts button props.',
    },
    {
      label: "createElement",
      files: {
        "App.jsx": `import { createElement } from "react";

const VARIANTS = { primary: "bg-blue-600 text-white", secondary: "bg-slate-100 text-slate-900" };

export function Button({ as = "button", variant = "primary", className = "", ...rest }) {
  return createElement(as, {
    ...rest,
    className: "rounded-lg px-4 py-2 font-medium " + VARIANTS[variant] + (className ? " " + className : ""),
  });
}

export default function App() {
  return (
    <div className="flex gap-3 p-6">
      <Button>Add to cart</Button>
      <Button as="a" href="#deals" variant="secondary">See deals</Button>
    </div>
  );
}
`,
      },
      note: "JSX compiles to <code>createElement(type, props)</code>, so calling it directly avoids the capital-letter rule. Most people find the JSX version easier to read.",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `const VARIANTS = { primary: "bg-blue-600 text-white", secondary: "bg-slate-100 text-slate-900" };
export function Button({ as = "button", variant = "primary", className = "", ...rest }) {
  return <as className={"rounded-lg px-4 py-2 font-medium " + VARIANTS[variant] + " " + className} {...rest} />;
}
export default function App() {
  return <Button>Add to cart</Button>;
}
`,
      },
    },
  ],
};
