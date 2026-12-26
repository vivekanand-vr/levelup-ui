export const lesson: string = `
<p><b>Next.js</b> is the most widely used React framework. It adds what React leaves to you: routing, rendering on the server, data loading and a build. This world covers its <b>App Router</b>: how files in the <code>app/</code> folder become pages, layouts and the screens in between.</p>

<div class="warn"><b>A simulator, not real Next.js.</b> Next.js needs Node.js and a build, so it cannot run in this page. The challenges run in a small simulator that follows the App Router's rules: the same files, imports (<code>next/link</code>, <code>next/navigation</code>, …) and behaviour, with an address bar above the preview. Everything you learn applies to a real project; what is not simulated (a real server, build-time prerendering, image optimisation…) is listed in the simulator notes (<code>docs/NEXTJS-SIMULATOR.md</code> in the project). To try the real thing: <code>npx create-next-app@latest</code>, and keep <a href="https://nextjs.org/docs/app" target="_blank" rel="noreferrer">the Next.js docs</a> at hand.</div>

<div class="tip"><b>Run it for real.</b> Every Next.js challenge has an <b>Export</b> button above the editor. It downloads your current files as a real Next.js project (App Router, Tailwind, pinned versions, a <code>shopverse</code> module with the same fake store). Unzip it, run <code>npm install</code> and then <code>npm run dev</code>, and open <code>http://localhost:3000</code>: you see the framework behind the simulator, with your code. It needs Node.js 20.9 or newer, and nothing is uploaded: the zip is built in your browser.</div>

<h2>1. Folders are URLs</h2>
<p>Routes are defined by the file system. A folder inside <code>app/</code> is a URL segment, and a <code>page.jsx</code> in it makes that URL a page. Other special file names add layouts and the loading, error and not-found screens:</p>
<div data-example="tree"></div>
<p>A page is a component that is the file's <b>default export</b>:</p>
<div data-example="page"></div>

<h2>2. Layouts</h2>
<p>A <code>layout.jsx</code> wraps every page in its folder and below, receiving the page as <code>children</code>. When you navigate between two pages that share a layout, the layout <b>stays mounted</b>: its state survives and it is not re-rendered. The root layout (<code>app/layout.jsx</code>) is required and renders <code>&lt;html&gt;</code> and <code>&lt;body&gt;</code>.</p>
<div data-example="layout"></div>
<p>Layouts nest: <code>app/layout.jsx</code> wraps <code>app/shop/layout.jsx</code>, which wraps the pages in <code>app/shop/</code>. A folder in parentheses, like <code>(info)</code>, is a <b>route group</b>: it organises files and can have its own layout, but does not appear in the URL.</p>

<h2>3. Links and navigation</h2>
<p>Use <code>&lt;Link href="/products"&gt;</code> from <code>next/link</code> instead of <code>&lt;a&gt;</code>: it navigates on the client, without reloading the page, so layouts and their state stay. In Client Components, <code>next/navigation</code> provides hooks to read and change the URL:</p>
<div data-example="navigation"></div>
<p>A common use: highlight the current page in the navigation.</p>
<div data-example="activeLink"></div>

<h2>4. Dynamic routes</h2>
<p>A folder name in brackets is a <b>dynamic segment</b>: <code>app/products/[id]/page.jsx</code> handles <code>/products/1</code>, <code>/products/7</code> and so on. The page receives <code>params</code>, a <b>promise</b> of <code>{ id }</code> (strings, from the URL), and the query string as <code>searchParams</code>, also a promise. Pages are Server Components, so they can simply be <code>async</code> and <code>await</code> them (World 18 goes deeper):</p>
<div data-example="dynamic"></div>
<p><code>[...slug]</code> catches several segments (<code>/docs/a/b</code> gives <code>{ slug: ["a", "b"] }</code>).</p>

<h2>5. Loading, error and not-found</h2>
<ul>
<li><code>loading.jsx</code> is shown immediately while the page in its folder loads, and replaced when it is ready.</li>
<li><code>error.jsx</code> catches errors thrown while rendering the pages below it, and receives <code>error</code> and a <code>retry</code> function that loads and renders the segment again. (Older code uses <code>reset</code>, which renders again without fetching new data; it still exists.) It must be a Client Component (<code>"use client"</code>), because error boundaries run in the browser.</li>
<li><code>not-found.jsx</code> is shown for <code>notFound()</code> calls and for URLs that match no route.</li>
</ul>
<div data-example="special"></div>
<p>All three are shown <i>inside</i> the layouts above them, so the header and navigation stay on screen.</p>

<h2>6. Metadata</h2>
<p>Layouts and pages can export <code>metadata</code> (or an async <code>generateMetadata</code> function) to set the page's <code>&lt;title&gt;</code> and other head tags. A layout's <code>title.template</code>, like <code>"%s | ShopVerse"</code>, is applied to the titles of the pages below it.</p>

<div class="info"><b>Going further.</b> World 28 (optional) covers what sits next to pages: route handlers (<code>route.js</code>), <code>proxy.js</code> (called <code>middleware</code> before Next.js 16), cookies, caching with <code>"use cache"</code>, and parallel and intercepting routes. The <a href="#/handbook/next-assets-and-seo">Handbook</a> covers images, fonts, SEO files, authentication and deployment.</div>

<div class="ts-note"><b>TypeScript.</b> Type a page's props from its folder name: <code>{ params: Promise&lt;{ id: string }&gt; }</code>. For metadata, import the type: <code>import type { Metadata } from "next";</code> then <code>export const metadata: Metadata = { … }</code>.</div>
`;
