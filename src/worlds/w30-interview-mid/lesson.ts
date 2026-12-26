export const lesson: string = `
<p>These rounds take 45 to 90 minutes. You build something with <b>several states and an API</b>, and the interviewer adds requirements while you work.
The questions follow what candidates reported. The wording, the names, the tests and the advice are ours, and no company has confirmed any of them.</p>

<h2>1. Data first</h2>
<p>Before the first component, write down the state on paper or in a comment. Most failed attempts at the tree, table and game questions fail here:
the shape of the data makes the last requirement hard.</p>
<div data-example="shape"></div>

<h2>2. Rules outside React</h2>
<p>Winning lines, page numbers, sorting and overlaps are plain functions. Write them in their own file: you can test them without rendering, and the component stays short.</p>
<div data-example="pure"></div>

<h2>3. Three things that go wrong with a server</h2>
<ul>
<li><b>Order.</b> A slow old answer arrives after a new one. Ignore it in the effect's cleanup.</li>
<li><b>Repetition.</b> Two clicks or two observer calls start the same request twice.</li>
<li><b>Failure.</b> Show it, keep what is on screen, and offer another try.</li>
</ul>
<div data-example="race"></div>

<h2>4. The mock server</h2>
<p>Challenges with an <code>api.js</code> have a pretend server in it. Change <code>server.delay</code> or set <code>server.fail = true</code> while you work, to see the states you would otherwise miss.</p>
`;
