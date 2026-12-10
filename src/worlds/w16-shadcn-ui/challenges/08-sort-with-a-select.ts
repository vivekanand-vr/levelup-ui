import type { Challenge } from "../../types";
import { globalsCss, label, select, utils } from "../ui";

const sortSelect = (body: string) => `import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const SORTS = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
];

export default function SortSelect({ value, onChange }) {
${body}
}
`;

const good = sortSelect(`  return (
    <div className="flex items-center gap-3">
      {/* htmlFor + id connect the label to the trigger, which gives the combobox its name */}
      <Label htmlFor="sort">Sort by</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id="sort" className="w-48">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {SORTS.map((s) => (
            <SelectItem key={s.value} value={s.value}>
              {s.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );`);

export const challenge: Challenge = {
  id: "w16-08",
  title: "Sort with a Select",
  difficulty: 3,
  prompt: `<p>Finish <code>SortSelect({ value, onChange })</code> in <code>SortSelect.jsx</code> with the shadcn <code>Select</code> (Radix underneath) and <code>Label</code>:</p>
<ul>
<li>The trigger is labelled <b>Sort by</b>: give the <code>SelectTrigger</code> an <code>id</code> and the <code>Label</code> a matching <code>htmlFor</code>.</li>
<li>It shows the four options in <code>SORTS</code> (<b>Featured</b>, <b>Price: low to high</b>, …) and the label of the current <code>value</code>.</li>
<li>It is <b>controlled</b>: <code>value</code> comes from the parent, and choosing an option calls <code>onChange(newValue)</code>.</li>
</ul>
<p><code>App.jsx</code> already sorts the products by the chosen value.</p>`,
  hint: [
    "<code>&lt;Select value={value} onValueChange={onChange}&gt;</code>: Radix calls <code>onValueChange</code> with the chosen item's <code>value</code>.",
    "<code>&lt;SelectValue /&gt;</code> inside the trigger shows the selected item's text.",
    "Each option: <code>&lt;SelectItem key={s.value} value={s.value}&gt;{s.label}&lt;/SelectItem&gt;</code> inside <code>&lt;SelectContent&gt;</code>.",
  ],
  files: {
    "SortSelect.jsx": sortSelect(`  // TODO: label the trigger "Sort by", list SORTS, and make it controlled (value / onChange)
  return (
    <div className="flex items-center gap-3">
      <span className="text-sm font-medium">Sort by</span>
      <Select defaultValue="featured">
        <SelectTrigger className="w-48">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="featured">Featured</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );`),
    "App.jsx": `import "./globals.css";
import { useState } from "react";
import { formatPrice, products } from "shopverse";
import SortSelect from "./SortSelect";

const ORDER = {
  featured: () => 0,
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
  rating: (a, b) => b.rating - a.rating,
};

export default function App() {
  const [sort, setSort] = useState("featured");
  const list = [...products.slice(0, 8)].sort(ORDER[sort]);
  return (
    <main className="space-y-4 p-6">
      <SortSelect value={sort} onChange={setSort} />
      <ol aria-label="Products" className="divide-y rounded-lg border">
        {list.map((p) => (
          <li key={p.id} className="flex justify-between px-3 py-2 text-sm">
            <span>{p.name}</span>
            <span className="text-muted-foreground">{formatPrice(p.price)} · {p.rating}★</span>
          </li>
        ))}
      </ol>
    </main>
  );
}
`,
    "components/ui/select.jsx": select,
    "components/ui/label.jsx": label,
    "lib/utils.js": utils,
    "globals.css": globalsCss,
  },
  entry: "App.jsx",
  tests: `
import SortSelect from "./SortSelect";
const first = () => within(screen.getByRole("list", { name: "Products" })).getAllByRole("listitem")[0];
async function choose(name) {
  await user.click(screen.getByRole("combobox", { name: "Sort by" }));
  await user.click(await screen.findByRole("option", { name }));
}
test("the trigger is labelled and shows the current choice", () => {
  render(<SortSelect value="rating" onChange={fn()} />);
  expect(screen.getByRole("combobox", { name: "Sort by" })).toHaveTextContent("Top rated");
});
test("it lists the four sort orders", async () => {
  render(<SortSelect value="featured" onChange={fn()} />);
  await user.click(screen.getByRole("combobox", { name: "Sort by" }));
  const names = (await screen.findAllByRole("option")).map((o) => o.textContent);
  expect(names).toEqual(["Featured", "Price: low to high", "Price: high to low", "Top rated"]);
});
test("choosing an option calls onChange with its value", async () => {
  const onChange = fn();
  render(<SortSelect value="featured" onChange={onChange} />);
  await choose("Price: high to low");
  expect(onChange).toHaveBeenCalledWith("price-desc");
});
test("the catalogue re-sorts", async () => {
  render(<App />);
  expect(first()).toHaveTextContent("Nova X1 Smartphone");
  await choose("Price: low to high");
  expect(first()).toHaveTextContent("AirBuds Wireless");
  expect(screen.getByRole("combobox", { name: "Sort by" })).toHaveTextContent("Price: low to high");
  await choose("Top rated");
  expect(first()).toHaveTextContent("AeroBook 16 Pro");
});`,
  solutions: [
    {
      label: "controlled Select",
      files: { "SortSelect.jsx": good },
      note: "The options come from data, so adding a sort order is one line in <code>SORTS</code>. Radix gives the trigger <code>role=\"combobox\"</code> and handles the keyboard: arrows, Home / End, type-ahead, Enter and Escape.",
    },
  ],
  traps: [
    {
      label: "a label that is not connected",
      files: { "SortSelect.jsx": good.replace('<Label htmlFor="sort">Sort by</Label>', "<Label>Sort by</Label>") },
    },
    {
      label: "uncontrolled: the parent never hears about it",
      files: { "SortSelect.jsx": good.replace("<Select value={value} onValueChange={onChange}>", '<Select defaultValue="featured">') },
    },
  ],
  explain:
    "A native <code>&lt;select&gt;</code> is accessible for free but cannot be styled much. Radix's Select rebuilds it with the same accessibility (roles, keyboard, focus) and full control over the look, which is why design systems use it.",
};
