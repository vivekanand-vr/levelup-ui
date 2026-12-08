import type { Files } from "@/worlds";

/** The Playground's starting project (two files, so imports between files are visible straight away). */
export function playgroundDefaults(ts: boolean): Files {
  const ext = ts ? "tsx" : "jsx";
  return {
    [`App.${ext}`]: `import { useState } from "react";
import Badge from "./Badge";

export default function App() {
  const [count, setCount] = useState${ts ? "<number>" : ""}(0);
  return (
    <main className="min-h-screen grid place-items-center bg-slate-50 dark:bg-slate-900">
      <div className="rounded-2xl bg-white dark:bg-slate-800 p-8 shadow-lg text-center space-y-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Hello, ReactQuest</h1>
        <Badge>{count} clicks</Badge>
        <div>
          <button
            onClick={() => setCount((c) => c + 1)}
            className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
          >
            Click me
          </button>
        </div>
      </div>
    </main>
  );
}
`,
    [`Badge.${ext}`]: `${ts ? "type BadgeProps = { children: React.ReactNode };\n\n" : ""}export default function Badge({ children }${ts ? ": BadgeProps" : ""}) {
  return (
    <span className="inline-block rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700">
      {children}
    </span>
  );
}
`,
  };
}
