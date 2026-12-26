export const lesson: string = `
<p>In World 6 you loaded data in the browser: render empty, run an effect, fetch, render again. Next.js's App Router turns that around. Components render on the <b>server</b> by default, where they can load their data before any HTML is sent. Only the parts that need the browser are shipped to it.</p>

<div class="warn"><b>Simulated.</b> As in World 17, these challenges run in a simulator inside this page: "server" code runs in the same page as the "client" code, and data comes from the fake <code>shopverse</code> store. The rules (what may be a Server Component, what may cross to the client) are enforced as Next.js enforces them. See <a href="https://nextjs.org/docs/app/getting-started/server-and-client-components" target="_blank" rel="noreferrer">Server and Client Components</a> in the Next.js docs.</div>

<div class="tip"><b>See the difference.</b> Use the <b>Export</b> button above any challenge's editor to download it as a real Next.js project (see World 17), then look at the page source in your browser: a Server Component's data is already in the HTML, with no loading state.</div>

<h2>1. Server Components</h2>
<p>Every component in <code>app/</code> is a <b>Server Component</b> unless its file starts with <code>"use client"</code>. Server Components:</p>
<ul>
<li>can be <code>async</code> and <code>await</code> data (from a database, an API, the file system);</li>
<li>run only on the server: their code, and the libraries they import, are never sent to the browser;</li>
<li>cannot use state, effects, event handlers or browser APIs, because they do not run in the browser.</li>
</ul>
<div data-example="asyncPage"></div>

<h2>2. Client Components: islands of interactivity</h2>
<p><code>"use client"</code> at the top of a file makes its components <b>Client Components</b>: they are rendered on the server too (for the first HTML), then sent to the browser and hydrated, where they can use hooks and handle events. Keep them small and at the leaves: a page can be a Server Component that renders a few interactive islands.</p>
<div data-example="island"></div>
<p>The simulator, like Next.js, stops you when the two are mixed up:</p>
<div data-example="hookError"></div>

<h2>3. The boundary</h2>
<p>When a Server Component renders a Client Component, its props travel from server to browser, so they must be <b>serialisable</b>: strings, numbers, booleans, arrays, plain objects, dates, and other JSX (<code>children</code>). Functions cannot cross, with one exception: <b>Server Actions</b> (World 19). Pass data, and let the client component import the code it needs.</p>
<ul>
<li>Fetch on the server, pass the result down. A client component that fetches the same data again in an effect is extra work and an extra loading state.</li>
<li>Server Components can be passed as <code>children</code> to Client Components; they stay server-rendered.</li>
</ul>

<h2>4. Streaming with Suspense</h2>
<p>A page waits for everything it <code>await</code>s before it is sent. If one part is slow, wrap it in <code>&lt;Suspense&gt;</code>: the rest of the page is shown first with the fallback, and the slow part streams in when it is ready. <code>loading.jsx</code> (World 17) is the same thing for a whole page.</p>
<div data-example="suspense"></div>

<h2>5. Parallel data</h2>
<p><code>await</code> one request after another only when the second needs the first's result. Otherwise start them together:</p>
<div data-example="parallel"></div>

<h2>6. Static params and metadata</h2>
<p>For a dynamic route, <code>generateStaticParams</code> tells the build which pages to render in advance, and <code>generateMetadata</code> computes the page's title and description from its data. (The simulator renders every page on demand, so only metadata has a visible effect here.)</p>
<div data-example="staticParams"></div>

<h2>7. Which parts are static, cached or fresh?</h2>
<p>In a production build Next.js prepares as much of a page as it can in advance. With <b>Cache Components</b> (on by default in new projects), each part of a page is one of three kinds:</p>
<table>
<tr><th>Part</th><th>How you write it</th><th>When it runs</th></tr>
<tr><td>Static</td><td>No data, or data known at build time</td><td>Once, at build time</td></tr>
<tr><td>Cached</td><td><code>"use cache"</code> in the function, with <code>cacheLife</code></td><td>Once, then again when its lifetime ends or its tag is invalidated</td></tr>
<tr><td>Fresh</td><td>An uncached request, <code>cookies()</code>, <code>headers()</code>, <code>searchParams</code>, inside <code>&lt;Suspense&gt;</code></td><td>On every request, streamed into the page</td></tr>
</table>
<div data-example="cached"></div>
<p>World 28 practises caching and invalidation; the <a href="#/handbook/next-caching">Handbook</a> has the whole model.</p>

<div class="ts-note"><b>TypeScript.</b> Async Server Components are typed like any async function returning JSX. Give client components explicit prop types: they document exactly what crosses the boundary.</div>
`;
