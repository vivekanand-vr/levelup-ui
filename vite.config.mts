import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vitest/config";
import mdx from "@mdx-js/rollup";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import remarkGfm from "remark-gfm";

export default defineConfig({
  plugins: [
    // Lessons are written in MDX (worlds/*/lesson.mdx): Markdown with components. GFM adds tables.
    { enforce: "pre", ...mdx({ remarkPlugins: [remarkGfm] }) },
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
