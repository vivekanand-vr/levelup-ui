import { readdirSync, readFileSync } from "node:fs";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { parseAst } from "vite";
import { describe, expect, it } from "vitest";
import { routes } from "@/app/router";
import { getHandbookPage, HANDBOOK, HANDBOOK_PAGES, handbookFiles, loadHandbookPage, searchHandbook } from "@/handbook";
import { makeStore } from "@/store";
import { loadPreloadedState } from "@/store/persistence";
import { unlockAllSet } from "@/store/settingsSlice";
import { getWorld } from "@/core/catalog";

const source = (slug: string) => readFileSync(`src/handbook/pages/${slug}.mdx`, "utf8").replace(/\r\n/g, "\n");
/** Every fenced block of a page: its language, title and code. */
const blocks = (slug: string) =>
  [...source(slug).matchAll(/^```(\w*) ?(.*)\n([\s\S]*?)^```$/gm)].map(([, lang, title, code]) => ({ lang, title, code }));

/** Null when the sample is valid code: a whole file, or an excerpt (a function's body, an object's entries, JSX next to each other). */
function syntaxError(code: string, lang: string): string | null {
  const imports = code.match(/^import .*$/gm)?.join("\n") ?? "";
  const rest = code.replace(/^import .*$/gm, "");
  const shapes = [code, `async function f() {\n${code}\n}`, `({\n${code}\n})`, `[\n${code}\n]`, `${imports}\n<>\n${rest}\n</>`];
  let first: string | null = null;
  for (const shape of shapes) {
    try {
      // .ts reads <T> as a type, so it cannot be parsed as .tsx; JavaScript samples may contain JSX
      parseAst(shape, { lang: lang === "ts" ? "ts" : lang === "tsx" ? "tsx" : "jsx" });
      return null;
    } catch (error) {
      first ??= (error as Error).message;
    }
  }
  return first;
}

function mount(path: string, setup?: (store: ReturnType<typeof makeStore>) => void) {
  const store = makeStore(loadPreloadedState({ getItem: () => null } as unknown as Storage));
  setup?.(store);
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>,
  );
  return router;
}

describe("handbook content", () => {
  it("lists every file once, and has a file for every listed page", () => {
    const slugs = HANDBOOK_PAGES.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect([...slugs].sort()).toEqual(handbookFiles().sort());
    for (const p of HANDBOOK_PAGES) for (const id of p.practice ?? []) expect(getWorld(id), `${p.slug} → world ${id}`).toBeDefined();
  });

  it.each(HANDBOOK_PAGES.map((p) => p.slug))("%s: compiles, names a language for each sample, and its JS and TS parse", async (slug) => {
    await expect(loadHandbookPage(slug)).resolves.toBeTypeOf("function");
    const samples = blocks(slug);
    expect(samples.length).toBeGreaterThan(0);
    for (const { lang, code } of samples) {
      expect(lang, code).not.toBe("");
      if (!/^(js|jsx|ts|tsx)$/.test(lang)) continue;
      expect(syntaxError(code, lang), `${slug}\n${code}`).toBeNull();
    }
  });

  it("links only to pages and worlds that exist, from the handbook and from the lessons", () => {
    const lessons = readdirSync("src/worlds").filter((d) => /^w\d\d-/.test(d)).flatMap((d) =>
      readdirSync(`src/worlds/${d}`).filter((f) => /^lesson\./.test(f)).map((f) => `src/worlds/${d}/${f}`));
    const files = [...HANDBOOK_PAGES.map((p) => `src/handbook/pages/${p.slug}.mdx`), ...lessons];
    let links = 0;
    for (const file of files) {
      for (const [, slug] of readFileSync(file, "utf8").matchAll(/#\/handbook\/([\w-]+)/g)) {
        links++;
        expect(getHandbookPage(slug), `${file} → ${slug}`).toBeDefined();
      }
    }
    expect(links).toBeGreaterThan(20);
  });

  it("finds pages by keyword, and needs every word", () => {
    const titles = (q: string) => searchHandbook(q).flatMap((c) => c.pages.map((p) => p.slug));
    expect(titles("CORS")).toEqual(["http-and-apis"]);
    expect(titles("token refresh")).toEqual(["redux-architecture"]);
    expect(titles("zebra")).toEqual([]);
    expect(titles("  ")).toHaveLength(HANDBOOK_PAGES.length);
  });
});

describe("handbook pages in the app", () => {
  it("opens from the top bar, and the map is no longer the current page", async () => {
    const router = mount("/");
    const nav = within(screen.getByRole("navigation", { name: "Main" }));
    await userEvent.click(nav.getByRole("button", { name: "Handbook" }));
    expect(router.state.location.pathname).toBe("/handbook");
    expect(nav.getByRole("button", { name: "Handbook" })).toHaveAttribute("aria-current", "page");
    expect(nav.getByRole("button", { name: "Map" })).not.toHaveAttribute("aria-current");
    for (const chapter of HANDBOOK) expect(screen.getByRole("region", { name: chapter.title })).toBeInTheDocument();
  });

  it("filters by the search text and says when nothing matches", async () => {
    mount("/handbook");
    await userEvent.type(screen.getByRole("searchbox"), "hydration");
    expect(screen.getByRole("link", { name: /How React renders/ })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Browser storage/ })).toBeNull();
    await userEvent.type(screen.getByRole("searchbox"), " zebra");
    expect(screen.getByRole("status")).toHaveTextContent("Nothing found");
  });

  it("shows an article with its code, and links to the next page", async () => {
    const router = mount("/handbook/tooling");
    expect(await screen.findByRole("heading", { name: "Starting a project" })).toBeInTheDocument();
    expect(screen.getByText("vite.config.ts")).toBeInTheDocument(); // the title after the fence's language
    expect(screen.getAllByRole("button", { name: "Copy" }).length).toBe(blocks("tooling").length);
    await userEvent.click(within(screen.getByRole("navigation", { name: "Previous and next page" })).getByRole("link", { name: "Git and code review" }));
    expect(router.state.location.pathname).toBe("/handbook/git-and-code-review");
    expect(await screen.findByRole("heading", { name: "The daily routine" })).toBeInTheDocument();
  });

  it("links to the worlds that practise the topic, once they are unlocked", async () => {
    mount("/handbook/redux-architecture");
    const locked = within(await screen.findByRole("region", { name: "Practise" }));
    expect(locked.queryByRole("link")).toBeNull();
    expect(locked.getAllByTitle("This world is still locked")).toHaveLength(getHandbookPage("redux-architecture")!.practice!.length);
    document.body.innerHTML = "";
    mount("/handbook/redux-architecture", (store) => store.dispatch(unlockAllSet(true)));
    const open = within(await screen.findByRole("region", { name: "Practise" }));
    expect(open.getAllByRole("link")).toHaveLength(getHandbookPage("redux-architecture")!.practice!.length);
  });

  it("sends an unknown page to the contents", async () => {
    const router = mount("/handbook/nothing");
    await waitFor(() => expect(router.state.location.pathname).toBe("/handbook"));
  });
});
