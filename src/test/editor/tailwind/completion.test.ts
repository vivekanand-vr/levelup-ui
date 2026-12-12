import { describe, expect, it, beforeAll } from "vitest";
import { CompletionContext } from "@codemirror/autocomplete";
import type { CompletionResult } from "@codemirror/autocomplete";
import { javascript } from "@codemirror/lang-javascript";
import { EditorState } from "@codemirror/state";
import { completionSwatch, preloadTailwindData, tailwindClassCompletion, tailwindClassSource } from "@/editor/tailwind/completion";

beforeAll(() => preloadTailwindData());

/** `doc` contains a `|` marking the cursor. */
async function complete(doc: string, explicit = false): Promise<CompletionResult | null> {
  const pos = doc.indexOf("|");
  const text = doc.replace("|", "");
  const state = EditorState.create({ doc: text, extensions: [javascript({ jsx: true }), tailwindClassCompletion()] });
  // The extension must register through language data (merging with basicSetup's autocompletion).
  const sources = state.languageDataAt<unknown>("autocomplete", pos);
  expect(sources).toContain(tailwindClassSource);
  return (await tailwindClassSource(new CompletionContext(state, pos, explicit))) ?? null;
}

const labels = (r: CompletionResult | null) => (r ? r.options.map((o) => o.label) : []);

describe("tailwind class completion", () => {
  it("suggests utilities inside className", async () => {
    const doc = 'const a = <div className="p-2 bg-bl|" />;';
    const r = await complete(doc);
    expect(labels(r)).toContain("bg-blue-500");
    expect(labels(r)).toContain("bg-black");
    expect(r!.from).toBe(doc.indexOf("bg-bl"));
  });

  it("completes variants after hover: and md: and stacked", async () => {
    for (const prefix of ["hover:", "md:", "dark:hover:"]) {
      const doc = `<div className="${prefix}bg-bl|" />`;
      const r = await complete(doc);
      expect(labels(r)).toContain("bg-blue-500");
      expect(r!.from).toBe(doc.indexOf(prefix) + prefix.length);
    }
  });

  it("offers variants (with a trailing colon) while typing a bare word", async () => {
    const r = await complete('<div className="ho|" />');
    expect(labels(r)).toContain("hover:");
    const g = await complete('<div className="group-ho|" />');
    expect(labels(g)).toContain("group-hover:");
  });

  it("handles negative values, important prefix and opacity", async () => {
    expect(labels(await complete('<div className="-m-|" />'))).toContain("-m-4");
    const imp = await complete('<div className="!bg-bl|" />');
    expect(labels(imp)).toContain("bg-blue-500");
    expect(imp!.from).toBe('<div className="!'.length);
    const op = await complete('<div className="bg-red-500/5|" />');
    expect(labels(op)).toContain("50");
    expect(await complete('<div className="p-[1|" />')).toBeNull();
  });

  it("works for class=, braces, template literals, clsx and cn", async () => {
    for (const doc of [
      '<div class="bg-bl|" />',
      '<div className={"bg-bl|"} />',
      "<div className={`flex bg-bl|`} />",
      '<div className={clsx("a", "bg-bl|")} />',
      '<div className={cn("a", cond && "bg-bl|")} />',
      'const x = cva("base bg-bl|", { variants: {} });',
      'const x = twMerge("a", ok ? "bg-bl|" : "b");',
    ]) {
      expect(labels(await complete(doc)), doc).toContain("bg-blue-500");
    }
  });

  it("does not suggest outside class strings", async () => {
    for (const doc of [
      'const s = "bg-bl|";',
      "const s = `bg-bl|`;",
      "const s = foo(\"bg-bl|\");",
      "<p>bg-bl|</p>",
      '<div id="bg-bl|" />',
      '<div className="a" id="bg-bl|" />',
      "<div className={bg-bl|} />",
      'function f() { const s = "bg-bl|"; return <div className="a" /> }',
    ]) {
      expect(await complete(doc), doc).toBeNull();
    }
  });

  it("works while the string is not closed yet", async () => {
    for (const doc of [
      'const a = <div className="bg-bl|',
      'const a = <div className="flex bg-bl|\n  id="x">hi</div>;',
      "const a = <div className={`flex bg-bl|",
      'const a = <div className={clsx("a", "bg-bl|',
    ]) {
      expect(labels(await complete(doc)), doc).toContain("bg-blue-500");
    }
  });

  it("attaches a colour swatch to colour classes", async () => {
    const r = await complete('<div className="bg-red-50|" />');
    const opt = r!.options.find((o) => o.label === "bg-red-500")!;
    expect(completionSwatch(opt)).toMatch(/^oklch\(/);
    const sp = await complete('<div className="p-4|" />');
    expect(sp!.options.find((o) => o.label === "p-4")!.detail).toBe("1rem");
  });

  it("caps the number of options", async () => {
    const r = await complete('<div className="b|" />');
    expect(r!.options.length).toBeLessThanOrEqual(130);
  });
});
