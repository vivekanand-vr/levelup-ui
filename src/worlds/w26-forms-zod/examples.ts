import type { Examples } from "../types";

export const examples: Examples = {
  basic: `import { useForm } from "react-hook-form";

export default function App() {
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues: { email: "" } });
  return (
    <form onSubmit={handleSubmit((values) => alert(JSON.stringify(values)))} className="space-y-2 p-4">
      <label htmlFor="email">Email</label>
      <input
        id="email"
        {...register("email", { required: "Enter your email", pattern: { value: /@/, message: "This is not an email address" } })}
        aria-invalid={errors.email ? true : undefined}
        className="block rounded border border-slate-300 px-2 py-1"
      />
      {errors.email && <p role="alert" className="text-red-600">{errors.email.message}</p>}
      <button className="rounded bg-blue-600 px-3 py-1 text-white">Subscribe</button>
    </form>
  );
}`,
  schema: {
    code: `import { z } from "zod";

const reviewSchema = z.object({
  email: z.email({ error: "Enter a valid email" }),
  rating: z.coerce.number().int().min(1).max(5),          // "4" → 4
  text: z.string().trim().min(10, { error: "Write at least 10 characters" }),
  color: z.enum(["black", "blue"]).optional(),
});

const result = reviewSchema.safeParse({ email: "x", rating: "4", text: "  Good  " });
result.success;                                  // false
z.flattenError(result.error).fieldErrors;        // { email: ["Enter a valid email"], text: ["Write at least 10 characters"] }`,
    file: "schema.js",
    norun: true,
  },
  resolver: `import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const schema = z.object({
  name: z.string().trim().min(1, { error: "What is your name?" }),
  age: z.coerce.number({ error: "Enter a number" }).min(18, { error: "You must be 18 or older" }),
});

export default function App() {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: "", age: "" },
  });
  return (
    <form onSubmit={handleSubmit((data) => alert(data.name + ", " + typeof data.age))} className="space-y-2 p-4">
      <label className="block">Name <input {...register("name")} className="rounded border border-slate-300 px-2" /></label>
      {errors.name && <p role="alert" className="text-red-600">{errors.name.message}</p>}
      <label className="block">Age <input {...register("age")} className="rounded border border-slate-300 px-2" /></label>
      {errors.age && <p role="alert" className="text-red-600">{errors.age.message}</p>}
      <button className="rounded bg-blue-600 px-3 py-1 text-white">Send</button>
    </form>
  );
}`,
  fieldArray: `import { useFieldArray, useForm } from "react-hook-form";

export default function App() {
  const { control, register, handleSubmit } = useForm({ defaultValues: { friends: [{ email: "" }] } });
  const { fields, append, remove } = useFieldArray({ control, name: "friends" });
  return (
    <form onSubmit={handleSubmit((v) => alert(JSON.stringify(v)))} className="space-y-2 p-4">
      {fields.map((field, i) => (
        <div key={field.id}>
          <input aria-label={"Friend " + (i + 1)} {...register("friends." + i + ".email")} className="rounded border border-slate-300 px-2 py-1" />
          <button type="button" onClick={() => remove(i)} className="ml-2">Remove</button>
        </div>
      ))}
      <button type="button" onClick={() => append({ email: "" })} className="mr-2 rounded bg-slate-200 px-3 py-1">Add</button>
      <button className="rounded bg-blue-600 px-3 py-1 text-white">Invite</button>
    </form>
  );
}`,
  serverError: {
    code: `async function onSubmit(values) {
  try {
    await signUp(values);
    reset();
  } catch (error) {
    if (error.code === "EMAIL_TAKEN") setError("email", { message: "This email already has an account" });
    else setError("root.server", { message: "Something went wrong. Try again." });
  }
}

<form onSubmit={handleSubmit(onSubmit)}>
  {/* … */}
  {errors.root?.server && <p role="alert">{errors.root.server.message}</p>}
  <button disabled={isSubmitting}>{isSubmitting ? "Creating…" : "Create account"}</button>
</form>`,
    norun: true,
  },
  watch: {
    code: `const delivery = useWatch({ control, name: "delivery" });

<select {...register("delivery")}>…</select>
{delivery === "home" && <input {...register("address")} />}

{/* A component that wants value and onChange */}
<Controller
  control={control}
  name="country"
  render={({ field }) => <CountryPicker value={field.value} onChange={field.onChange} />}
/>`,
    norun: true,
  },
};
