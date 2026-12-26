import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vitest/config";
import mdx from "@mdx-js/rollup";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import remarkGfm from "remark-gfm";
import remarkCodeTitle from "./tools/remark-code-title.mjs";

export default defineConfig({
  plugins: [
    // Lessons (worlds/*/lesson.mdx) and handbook pages are written in MDX: Markdown with components. GFM adds tables.
    { enforce: "pre", ...mdx({ remarkPlugins: [remarkGfm, remarkCodeTitle] }) },
    react({ include: /\.(mdx|js|jsx|ts|tsx)$/ }),
    tailwindcss(),
  ],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  // Relative asset paths keep the production build working from any folder or sub-path.
  base: "./",
  test: {
    environment: "jsdom",
    include: ["src/test/**/*.test.{ts,tsx}"],
    css: false,
    setupFiles: ["./src/test/setup.ts"],
  },
});
