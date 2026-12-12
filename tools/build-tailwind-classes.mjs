// Generates src/editor/tailwind/classes.json from the installed Tailwind v4.
// Run: node tools/build-tailwind-classes.mjs
// Output shape: { version, classes[], variants[], colors{} }  (see src/editor/tailwind/completion.ts)
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const twDir = path.dirname(require.resolve("tailwindcss/package.json"));
const { version } = JSON.parse(await readFile(path.join(twDir, "package.json"), "utf8"));
const { __unstable__loadDesignSystem } = await import(
  "file:///" + require.resolve("tailwindcss").replace(/\\/g, "/").replace(/lib\.js$/, "lib.mjs").replace(/^\//, "")
);

const ds = await __unstable__loadDesignSystem('@import "tailwindcss";', {
  base: twDir,
  loadStylesheet: async (id, base) => {
    let file;
    if (id === "tailwindcss") file = path.join(twDir, "index.css");
    else if (id.startsWith("tailwindcss/")) file = path.join(twDir, id.slice("tailwindcss/".length) + (id.endsWith(".css") ? "" : ".css"));
    else file = path.resolve(base, id);
    return { path: file, base: path.dirname(file), content: await readFile(file, "utf8") };
  },
});

const all = [...new Set(ds.getClassList().map(([name]) => name))].sort();
// Negative utilities (-m-4, -translate-x-1/2) are not stored: only their "root" (the positive name minus the
// last dash segment, e.g. "m", "translate-x") goes into `negatives`; the reader re-derives them.
const classes = all.filter((c) => !c.startsWith("-"));
const negatives = [...new Set(all.filter((c) => c.startsWith("-")).map((c) => c.slice(1)).map((p) => (p.includes("-") ? p.slice(0, p.lastIndexOf("-")) : p)))].sort();

// Variants: static ones as "hover"; parametric ones expanded from their known values
// ("group-hover", "min-sm") plus the bare prefix with trailing "-" ("group-", "data-") for arbitrary values.
const variants = new Set();
for (const v of ds.getVariants()) {
  if (v.values.length === 0) {
    variants.add(v.name);
    continue;
  }
  for (const val of v.values) variants.add(val === "DEFAULT" ? v.name : `${v.name}-${val}`);
  if (v.isArbitrary) variants.add(`${v.name}-`);
}

const colors = {};
for (const [key, { value }] of ds.theme.entries()) {
  if (key.startsWith("--color-")) colors[key.slice(8)] = value;
}

const out = { version, classes, negatives, variants: [...variants].sort(), colors };
const file = path.join(root, "src/editor/tailwind/classes.json");
await mkdir(path.dirname(file), { recursive: true });
await writeFile(file, JSON.stringify(out));
console.log(`classes=${classes.length} variants=${out.variants.length} colors=${Object.keys(colors).length}`);
