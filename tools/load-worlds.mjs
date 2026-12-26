// Loads every world with all its content in Node: bundles src/worlds/all.ts with esbuild and evaluates it.
// Shared by tools/verify.mjs and tools/build-worlds-manifest.mjs.
//
// Lessons written as MDX (lesson.mdx) become a stub component here: Node only needs the worlds' data (challenges,
// examples), never the rendered lesson. MDX syntax is checked by src/test/worlds/lessons.test.ts and by the Vite build.
import path from "node:path";
import { build } from "esbuild";

const mdxStub = {
  name: "mdx-stub",
  setup(b) {
    b.onLoad({ filter: /\.mdx$/ }, () => ({ contents: "export default function Lesson() { return null; }", loader: "js" }));
  },
};

export async function loadAllWorlds(root) {
  const bundled = await build({
    entryPoints: [path.join(root, "src/worlds/all.ts")],
    bundle: true,
    format: "cjs",
    platform: "node",
    write: false,
    logLevel: "error",
    plugins: [mdxStub],
  });
  const loaded = { exports: {} };
  // eslint-disable-next-line no-new-func
  new Function("module", "exports", bundled.outputFiles[0].text)(loaded, loaded.exports);
  return loaded.exports.ALL_WORLDS;
}

/** The part of a world the app needs up front: its meta and its challenges' ids, titles, difficulties, companies and stages. */
export function summarise(world) {
  const { lesson, examples, challenges, ...meta } = world;
  void lesson;
  void examples;
  return { ...meta, challenges: challenges.map(({ id, title, difficulty, companies, followUps }) => ({ id, title, difficulty, companies, followUps: followUps?.length })) };
}
