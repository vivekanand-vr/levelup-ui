// Generates src/worlds/manifest.json: every world's light metadata (id, title, icon, tagline, keywords, libs, order,
// challenge ids / titles / difficulties). The app loads only this up front; a world's lesson, examples and challenges
// are fetched when it is opened (src/worlds/load.ts).
// Usage: npm run build:worlds   (also runs before `npm run build`; src/test/worlds/manifest.test.ts fails when it is stale)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadAllWorlds, summarise } from "./load-worlds.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const worlds = await loadAllWorlds(ROOT);
const out = path.join(ROOT, "src", "worlds", "manifest.json");
const text = JSON.stringify(worlds.map(summarise), null, 2) + "\n";
const before = fs.existsSync(out) ? fs.readFileSync(out, "utf8") : "";
if (before.replace(/\r\n/g, "\n") !== text) fs.writeFileSync(out, text);
console.log(`${worlds.length} worlds, ${worlds.reduce((n, w) => n + w.challenges.length, 0)} challenges -> src/worlds/manifest.json${before === text ? " (unchanged)" : ""}`);
