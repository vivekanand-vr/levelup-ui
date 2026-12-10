export const lesson: string = `
<p>In World 6 you fetched data with <code>useEffect</code>: loading and error state, a cleanup flag against race conditions, and a new request in every component that needs the same data. In World 14 you moved that into thunks, but the bookkeeping stayed.
<b>RTK Query</b>, part of Redux Toolkit, handles <b>server state</b> for you: you describe the endpoints, and it writes the fetching, caching, deduplication and refetching.</p>
<div data-example="before"></div>

<h2>1. An API slice</h2>
<p><code>createApi</code> takes a <b>base query</b> and a list of <b>endpoints</b>, and returns an API slice: a reducer (the cache), a middleware (which runs the requests) and a React hook per endpoint.
The ShopVerse API is a module, not a URL, so this world uses <code>fakeBaseQuery()</code> and gives each endpoint a <code>queryFn</code>, which must <b>return</b> <code>{ data }</code> or <code>{ error }</code> and never throw:</p>
<div data-example="firstApi"></div>
<ul>
<li>Import from <code>@reduxjs/toolkit/query/react</code> to get the React hooks.</li>
<li>Forgetting the middleware is a classic mistake: without it, nothing is ever fetched.</li>
<li>Hook names come from endpoint names: <code>getProducts</code> → <code>useGetProductsQuery</code>, <code>addReview</code> → <code>useAddReviewMutation</code>.</li>
</ul>
<div class="info">With a real backend you would use <code>fetchBaseQuery</code> and describe requests instead of writing <code>queryFn</code>s:
<div data-example="fetchBase"></div></div>

<h2>2. Query hooks and their flags</h2>
<p>A query hook starts the request when the component mounts (or the argument changes) and returns the result with a set of status flags:</p>
<div data-example="flags"></div>
<ul>
<li><code>isLoading</code> means "nothing to show yet". <code>isFetching</code> means "a request is running", which also covers refetches and a new argument while <code>data</code> still holds the old result. Show stale data with a hint rather than a spinner.</li>
<li>Check <code>isError</code> before using <code>data</code>: after a failed request, <code>data</code> may still hold an older result.</li>
<li>Hooks cannot go inside an <code>if</code>. To make a query conditional, use <code>skip</code> (or pass <code>skipToken</code> as the argument).</li>
</ul>

<h2>3. The cache</h2>
<p>Each <b>endpoint + argument</b> is one cache entry. Arguments are compared by value, so <code>{ category: "Audio" }</code> from two components is the same entry:</p>
<ul>
<li><b>Deduplication:</b> ten components asking for the same data send one request.</li>
<li><b>Sharing:</b> they all re-render with the same result.</li>
<li><b>Lifetime:</b> an entry lives while a component uses it, then 60 more seconds (<code>keepUnusedDataFor</code>), so going back to a page is instant.</li>
</ul>
<div class="warn"><b>Refetch loops.</b> An argument built during render with something that changes every time (<code>{ since: Date.now() }</code>) is a new cache entry on every render, and therefore a new request on every render. So is an effect that calls <code>refetch()</code> after every render. Keep arguments stable, and let RTK Query decide when to ask again.</div>

<h2>4. Mutations and tags</h2>
<p>Endpoints that <i>change</i> data are <b>mutations</b>. Their hook returns a trigger function and the request's state; <code>.unwrap()</code> on the result gives the data or throws the error:</p>
<p>After a mutation, cached queries may be out of date. <b>Tags</b> connect the two: a query <b>provides</b> tags that describe what it holds, a mutation <b>invalidates</b> tags that describe what it changed, and every cached query with a matching tag is refetched:</p>
<div data-example="reviews"></div>
<ul>
<li>Declare tag names in <code>tagTypes</code>.</li>
<li>Tags can carry an id, and can be functions of <code>(result, error, arg)</code>. Precise tags (<code>{ type: "Review", id: productId }</code>) refetch only what changed.</li>
<li>A common pattern for lists: provide one tag per item plus <code>{ type: "Order", id: "LIST" }</code>, and invalidate <code>LIST</code> when an item is added.</li>
</ul>

<h2>5. Optimistic updates</h2>
<p>For actions that almost always succeed, update the cache <b>before</b> the server answers and roll back if it fails. <code>onQueryStarted</code> runs when the mutation starts; <code>updateQueryData</code> edits a cache entry with an Immer recipe and returns a patch that can <code>undo()</code> itself:</p>
<div data-example="optimistic"></div>

<h2>6. Polling and refetching</h2>
<ul>
<li><code>pollingInterval: 5000</code> refetches every 5 seconds while a component uses the query; polling stops with the last one.</li>
<li><code>refetch()</code> asks again now, for a Refresh button.</li>
<li><code>refetchOnMountOrArgChange</code>, <code>refetchOnFocus</code> and <code>refetchOnReconnect</code> refresh at those moments (the last two need <code>setupListeners(store.dispatch)</code>).</li>
</ul>

<h2>7. Server state and client state</h2>
<p>Use RTK Query for data that lives on the server (products, orders, reviews), and slices for state the app owns (the cart before checkout, the theme, a draft form). Both live in the same store, side by side.</p>

<div class="ts-note"><b>TypeScript.</b> Type each endpoint with <code>build.query&lt;Result, Argument&gt;</code> or <code>build.mutation&lt;Result, Argument&gt;</code>, and the error with <code>fakeBaseQuery&lt;ErrorType&gt;()</code>. The generated hooks are then fully typed:
<div data-example="typed"></div></div>
`;
