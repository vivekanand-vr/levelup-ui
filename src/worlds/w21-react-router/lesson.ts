export const lesson: string = `
<p>So far the whole app has been one page. A real app has many: a catalogue, a product page, a cart, a checkout. In a <b>single-page app</b> the browser loads the page once, and a <b>router</b> changes what is shown when the URL changes, without asking the server for a new page.
<b>React Router</b> is the most used router for React. Next.js, later on the map (World 17), has a file-based router where a file is a route; React Router is the same idea written as <b>code</b>: you describe the routes as data and the router renders the match.</p>
<div class="info">The sandbox has no address bar, so this world uses <b>memory routers</b>, which keep the URL in memory. In a real browser app you would swap <code>createMemoryRouter</code> for <code>createBrowserRouter</code>; everything else is the same.</div>

<h2>1. Routes and links</h2>
<p><code>&lt;Routes&gt;</code> compares the current URL with its <code>&lt;Route path&gt;</code>s and renders the <code>element</code> of the match. <code>&lt;Link&gt;</code> renders an <code>&lt;a&gt;</code> that changes the URL through the router. A plain <code>&lt;a href&gt;</code> would load a new page, restarting the app and losing its state.</p>
<div data-example="basics"></div>

<h2>2. NavLink: knowing where you are</h2>
<p><code>NavLink</code> is a <code>Link</code> that knows if it points to the current page. It gets <code>aria-current="page"</code> and the class <code>active</code> by itself, and its <code>className</code> can be a function of <code>{ isActive }</code>.
A <code>NavLink</code> is active for its path <b>and every path below it</b>: <code>/products</code> matches <code>/products/7</code>. Add <code>end</code> to match the exact path only.</p>
<div data-example="navlink"></div>

<h2>3. Nested routes, layouts and Outlet</h2>
<p>Most pages share a frame: a header, a menu, a footer. Put it in a <b>layout route</b>: a route with an <code>element</code> and <code>children</code>. The layout renders <code>&lt;Outlet /&gt;</code> where the matching child goes. Child paths are relative to the parent's, and a child with <code>index: true</code> is what shows at the parent's exact URL.</p>
<div data-example="layout"></div>
<ul>
<li>Switching between children re-renders only the outlet. The header keeps its state, such as an open menu or a typed search.</li>
<li>Without an <code>&lt;Outlet /&gt;</code> the children never appear. Without an index route, <code>/</code> shows an empty layout.</li>
<li>This is the counterpart of <code>layout.jsx</code> in the Next.js App Router.</li>
</ul>

<h2>4. Data routers</h2>
<p>The routes above are components. A <b>data router</b> takes the same routes as <b>objects</b>, with extra properties (<code>loader</code>, <code>action</code>, <code>errorElement</code>), and <code>&lt;RouterProvider&gt;</code> renders it. You need one for everything from here on.</p>
<div data-example="dataRouter"></div>
<div class="warn"><b>Create the router once.</b> <code>createMemoryRouter(routes)</code> in the body of a component would build a new router, with a new history, on every render. Create it at module level in a real app, or in a <code>useState</code> initializer / <code>useMemo</code> (as the challenges do) when each mount should start fresh.</div>

<h2>5. Params and the not-found route</h2>
<p>A path segment that starts with <code>:</code> matches any value, and <code>useParams()</code> returns it. <b>Params are always strings</b>: <code>"7"</code> is not <code>7</code>. A route with the path <code>*</code> matches whatever nothing else did, which makes it the place for a 404 page.</p>
<div data-example="params"></div>

<h2>6. Navigating from code</h2>
<p>Use <code>Link</code> when the user clicks to go somewhere. When the navigation is the <i>result</i> of something else (a login, a save, a Back button), use <code>useNavigate()</code>: <code>navigate("/cart")</code>, <code>navigate(-1)</code> for the back button, <code>navigate("/login", { replace: true })</code> to replace the current history entry instead of adding one. Never call it during render: call it in an event handler or an effect.</p>
<div data-example="navigate"></div>

<h2>7. State in the URL: search params</h2>
<p>The query string (<code>?q=audio&amp;sort=price</code>) is a good place for state that should survive a reload and can be shared: a search, a filter, a page number. <code>useSearchParams</code> reads and writes it, like <code>useState</code>:</p>
<div data-example="searchParams"></div>
<div class="tip">The setter replaces the <b>whole</b> query string. <code>setParams({ q })</code> removes every other parameter. To change one, start from a copy: <code>const next = new URLSearchParams(params); next.set("q", value); setParams(next)</code>. A function works too: <code>setParams((prev) =&gt; { prev.set("q", value); return prev; })</code>.</div>

<h2>8. Loaders: fetch before you render</h2>
<p>In World 6 each component fetched its own data in <code>useEffect</code>: the page rendered empty, then loaded, with a flag against stale responses. A route's <b>loader</b> moves that out of the component: the router calls it when it navigates to the route, waits for the result and <b>then</b> renders. The component reads it with <code>useLoaderData()</code>.</p>
<div data-example="loader"></div>
<ul>
<li>A loader gets <code>{ params, request }</code>. The search text is in <code>new URL(request.url).searchParams</code>.</li>
<li>Loaders of the matching routes run in parallel, so nested routes do not form a waterfall.</li>
<li>A loader returns data (a promise is fine) or a <code>redirect(…)</code>. Whatever it returns must be something you can use directly: no loading flag in the component.</li>
<li>Loader data is not a cache: leave and come back, and the loader runs again. If you need caching, deduplication and background refetching, that is the job of a library like TanStack Query, which pairs well with a router.</li>
</ul>

<h2>9. Errors: errorElement</h2>
<p>If a loader throws or rejects (or a component crashes while rendering), the router renders the route's <code>errorElement</code> instead of the route, and <code>useRouteError()</code> returns what was thrown. The nearest <code>errorElement</code> above the failing route wins, so <b>where you put it decides what is replaced</b>: on a child route, only the child is replaced and the layout stays. Without any, the router shows a bare default error page.</p>
<div data-example="errors"></div>

<h2>10. Actions and Forms: write, then redirect</h2>
<p>Loaders read; <b>actions</b> write. A <code>&lt;Form method="post"&gt;</code> looks like a normal form, but the router intercepts the submit: it calls the <code>action</code> of the route with a <code>Request</code> (the fields are in <code>await request.formData()</code>), then re-runs the loaders so the page shows the new data. An action can return <code>redirect("/path")</code> to navigate (the classic "post, then redirect to the result" pattern), or return data, which the page reads with <code>useActionData()</code>.</p>
<div data-example="action"></div>
<ul>
<li>Form values are <b>strings</b>: convert them (<code>Number(form.get("qty"))</code>) before calling an API.</li>
<li>Return <code>{ error }</code> for expected failures (a declined payment). Throwing sends the user to the <code>errorElement</code>, which suits unexpected ones.</li>
<li><code>&lt;Form&gt;</code> without <code>method</code> is a <b>GET</b>: it navigates to <code>?field=value</code> and runs the loaders. That is how a search form works with a loader.</li>
</ul>

<h2>11. What is the router doing? useNavigation</h2>
<p><code>useNavigation().state</code> is <code>"idle"</code>, <code>"loading"</code> (loaders of the next page are running) or <code>"submitting"</code> (an action is running). Use it for a global progress bar, or to disable a submit button. While it is not idle, the <b>old page stays on screen</b>, so you can keep showing it instead of an empty screen.</p>
<div data-example="navigation"></div>

<h2>React Router and Next.js</h2>
<table>
<tr><th></th><th>React Router</th><th>Next.js App Router</th></tr>
<tr><td>Routes</td><td>objects or <code>&lt;Route&gt;</code>s you write</td><td>folders and files</td></tr>
<tr><td>Layout</td><td>a parent route with <code>&lt;Outlet /&gt;</code></td><td><code>layout.jsx</code> with <code>children</code></td></tr>
<tr><td>Params</td><td><code>:id</code>, <code>useParams()</code></td><td><code>[id]</code>, <code>params</code></td></tr>
<tr><td>Loading data</td><td><code>loader</code> + <code>useLoaderData()</code></td><td>async Server Components</td></tr>
<tr><td>Writing data</td><td><code>action</code> + <code>&lt;Form&gt;</code></td><td>Server Actions</td></tr>
<tr><td>Errors / 404</td><td><code>errorElement</code>, <code>*</code></td><td><code>error.jsx</code>, <code>not-found.jsx</code></td></tr>
</table>
<p>Next.js also renders on the server and splits code by route. React Router (as a library, as in this world) runs in the browser only, and gives you the same building blocks without a framework around them.</p>

<div class="ts-note"><b>TypeScript.</b> Type routes as <code>RouteObject[]</code>, the arguments of loaders and actions as <code>LoaderFunctionArgs</code> and <code>ActionFunctionArgs</code>, and remember that <code>params.id</code> is <code>string | undefined</code>. <code>useLoaderData()</code> and <code>useRouteError()</code> cannot know your types (<code>unknown</code> for the error), so narrow or cast them:
<div data-example="typed"></div></div>
`;
