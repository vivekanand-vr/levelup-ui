// One-off helper: converts a world's HTML lesson (lesson.ts) to a first draft of lesson.mdx.
// Usage: node tools/lesson-to-mdx.mjs 0        (reads src/worlds/w00-*/lesson.ts, writes lesson.mdx next to it)
// The output is a DRAFT to review by hand: prose is converted, markup this script does not know is kept as an
// {/* TODO */} comment with the original HTML. Then delete lesson.ts and import "./lesson.mdx" in the world's index.ts.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { JSDOM } from "jsdom";
import { build } from "esbuild";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const id = process.argv[2];
if (id === undefined) throw new Error("Usage: node tools/lesson-to-mdx.mjs <world id>");
const dir = fs.readdirSync(path.join(ROOT, "src/worlds")).find((d) => new RegExp(`^w0*${id}-`).test(d));
if (!dir) throw new Error(`No folder for world ${id}`);
const lessonFile = path.join(ROOT, "src/worlds", dir, "lesson.ts");

const built = await build({ entryPoints: [lessonFile], bundle: true, format: "cjs", platform: "node", write: false, logLevel: "error" });
const mod = { exports: {} };
// eslint-disable-next-line no-new-func
new Function("module", "exports", built.outputFiles[0].text)(mod, mod.exports);
const html = mod.exports.lesson;

const doc = new JSDOM(`<body>${html}</body>`).window.document;
const todo = [];

const escapeText = (t) =>
  t
    .replace(/\\/g, "\\\\")
    .replace(/([*_`{}<>[\]])/g, "\\$1")
    .replace(/\|/g, "\\|")
    .replace(/\s+/g, " ");

function inline(node) {
  let out = "";
  for (const n of node.childNodes) {
    if (n.nodeType === 3) out += escapeText(n.textContent);
    else if (n.nodeType === 1) {
      const tag = n.tagName.toLowerCase();
      const inner = inline(n);
      if (tag === "code") {
        const code = n.textContent.replace(/\s+/g, " ");
        const fence = code.includes("`") ? "``" : "`";
        out += `${fence}${code.startsWith("`") || code.endsWith("`") ? ` ${code} ` : code}${fence}`;
      } else if (tag === "b" || tag === "strong") out += `**${inner.trim()}**`;
      else if (tag === "i" || tag === "em") out += `*${inner.trim()}*`;
      else if (tag === "kbd") out += `<kbd>${inner}</kbd>`;
      else if (tag === "a") out += `[${inner}](${n.getAttribute("href")})`;
      else if (tag === "br") out += "  \n";
      else if (tag === "span") out += inner;
      else {
        todo.push(n.outerHTML);
        out += `{/* TODO: <${tag}> */}${inner}`;
      }
    }
  }
  return out;
}

const hasBlocks = (n) => [...n.children].some((c) => /^(p|ul|ol|table|div|h[1-6]|pre)$/i.test(c.tagName));

function list(n, ordered) {
  return [...n.children]
    .map((li, i) => `${ordered ? i + 1 + "." : "-"} ${inline(li).trim()}`)
    .join("\n");
}

function table(n) {
  const rows = [...n.querySelectorAll("tr")].map((tr) => [...tr.children].map((c) => inline(c).trim()));
  const [head, ...body] = rows;
  const line = (cells) => `| ${cells.join(" | ")} |`;
  return [line(head), line(head.map(() => "---")), ...body.map(line)].join("\n");
}

function blocks(parent) {
  const out = [];
  for (const n of parent.childNodes) {
    if (n.nodeType === 3) {
      if (n.textContent.trim()) out.push(inline({ childNodes: [n] }).trim());
      continue;
    }
    if (n.nodeType !== 1) continue;
    const tag = n.tagName.toLowerCase();
    if (tag === "p") out.push(inline(n).trim());
    else if (/^h[1-6]$/.test(tag)) out.push(`${"#".repeat(Number(tag[1]))} ${inline(n).trim()}`);
    else if (tag === "ul") out.push(list(n, false));
    else if (tag === "ol") out.push(list(n, true));
    else if (tag === "table") out.push(table(n));
    else if (tag === "pre") out.push("```\n" + n.textContent.replace(/\n$/, "") + "\n```");
    else if (tag === "div" && n.hasAttribute("data-example")) out.push(`<Example name="${n.getAttribute("data-example")}" />`);
    else if (tag === "div" && /\b(tip|warn|info|ts-note)\b/.test(n.className)) {
      const name = n.classList.contains("ts-note") ? "TsNote" : n.classList.contains("warn") ? "Warn" : n.classList.contains("info") ? "Info" : "Tip";
      const body = hasBlocks(n) ? blocks(n).join("\n\n") : inline(n).trim();
      out.push(`<${name}>\n\n${body}\n\n</${name}>`);
    } else {
      todo.push(n.outerHTML);
      out.push(`{/* TODO: ${tag} */}`);
    }
  }
  return out;
}

const mdx = blocks(doc.body).join("\n\n") + "\n";
const target = path.join(ROOT, "src/worlds", dir, "lesson.mdx");
fs.writeFileSync(target, mdx);
console.log(`wrote ${path.relative(ROOT, target)} (${mdx.split("\n").length} lines, ${todo.length} TODO)`);
for (const t of todo) console.log("  TODO:", t.slice(0, 100));
