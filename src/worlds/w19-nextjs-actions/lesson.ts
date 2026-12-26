export const lesson: string = `
<p>Worlds 17 and 18 read data. This world changes it. A <b>Server Action</b> is an async function that runs on the server and can be called from the browser, usually straight from a <code>&lt;form&gt;</code>. No API route, no <code>fetch</code>, no JSON: you write a function, and Next.js handles the request.</p>

<div class="warn"><b>Simulated: no real server.</b> In this sandbox, Server Actions run in the simulator inside this page: a call waits for the fake store's delay (to feel like a network round trip), then runs your function, then re-renders the page if it called <code>revalidatePath</code>. The code is what you would write in a real Next.js app. To run it on a real server, start a project with <code>npx create-next-app@latest</code>; see <a href="https://nextjs.org/docs/app/getting-started/updating-data" target="_blank" rel="noreferrer">Updating data</a> in the Next.js docs.</div>

<div class="tip"><b>On a real server.</b> The <b>Export</b> button above each challenge's editor downloads it as a Next.js project (see World 17): run it with <code>npm install && npm run dev</code> and the same actions run in Node.js, called over the network.</div>

<h2>1. "use server" and &lt;form action&gt;</h2>
<p><code>"use server"</code> at the top of a file turns its exported async functions into Server Actions (or put it as the first line of a single function). Pass one to a form's <code>action</code>: when the form is submitted, React calls it with the form's <code>FormData</code>. Afterwards, <code>revalidatePath</code> tells Next.js which pages now show stale data, and the current one is re-rendered with the fresh data.</p>
<div data-example="basic"></div>
<ul>
<li>The page can stay a Server Component: the form needs no client code, and even works before JavaScript loads.</li>
<li>Actions are the one kind of function that may be passed from a Server Component to the browser.</li>
<li>React resets the form after a successful action.</li>
</ul>

<h2>2. Pending states</h2>
<p><code>useFormStatus</code> (from <code>react-dom</code>) reports whether the <b>parent</b> form is submitting, so it goes in a small component rendered inside the form:</p>
<div data-example="pending"></div>

<h2>3. Validation and results: useActionState</h2>
<p>Validate in the action: the browser can be bypassed, the server cannot. Return errors as data rather than throwing them, and use <code>useActionState</code> to show the action's latest result next to the form. The action then receives the previous state first:</p>
<div data-example="actionState"></div>

<h2>4. Redirects</h2>
<p>After a successful mutation, <code>redirect()</code> sends the browser to another page, such as an order confirmation. It works by throwing a special error, so call it <b>outside</b> any <code>try</code> / <code>catch</code>:</p>
<div data-example="redirect"></div>

<h2>5. Arguments with bind</h2>
<p>To call an action for a specific item, bind its arguments. The bound values travel with the form, never as editable fields:</p>
<div data-example="bind"></div>

<h2>6. Optimistic updates</h2>
<p><code>useOptimistic</code> shows the expected result while the action runs. When it finishes, React drops the optimistic value and shows the real data (now revalidated), or the old data if it failed: no undo code needed.</p>
<div data-example="optimistic"></div>

<div class="tip"><b>Which invalidation?</b> <code>revalidatePath("/orders")</code> refreshes one page. When several pages show the same cached data, tag the data and call <code>updateTag("orders")</code> (this visitor sees the change at once) or <code>revalidateTag("orders", "max")</code> (a slight delay is fine). World 28 practises tags.</div>

<div class="info"><b>Security.</b> A Server Action is a public endpoint: anyone can call it with any arguments. In a real app, always check who is calling (authentication), what they may change (authorisation), and validate every input inside the action.</div>

<div class="ts-note"><b>TypeScript.</b> Type an action's parameters: <code>(prevState: State, formData: FormData): Promise&lt;State&gt;</code>. <code>formData.get()</code> returns <code>FormDataEntryValue | null</code>, so convert it with <code>String(…)</code> or <code>Number(…)</code>.</div>
`;
