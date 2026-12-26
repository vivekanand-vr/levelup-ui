/** Code reused by the World 26 challenges. */

/** Field.jsx: a label, an input and its error, wired for accessibility. Extra props (register's) go to the input. */
export const fieldFile = `import { useId } from "react";

export default function Field({ label, error, ...props }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">{label}</label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? id + "-error" : undefined}
        {...props}
        className="w-full rounded border border-slate-300 px-2 py-1 aria-invalid:border-red-500"
      />
      {error && <p id={id + "-error"} role="alert" className="text-sm text-red-600">{error.message}</p>}
    </div>
  );
}
`;
export const button = "rounded bg-blue-600 px-3 py-1.5 text-white disabled:opacity-50";
