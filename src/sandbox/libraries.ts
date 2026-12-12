/**
 * Optional libraries the sandbox can load on top of React, declared per world with `libs` in its meta.ts.
 *
 * `libraries.json` is the single list, shared with tools/build-sandbox-vendor.mjs (which bundles each library into
 * public/sandbox/vendor/libs/) and tools/verify.mjs (which requires them from node_modules):
 * - `modules`: the import paths a world that declares the library may use
 * - `needs`: libraries that must be loaded first (not importable unless the world declares them too)
 *
 * To add one: `npm install --save-exact <name>`, add an entry, then run `npm run build:sandbox`.
 */
import LIBRARIES from "./libraries.json";

export type LibraryName = keyof typeof LIBRARIES;

/** Every bundled library (the Playground may import them all). */
export const LIBRARY_NAMES = Object.keys(LIBRARIES) as LibraryName[];

/** The import paths a list of libraries makes available. */
export const modulesOf = (names: readonly LibraryName[]): string[] => names.flatMap((n) => LIBRARIES[n].modules);
