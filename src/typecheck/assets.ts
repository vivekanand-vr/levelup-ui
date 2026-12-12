import type { TypeAssets } from "./checker";

// The files TypeScript reads, as text. Loaded only by the worker (src/typecheck/worker.ts), so they are part of its
// lazy chunk, never of the app's first download.
const libs = import.meta.glob<string>(
  [
    "/node_modules/typescript5/lib/lib.es{5,2015,2016,2017,2018,2019,2020,2021,2022}*.d.ts",
    "/node_modules/typescript5/lib/lib.dom*.d.ts",
    "/node_modules/typescript5/lib/lib.decorators*.d.ts",
    "!/node_modules/typescript5/lib/lib.es*.full.d.ts",
  ],
  { query: "?raw", import: "default", eager: true },
);
const typings = import.meta.glob<string>(
  [
    "/node_modules/@types/react/{*.d.ts,package.json,ts5.0/*.d.ts}",
    "/node_modules/@types/react-dom/{*.d.ts,package.json}",
    "/node_modules/csstype/{index.d.ts,package.json}",
  ],
  { query: "?raw", import: "default", eager: true },
);

const last = (path: string) => path.slice(path.lastIndexOf("/") + 1);

export const assets: TypeAssets = {
  libs: Object.fromEntries(Object.entries(libs).map(([path, text]) => [last(path), text])),
  typings: Object.fromEntries(Object.entries(typings).map(([path, text]) => [path.replace("/node_modules/", ""), text])),
};
