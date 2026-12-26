/** Code shared by the World 28 challenges. */

/** The root layout. `links` are extra <Link>s in the header; `slots` are extra props rendered after <main>. */
export const layout = (links = "", slot = "") => `import Link from "next/link";

export const metadata = { title: { template: "%s | ShopVerse", default: "ShopVerse" } };

export default function RootLayout({ children${slot ? ", " + slot : ""} }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-slate-900">
        <header className="flex items-center gap-6 border-b border-slate-200 px-6 py-3">
          <Link href="/" className="font-bold">ShopVerse</Link>${links}
        </header>
        <main className="p-6">{children}</main>${slot ? `\n        {${slot}}` : ""}
      </body>
    </html>
  );
}
`;

/** A Client Component that sends requests to the project's own API and shows the answers, for the preview. */
export const apiTester = (requests: string) => `"use client";
import { useState } from "react";

const REQUESTS = [
${requests}
];

// Sends requests to your API and shows what comes back
export default function ApiTester() {
  const [answer, setAnswer] = useState(null);
  async function send({ url, ...init }) {
    const res = await fetch(url, init);
    setAnswer({ status: res.status, body: await res.text() });
  }
  return (
    <div className="space-y-3">
      {REQUESTS.map((r) => (
        <button key={r.label} onClick={() => send(r)} className="block rounded bg-slate-100 px-3 py-1 font-mono text-sm">{r.label}</button>
      ))}
      {answer && (
        <pre className="overflow-auto rounded bg-slate-900 p-3 text-sm text-white">{answer.status + "\\n" + answer.body}</pre>
      )}
    </div>
  );
}
`;
export const testerPage = `import ApiTester from "@/components/ApiTester";

export default function HomePage() {
  return (
    <section className="space-y-3">
      <h1 className="text-2xl font-bold">Try the API</h1>
      <ApiTester />
    </section>
  );
}
`;
