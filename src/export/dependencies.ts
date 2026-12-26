import pkg from "../../package.json";
import type { LibraryName } from "@/sandbox/libraries";

const known: Record<string, string> = { ...pkg.dependencies, ...pkg.devDependencies };

/** The exact version this app itself uses (what the lessons were checked against), without a range prefix. */
export function pinned(name: string): string {
  const range = known[name];
  if (!range) throw new Error(`${name} is not in package.json, so its version cannot be pinned for an export`);
  return range.replace(/^[\^~]/, "");
}

/** Versions that are not in this app's package.json (the framework itself) are pinned here. */
export const NEXT_VERSION = "16.5.1";
export const TYPESCRIPT_VERSION = "5.9.3";

/** The npm packages behind each sandbox library, for the exported project's package.json. */
export const LIBRARY_PACKAGES: Record<LibraryName, string[]> = {
  "react-redux": ["react-redux"],
  "@reduxjs/toolkit": ["@reduxjs/toolkit"],
  clsx: ["clsx"],
  "tailwind-merge": ["tailwind-merge"],
  "class-variance-authority": ["class-variance-authority"],
  "@radix-ui": ["@radix-ui/react-slot", "@radix-ui/react-label", "@radix-ui/react-dialog", "@radix-ui/react-select"],
  "lucide-react": ["lucide-react"],
  "react-router-dom": ["react-router-dom"],
  "@tanstack/react-query": ["@tanstack/react-query"],
  zustand: ["zustand"],
  "react-hook-form": ["react-hook-form"],
  zod: ["zod"],
  "@hookform/resolvers": ["@hookform/resolvers"],
};
