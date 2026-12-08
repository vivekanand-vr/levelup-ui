import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w7-07",
  title: "A search box that accepts a ref",
  difficulty: 2,
  prompt: `<p><code>App</code> creates a ref, passes it to <code>&lt;SearchInput ref={inputRef} /&gt;</code> and focuses it from the <b>Focus search</b> button. That fails right now, because <code>SearchInput</code> ignores the ref.</p>
<p>Update <code>SearchInput.jsx</code> so the ref ends up on its <code>&lt;input&gt;</code>. Use the React 19 way: <code>ref</code> arrives as a normal prop.</p>`,
  hint: ["Destructure it: <code>function SearchInput({ label, ref })</code>.", "Pass it on: <code>&lt;input ref={ref} … /&gt;</code>."],
  files: {
    "App.jsx": `import { useRef } from "react";
import SearchInput from "./SearchInput";

export default function App() {
  const inputRef = useRef(null);

  return (
    <div className="flex items-end gap-2 p-6">
      <SearchInput label="Search products" ref={inputRef} />
      <button
        onClick={() => inputRef.current.focus()}
        className="rounded-lg bg-blue-600 px-3 py-2 font-medium text-white"
      >
        Focus search
      </button>
    </div>
  );
}
`,
    "SearchInput.jsx": `export default function SearchInput({ label }) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <input className="mt-1 block w-64 rounded-lg border border-slate-300 px-3 py-2" />
    </label>
  );
}
`,
  },
  tests: `
import SearchInput from "./SearchInput";
test("the ref points to the input element", () => {
  const ref = React.createRef();
  render(<SearchInput label="Find" ref={ref} />);
  expect(ref.current).toBe(screen.getByLabelText("Find"));
});
test("the label still works", () => {
  render(<SearchInput label="Find a product" />);
  expect(screen.getByLabelText("Find a product").tagName).toBe("INPUT");
});
test("Focus search focuses the input", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Focus search" }));
  expect(screen.getByLabelText("Search products")).toHaveFocus();
});`,
  solutions: [
    {
      label: "ref as a prop (React 19)",
      files: {
        "SearchInput.jsx": `export default function SearchInput({ label, ref }) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <input ref={ref} className="mt-1 block w-64 rounded-lg border border-slate-300 px-3 py-2" />
    </label>
  );
}
`,
      },
      ts: {
        "SearchInput.tsx": `import type { Ref } from "react";

type SearchInputProps = {
  label: string;
  ref?: Ref<HTMLInputElement>;
};

export default function SearchInput({ label, ref }: SearchInputProps) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <input ref={ref} className="mt-1 block w-64 rounded-lg border border-slate-300 px-3 py-2" />
    </label>
  );
}
`,
      },
      note: "That's all React 19 needs. <code>Ref&lt;HTMLInputElement&gt;</code> accepts both ref objects and ref callbacks.",
    },
    {
      label: "forwardRef (React 18 and older)",
      files: {
        "SearchInput.jsx": `import { forwardRef } from "react";

const SearchInput = forwardRef(function SearchInput({ label }, ref) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <input ref={ref} className="mt-1 block w-64 rounded-lg border border-slate-300 px-3 py-2" />
    </label>
  );
});

export default SearchInput;
`,
      },
      note: "In older React versions <code>ref</code> wasn't a prop, so components were wrapped in <code>forwardRef</code>, which passes the ref as a second argument. You'll meet this in existing codebases and libraries; it still works in React 19.",
    },
  ],
  traps: [
    {
      files: {
        "SearchInput.jsx": `import { useRef } from "react";

export default function SearchInput({ label }) {
  const ref = useRef(null);
  return (
    <label>
      {label}
      <input ref={ref} />
    </label>
  );
}
`,
      },
    },
  ],
};
