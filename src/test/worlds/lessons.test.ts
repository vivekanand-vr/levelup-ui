import fs from "node:fs";
import path from "node:path";
import { compile } from "@mdx-js/mdx";
import remarkGfm from "remark-gfm";
import { describe, expect, it } from "vitest";
import { ALL_WORLDS } from "@/worlds/all";

// Every lesson.mdx, as source text, by path (read from disk: importing it would give the compiled component)
const root = path.resolve(__dirname, "../../worlds");
const sources: Record<string, string> = Object.fromEntries(
  fs
    .readdirSync(root)
    .filter((d) => /^w\d+-/.test(d) && fs.existsSync(path.join(root, d, "lesson.mdx")))
    .map((d) => [`./${d}/lesson.mdx`, fs.readFileSync(path.join(root, d, "lesson.mdx"), "utf8")]),
);

describe("MDX lessons", () => {
  it("every lesson.mdx compiles", async () => {
    for (const [file, source] of Object.entries(sources)) {
      await expect(compile(source, { remarkPlugins: [remarkGfm] }), file).resolves.toBeTruthy();
    }
  });

  it("every <Example name> exists in the world's examples.ts, and every example is shown", () => {
    for (const [file, source] of Object.entries(sources)) {
      const id = Number(/\/w(\d+)-/.exec(file)?.[1]);
      const world = ALL_WORLDS.find((w) => w.id === id);
      expect(world, `no world for ${file}`).toBeDefined();
      const used = [...source.matchAll(/<Example\s+name=["']([^"']+)["']/g)].map((m) => m[1]);
      expect(used.length, `${file} shows no example`).toBeGreaterThan(0);
      for (const name of used) expect(world?.examples, `${file}: <Example name="${name}">`).toHaveProperty(name);
      for (const name of Object.keys(world?.examples ?? {})) expect(used, `${file}: example "${name}" is never shown`).toContain(name);
    }
  });

  it("a world whose lesson is MDX has no lesson.ts, and vice versa", () => {
    for (const w of ALL_WORLDS) {
      const hasMdx = Object.keys(sources).some((f) => new RegExp(`/w0*${w.id}-`).test(f));
      expect(typeof w.lesson === "string", `world ${w.id}`).toBe(!hasMdx);
    }
  });
});
