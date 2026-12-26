import type { Challenge } from "../../types";
import { button } from "../shared";

const form = (hook: string, rows: string, add: string) => `import { useFieldArray, useForm } from "react-hook-form";

export default function GiftList({ onSave }) {
  const { control, register, handleSubmit } = useForm({
    defaultValues: { gifts: [{ name: "", qty: 1 }] },
  });
${hook}
  return (
    <form onSubmit={handleSubmit((values) => onSave(values.gifts))} className="max-w-md space-y-3 p-4">
      <ul className="space-y-2">
${rows}
      </ul>
      <button type="button" ${add} className="mr-2 rounded bg-slate-200 px-3 py-1.5">Add a gift</button>
      <button className="${button}">Save list</button>
    </form>
  );
}
`;
const row = (key: string, qty = ", { valueAsNumber: true }") => `        {fields.map((field, i) => (
          <li key={${key}} className="flex gap-2">
            <input aria-label={"Gift " + (i + 1)} {...register("gifts." + i + ".name")} className="flex-1 rounded border border-slate-300 px-2 py-1" />
            <input aria-label={"Quantity " + (i + 1)} type="number" {...register("gifts." + i + ".qty"${qty})} className="w-20 rounded border border-slate-300 px-2 py-1" />
            <button type="button" onClick={() => remove(i)}>Remove gift {i + 1}</button>
          </li>
        ))}`;
const hook = `  const { fields, append, remove } = useFieldArray({ control, name: "gifts" });
`;

export const challenge: Challenge = {
  id: "w26-04",
  title: "Gift list",
  difficulty: 3,
  prompt: `<p>A wish list has as many rows as the shopper wants. Build it in <code>GiftList.jsx</code> with <code>useFieldArray</code>:</p>
<ul>
<li>It starts with one empty row. <b>Add a gift</b> adds <code>{ name: "", qty: 1 }</code>.</li>
<li>Row <i>n</i> has the inputs <b>Gift <i>n</i></b> and <b>Quantity <i>n</i></b> (<code>aria-label</code>) and a button <b>Remove gift <i>n</i></b>.</li>
<li>Removing a row in the middle leaves the text of the other rows alone.</li>
<li><b>Save list</b> calls <code>onSave</code> with the array of <code>{ name, qty }</code>, where <code>qty</code> is a <b>number</b>.</li>
</ul>`,
  hint: [
    "<code>const { fields, append, remove } = useFieldArray({ control, name: \"gifts\" });</code>, then map over <code>fields</code> with <code>key={field.id}</code>.",
    "Register each input by its path: <code>register(\"gifts.\" + i + \".name\")</code>.",
    "Inputs give strings. The <code>register</code> option <code>{ valueAsNumber: true }</code> converts.",
  ],
  files: {
    "GiftList.jsx": form("  // TODO: useFieldArray\n", "        {/* TODO: one row per gift */}", ""),
    "App.jsx": `import { useState } from "react";
import GiftList from "./GiftList";

export default function App() {
  const [saved, setSaved] = useState(null);
  return (
    <>
      <GiftList onSave={(gifts) => setSaved(gifts)} />
      {saved && <pre className="m-4 rounded bg-slate-100 p-2 text-sm">{JSON.stringify(saved, null, 2)}</pre>}
    </>
  );
}
`,
  },
  entry: "App.jsx",
  tests: `
import GiftList from "./GiftList";
const press = (name) => user.click(screen.getByRole("button", { name }));
const gift = (n) => screen.getByRole("textbox", { name: "Gift " + n });
test("starts with one row and saves numbers", async () => {
  const onSave = fn();
  render(<GiftList onSave={onSave} />);
  expect(screen.getAllByRole("listitem")).toHaveLength(1);
  await user.type(gift(1), "Yoga Mat");
  await user.clear(screen.getByRole("spinbutton", { name: "Quantity 1" }));
  await user.type(screen.getByRole("spinbutton", { name: "Quantity 1" }), "3");
  await press("Save list");
  await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
  expect(onSave.mock.calls[0][0]).toEqual([{ name: "Yoga Mat", qty: 3 }]);
});
test("adds rows and removes one from the middle", async () => {
  const onSave = fn();
  render(<GiftList onSave={onSave} />);
  await user.type(gift(1), "Mouse");
  await press("Add a gift");
  await user.type(gift(2), "Keyboard");
  await press("Add a gift");
  await user.type(gift(3), "Desk");
  await press("Remove gift 2");
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
  expect(gift(1)).toHaveValue("Mouse");
  expect(gift(2)).toHaveValue("Desk");
  await press("Save list");
  await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
  expect(onSave.mock.calls[0][0]).toEqual([{ name: "Mouse", qty: 1 }, { name: "Desk", qty: 1 }]);
});`,
  solutions: [
    {
      label: "useFieldArray",
      files: { "GiftList.jsx": form(hook, row("field.id"), `onClick={() => append({ name: "", qty: 1 })}`) },
      note: "<code>field.id</code> is made by RHF for each row and stays with it. With the index as the key, removing row 2 would reuse its inputs for row 3 and mix up the text.",
    },
  ],
  traps: [
    {
      label: "quantities as strings",
      files: { "GiftList.jsx": form(hook, row("field.id", ""), `onClick={() => append({ name: "", qty: 1 })}`) },
    },
  ],
};
