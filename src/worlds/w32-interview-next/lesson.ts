export const lesson: string = `
<p>We found <b>no report</b> of a company asking for a particular Next.js build. Next.js mostly comes up as a conversation: "how would you do this with the App Router?"
These six challenges are our own. Each takes a reported React question and answers exactly that, so do the React version first.</p>

<h2>1. What moves to the server</h2>
<table>
<thead><tr><th>In the React version</th><th>With the App Router</th></tr></thead>
<tbody>
<tr><td><code>useEffect</code> + loading state</td><td>an <code>async</code> Server Component</td></tr>
<tr><td>filters in <code>useState</code></td><td><code>searchParams</code></td></tr>
<tr><td><code>localStorage</code></td><td>a cookie, if the server needs it for the first paint</td></tr>
<tr><td>a <code>POST</code> with <code>fetch</code></td><td>a Server Action and <code>revalidatePath</code></td></tr>
<tr><td>a hidden button for a missing role</td><td>the same, <b>and</b> a check in the action</td></tr>
</tbody></table>

<h2>2. What stays in the browser</h2>
<p>Everything that reacts before the server has answered: an open menu, an optimistic like, a pending button. Keep these components small and at the leaves.</p>
<div data-example="split"></div>

<h2>3. Server Actions are public</h2>
<p>A Server Action is an address anyone can call with any arguments. Read the user from the session, check the data, and check the permission, every time.</p>
<div data-example="action"></div>
<div class="tip">You need the Next.js worlds (17 to 19) for these challenges. World 28 covers cookies, route handlers and the proxy.</div>
`;
