export const lesson: string = `
<p>In World 6 you fetched data with <code>useEffect</code>: loading and error state, a cleanup flag against race conditions, and a new request in every component that needs the same data. RTK Query (World 15, later on the map) solves that inside a Redux store.
<b>TanStack Query</b> (<code>@tanstack/react-query</code>) solves the same problem as a standalone library: no store, just a cache and hooks. This world uses version 5.</p>
<div data-example="before"></div>

<h2>1. A client, a provider, a query</h2>
<p>The <b>QueryClient</b> is the cache. <code>QueryClientProvider</code> makes it available to the hooks below it. A query has a <b>key</b>, which says what the data is, and a <b>function</b> that returns a promise of it:</p>
<div data-example="setup"></div>
<ul>
<li>Create the client <b>inside</b> a component (<code>useState(() =&gt; new QueryClient(…))</code>), never at module level: a module-level cache is shared by every test and survives between renders you did not intend.</li>
<li>By default a failed query is retried three times with growing delays before it shows the error. <code>retry: false</code> turns that off; in a real app you would keep some retries.</li>
<li>Status flags: <code>isPending</code> means "no data yet", <code>isFetching</code> means "a request is running" (also for refetches in the background), <code>isError</code> means the last request failed. Version 5 has no <code>onSuccess</code> or <code>onError</code> on queries: derive what you need from the data.</li>
<li>Check <code>isError</code> or <code>isPending</code> before using <code>data</code>.</li>
</ul>

<h2>2. Query keys</h2>
<p>The key is an array, hashed by value. Two components using the same key share one cache entry and one request. Put <b>everything the function depends on</b> in the key, like the dependency array of an effect:</p>
<div data-example="keys"></div>
<div class="warn"><b>A constant key for changing data</b> is the classic bug: every category shares one entry, so the list never changes. A key that changes on every render (<code>Date.now()</code> in it) is the opposite bug: a new query, and a new request, on every render.</div>

<h2>3. Fresh, stale and unused</h2>
<p>Cached data is either <b>fresh</b> or <b>stale</b>. A stale entry is still shown at once when a component asks for it, but it is refetched in the background (on mount, on window focus, on reconnect). An unused entry is garbage collected after a while.</p>
<div data-example="stale"></div>
<ul>
<li><code>staleTime</code> (default <code>0</code>): how long data counts as fresh. Fresh data is served without any request.</li>
<li><code>gcTime</code> (default 5 minutes): how long an <i>unused</i> entry is kept. It does not make data fresh.</li>
</ul>
<div class="tip">With RTK Query (World 15) an entry is kept for 60 seconds after its last subscriber and does not refetch by itself on mount or focus, unless you ask. TanStack Query's default is the opposite: always show the cache, and refetch. Raise <code>staleTime</code> for data that rarely changes.</div>

<h2>4. Queries that wait</h2>
<p>Hooks cannot go inside an <code>if</code>. A query that must wait uses <code>enabled</code>. A disabled query has no data, so it is <code>pending</code> without fetching: use <code>isLoading</code> (<code>isFetching &amp;&amp; isPending</code>) for a spinner, or check your condition first.</p>
<div data-example="enabled"></div>

<h2>5. Paging and infinite lists</h2>
<p>When a key changes, the new query has no data. <code>placeholderData: keepPreviousData</code> keeps the last result on screen meanwhile (<code>isPlaceholderData</code> tells you). For a "Load more" list, <code>useInfiniteQuery</code> keeps several pages in <b>one</b> entry: <code>getNextPageParam</code> says what the next page is, and returns <code>undefined</code> when there is none.</p>
<div data-example="paging"></div>

<h2>6. Mutations</h2>
<p>Writes use <code>useMutation</code>: it returns <code>mutate</code> and the state of the request (<code>isPending</code>, <code>isError</code>, <code>error</code>, <code>data</code>). A mutation does not touch the cache by itself. Afterwards, tell the client which queries are out of date with <code>queryClient.invalidateQueries({ queryKey })</code>; the matching queries that are on screen refetch. Keys match by prefix.</p>
<div data-example="mutation"></div>
<div class="info">Return the promise of <code>invalidateQueries</code> from <code>onSuccess</code> (an arrow function without braces does) and the mutation stays <code>pending</code> until the refetch is done, so a button can stay disabled until the list is up to date.</div>

<h2>7. Optimistic updates</h2>
<p>For actions that nearly always succeed, change the cache <b>before</b> the server answers and undo it on failure. <code>onMutate</code> runs first and whatever it returns arrives as <code>context</code> in <code>onError</code> and <code>onSettled</code>:</p>
<div data-example="optimistic"></div>

<h2>8. Compared with the other ways</h2>
<ul>
<li><b><code>useEffect</code> (World 6):</b> you write the state, the cleanup and the sharing yourself.</li>
<li><b>RTK Query (World 15):</b> the same ideas (keys ≈ endpoint arguments, invalidation ≈ tags), inside a Redux store. Pick it if the app already uses Redux Toolkit.</li>
<li><b>TanStack Query:</b> no store needed, a larger set of options (infinite queries, placeholder data, per-query staleness). It owns <i>server</i> state; keep <i>client</i> state (the search text, the open tab) in <code>useState</code> or a store like Zustand.</li>
</ul>

<div class="ts-note"><b>TypeScript.</b> Pass the data and error types as generics, <code>useQuery&lt;Data, Error&gt;</code>, or let them follow from the query function's return type. The result is then typed, and <code>data</code> is <code>Data | undefined</code> until <code>isPending</code> is false:
<div data-example="typed"></div></div>
`;
