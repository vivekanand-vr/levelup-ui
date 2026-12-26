import type { Challenge } from "../../types";
import { button, fieldFile } from "../shared";

const schema = `import { z } from "zod";

const contact = { name: z.string().trim().min(1, { error: "Enter your name" }) };

// Which fields exist depends on the value of "delivery"
export const checkoutSchema = z.discriminatedUnion("delivery", [
  z.object({
    ...contact,
    delivery: z.literal("home"),
    street: z.string().trim().min(1, { error: "Enter your street" }),
    postcode: z.string().trim().regex(/^\\d{6}$/, { error: "A postcode has 6 digits" }),
  }),
  z.object({
    ...contact,
    delivery: z.literal("pickup"),
    store: z.string().min(1, { error: "Choose a store" }),
  }),
]);
`;
const form = `import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { placeOrder } from "shopverse";
import Field from "./Field";
import { checkoutSchema } from "./schema";

const STORES = ["Mumbai", "Berlin", "Austin"];

export default function Checkout({ items, onDone }) {
  const { control, register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { name: "", delivery: "home", street: "", postcode: "", store: "" },
  });
  const delivery = useWatch({ control, name: "delivery" });

  async function onSubmit(details) {
    try {
      const { orderId } = await placeOrder(items);
      onDone({ orderId, details });
    } catch (error) {
      setError("root.server", { message: error.message });
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="max-w-sm space-y-3 p-4">
      <Field label="Name" error={errors.name} {...register("name")} />
      <fieldset className="flex gap-4">
        <legend className="text-sm font-medium">Delivery</legend>
        <label><input type="radio" value="home" {...register("delivery")} /> To my home</label>
        <label><input type="radio" value="pickup" {...register("delivery")} /> Pick up</label>
      </fieldset>
      {delivery === "home" ? (
        <>
          <Field label="Street" error={errors.street} {...register("street")} />
          <Field label="Postcode" error={errors.postcode} {...register("postcode")} />
        </>
      ) : (
        <div>
          <label htmlFor="store" className="block text-sm font-medium">Store</label>
          <select id="store" {...register("store")} aria-invalid={errors.store ? true : undefined} className="w-full rounded border border-slate-300 px-2 py-1">
            <option value="">Choose…</option>
            {STORES.map((s) => <option key={s}>{s}</option>)}
          </select>
          {errors.store && <p role="alert" className="text-sm text-red-600">{errors.store.message}</p>}
        </div>
      )}
      {errors.root?.server && <p role="alert" className="rounded bg-red-50 p-2 text-red-700">{errors.root.server.message}</p>}
      <button disabled={isSubmitting} className="${button}">{isSubmitting ? "Placing order…" : "Place order"}</button>
    </form>
  );
}
`;

export const challenge: Challenge = {
  id: "w26-06",
  title: "Boss: checkout",
  difficulty: 4,
  prompt: `<p>Build the checkout with a schema in <code>schema.js</code> and the form in <code>Checkout.jsx</code>.</p>
<ul>
<li><b>Name</b>: required, <b>Enter your name</b>.</li>
<li>Radio buttons <b>To my home</b> (value <code>home</code>, chosen at the start) and <b>Pick up</b> (value <code>pickup</code>), field <code>delivery</code>.</li>
<li>Home shows <b>Street</b> (<b>Enter your street</b>) and <b>Postcode</b> (<b>A postcode has 6 digits</b>). Pick up shows a select <b>Store</b> with <code>Mumbai</code>, <code>Berlin</code>, <code>Austin</code> (<b>Choose a store</b>). Only the fields of the chosen delivery are shown <b>and checked</b>.</li>
<li><b>Place order</b> calls <code>placeOrder(items)</code> from <code>"shopverse"</code>. While it runs, the button is disabled and says <b>Placing order…</b>.</li>
<li>Success calls <code>onDone({ orderId, details })</code>, where <code>details</code> holds only the fields that belong to the chosen delivery. A failure shows its message in an alert.</li>
</ul>`,
  hint: [
    "<code>z.discriminatedUnion(\"delivery\", [z.object({ delivery: z.literal(\"home\"), … }), z.object({ delivery: z.literal(\"pickup\"), … })])</code> checks different fields for each choice.",
    "<code>useWatch({ control, name: \"delivery\" })</code> gives the current choice, so you can show the right fields.",
    "The values passed to your submit function come from the schema, so fields of the other choice are already gone.",
  ],
  files: {
    "Checkout.jsx": `import { useForm } from "react-hook-form";
import Field from "./Field";
import { checkoutSchema } from "./schema";

export default function Checkout({ items, onDone }) {
  // TODO: useForm with the schema, the fields for each kind of delivery, placeOrder
  return (
    <form className="max-w-sm space-y-3 p-4">
      <Field label="Name" />
      <button className="${button}">Place order</button>
    </form>
  );
}
`,
    "schema.js": `import { z } from "zod";

// TODO: the rules depend on the value of "delivery"
export const checkoutSchema = z.object({});
`,
    "Field.jsx": fieldFile,
    "App.jsx": `import { useState } from "react";
import Checkout from "./Checkout";

export default function App() {
  const [order, setOrder] = useState(null);
  if (order) return <p className="p-4">Order #{order.orderId} is on its way. Thank you, {order.details.name}!</p>;
  return <Checkout items={[{ id: 7, qty: 1 }]} onDone={setOrder} />;
}
`,
  },
  entry: "App.jsx",
  tests: `
import Checkout from "./Checkout";
const type = (label, text) => user.type(screen.getByLabelText(label), text);
const order = () => user.click(screen.getByRole("button", { name: "Place order" }));
const setup = (items = [{ id: 7, qty: 2 }]) => { const onDone = fn(); render(<Checkout items={items} onDone={onDone} />); return onDone; };
test("home delivery: checks and sends its own fields", async () => {
  const onDone = setup();
  expect(screen.getByRole("radio", { name: "To my home" })).toBeChecked();
  expect(screen.queryByLabelText("Store")).toBeNull();
  await type("Name", " Emma ");
  await type("Postcode", "4000");
  await order();
  expect(await screen.findByText("Enter your street")).toBeInTheDocument();
  expect(screen.getByText("A postcode has 6 digits")).toBeInTheDocument();
  expect(api.calls("placeOrder")).toHaveLength(0);
  await type("Street", "MG Road 1");
  await type("Postcode", "01");
  await order();
  await waitFor(() => expect(onDone).toHaveBeenCalledTimes(1));
  expect(onDone.mock.calls[0][0].details).toEqual({ name: "Emma", delivery: "home", street: "MG Road 1", postcode: "400001" });
  expect(api.calls("placeOrder")[0].args[0]).toEqual([{ id: 7, qty: 2 }]);
});
test("pick up: other fields, other rules", async () => {
  const onDone = setup();
  await type("Name", "Felix");
  await type("Street", "Not needed 5");
  await user.click(screen.getByRole("radio", { name: "Pick up" }));
  expect(screen.queryByLabelText("Street")).toBeNull();
  await order();
  expect(await screen.findByText("Choose a store")).toBeInTheDocument();
  await user.selectOptions(screen.getByLabelText("Store"), "Berlin");
  await order();
  await waitFor(() => expect(onDone).toHaveBeenCalledTimes(1));
  expect(onDone.mock.calls[0][0].details).toEqual({ name: "Felix", delivery: "pickup", store: "Berlin" });
});
test("busy while ordering, and a failure is shown", async () => {
  const onDone = setup();
  await type("Name", "Emma");
  await type("Street", "MG Road 1");
  await type("Postcode", "400001");
  api.setDelay(150);
  api.failNext("Your card was declined");
  await order();
  expect(await screen.findByRole("button", { name: "Placing order…" })).toBeDisabled();
  expect(await screen.findByRole("alert")).toHaveTextContent("Your card was declined");
  expect(onDone).not.toHaveBeenCalled();
  await order();
  await waitFor(() => expect(onDone).toHaveBeenCalledTimes(1));
});`,
  solutions: [
    {
      label: "a discriminated union",
      files: { "Checkout.jsx": form, "schema.js": schema },
      note: "The schema says exactly which shapes of data exist. With <code>z.infer</code>, TypeScript then knows that <code>store</code> only exists when <code>delivery</code> is <code>\"pickup\"</code>.",
    },
  ],
  traps: [
    {
      label: "one schema that wants every field",
      files: {
        "Checkout.jsx": form,
        "schema.js": `import { z } from "zod";
export const checkoutSchema = z.object({
  name: z.string().trim().min(1, { error: "Enter your name" }),
  delivery: z.enum(["home", "pickup"]),
  street: z.string().trim().min(1, { error: "Enter your street" }),
  postcode: z.string().regex(/^\\d{6}$/, { error: "A postcode has 6 digits" }),
  store: z.string().optional(),
});
`,
      },
    },
  ],
};
