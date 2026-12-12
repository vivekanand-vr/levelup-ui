import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { beforeAll, describe, expect, it } from "vitest";
import { createChecker, type Checker, type TypeAssets } from "@/typecheck/checker";

const require = createRequire(import.meta.url);
const ts = require("typescript5");
const modules = path.resolve(__dirname, "../../../node_modules");

/** The same files assets.ts globs for the worker, read from disk. */
function loadAssets(): TypeAssets {
  const libDir = path.join(modules, "typescript5/lib");
  const libs: Record<string, string> = {};
  for (const name of fs.readdirSync(libDir)) {
    if (/^lib\.(es(5|2015|2016|2017|2018|2019|2020|2021|2022).*|dom.*|decorators.*)\.d\.ts$/.test(name) && !/\.full\.d\.ts$/.test(name)) {
      libs[name] = fs.readFileSync(path.join(libDir, name), "utf8");
    }
  }
  const typings: Record<string, string> = {};
  const take = (dir: string, pattern: RegExp) => {
    const full = path.join(modules, dir);
    for (const name of fs.readdirSync(full, { withFileTypes: true })) {
      if (name.isDirectory()) {
        if (name.name === "ts5.0") take(`${dir}/ts5.0`, /\.d\.ts$/);
      } else if (pattern.test(name.name)) typings[`${dir}/${name.name}`] = fs.readFileSync(path.join(full, name.name), "utf8");
    }
  };
  take("@types/react", /(\.d\.ts|package\.json)$/);
  take("@types/react-dom", /(\.d\.ts|package\.json)$/);
  take("csstype", /(index\.d\.ts|package\.json)$/);
  return { libs, typings };
}

let checker: Checker;
beforeAll(() => {
  checker = createChecker(ts, loadAssets());
}, 60_000);

const messages = (files: Record<string, string>) => checker.check(files).map((d) => `${d.file}: ${d.message}`);

describe("type checking", () => {
  it("accepts correct code, with React, JSX and hooks", () => {
    const problems = checker.check({
      "App.tsx": `import { useState } from "react";
export default function App() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>Clicked {count}</button>;
}`,
    });
    expect(problems).toEqual([]);
  }, 60_000);

  it("reports a type error with its position and message", () => {
    const code = `const price: number = "free";\nexport default function App() { return <p>{price}</p>; }`;
    const [problem] = checker.check({ "App.tsx": code });
    expect(problem.message).toBe("Type 'string' is not assignable to type 'number'.");
    expect(problem.file).toBe("App.tsx");
    expect(code.slice(problem.from, problem.to)).toBe("price");
    expect(problem.severity).toBe("error");
    expect(problem.code).toBe(2322);
  });

  it("checks props across files", () => {
    const problems = messages({
      "Badge.tsx": `export default function Badge({ label }: { label: string }) { return <span>{label}</span>; }`,
      "App.tsx": `import Badge from "./Badge";\nexport default function App() { return <Badge label={42} />; }`,
    });
    expect(problems).toEqual(["App.tsx: Type 'number' is not assignable to type 'string'."]);
  });

  it("types useState from its initial value", () => {
    const problems = messages({
      "App.tsx": `import { useState } from "react";
export default function App() {
  const [name, setName] = useState("Mia");
  setName(5);
  return <p>{name}</p>;
}`,
    });
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain("Argument of type 'number' is not assignable");
  });

  it("knows the shopverse module", () => {
    expect(
      checker.check({
        "api.ts": `import { fetchProducts, products, formatPrice } from "shopverse";
export async function names() {
  const { items } = await fetchProducts({ category: "Audio", sort: "rating" });
  return items.map((p) => p.name + formatPrice(p.price)).concat(products.map((p) => p.brand));
}`,
      }),
    ).toEqual([]);
    const problems = messages({
      "api.ts": `import { products, fetchProducts } from "shopverse";
export const a = products[0].nme;
export const b = fetchProducts({ sort: "cheapest" });`,
    });
    expect(problems.some((p) => p.includes("Property 'nme' does not exist on type 'Product'"))).toBe(true);
    expect(problems.some((p) => p.includes('"cheapest"'))).toBe(true);
  });

  it("lets projects import the optional libraries and Next.js modules, untyped", () => {
    expect(
      checker.check({
        "app/page.tsx": `import Link from "next/link";
import { createSlice } from "@reduxjs/toolkit";
import { cn } from "@/lib/utils";
import "./globals.css";
export default function Page() { return <Link href="/" className={cn("a")}>{String(createSlice)}</Link>; }`,
        "lib/utils.ts": `export const cn = (...c: string[]) => c.join(" ");`,
      }),
    ).toEqual([]);
  });

  it("resolves the @/ alias to the project root, and reports a missing module", () => {
    const problems = messages({
      "App.tsx": `import { x } from "@/lib/nope";\nimport y from "./Missing";\nexport default () => x + y;`,
    });
    expect(problems.some((p) => p.includes("Cannot find module '@/lib/nope'"))).toBe(true);
    expect(problems.some((p) => p.includes("Cannot find module './Missing'"))).toBe(true);
  });

  it("reports syntax errors", () => {
    expect(messages({ "App.tsx": `export default function App( { return <p>; }` }).length).toBeGreaterThan(0);
  });

  it("is not strict about null and implicit any, like the exported projects", () => {
    expect(
      checker.check({
        "App.tsx": `import { useState } from "react";
function double(n) { return n * 2; }
export default function App() {
  const [user, setUser] = useState(null);
  setUser({ name: "Mia" });
  return <p>{double(2)}{user.name}</p>;
}`,
      }),
    ).toEqual([]);
  });

  it("follows edits: a fixed file stops being reported, and a deleted file is forgotten", () => {
    const bad = { "App.tsx": `export const n: number = "x";`, "Other.tsx": `export const m: string = 1;` };
    expect(checker.check(bad)).toHaveLength(2);
    expect(checker.check({ "App.tsx": `export const n: number = 1;`, "Other.tsx": bad["Other.tsx"] })).toHaveLength(1);
    expect(checker.check({ "App.tsx": `export const n: number = 1;` })).toEqual([]);
  });

  it("is fast once warm", () => {
    const files = { "App.tsx": `import { useState } from "react";\nexport default function App() { const [a] = useState(1); return <p>{a}</p>; }` };
    checker.check(files);
    const start = performance.now();
    checker.check({ "App.tsx": files["App.tsx"] + "\n// edit" });
    expect(performance.now() - start).toBeLessThan(1000);
  });
});
