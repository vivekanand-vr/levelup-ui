export const lesson: string = `
<p>React normally owns the page: you describe the UI and React updates the DOM for you. Sometimes you need to step outside that model.
Examples are focusing an input, scrolling to a section, measuring an element, or remembering a timer id. <b>Refs</b> are React's escape hatch for those jobs.</p>

<h2>1. What a ref is</h2>
<p><code>useRef(initialValue)</code> returns a plain object, <code>{ current: initialValue }</code>. React gives you <b>the same object on every render</b>, so whatever you put in <code>.current</code> survives re-renders.</p>
<table>
<tr><th></th><th>State (<code>useState</code>)</th><th>Ref (<code>useRef</code>)</th></tr>
<tr><td>Survives re-renders</td><td>Yes</td><td>Yes</td></tr>
<tr><td>Changing it re-renders the component</td><td><b>Yes</b></td><td><b>No</b></td></tr>
<tr><td>How you change it</td><td><code>setX(newValue)</code></td><td><code>ref.current = newValue</code> (a normal mutation)</td></tr>
<tr><td>Use it for</td><td>Anything shown on screen</td><td>DOM nodes, timer ids, counters you don't display, previous values</td></tr>
</table>
<div data-example="refVsState"></div>
<p>Click <b>Ref +1</b> a few times: nothing changes on screen, but the Console tab shows the count growing. Then click <b>State +1</b>: the component re-renders.</p>

<h2>2. Refs to DOM elements</h2>
<p>Pass a ref to a JSX element's <code>ref</code> attribute. After React creates the element, it puts the real DOM node in <code>ref.current</code>, and it sets it back to <code>null</code> when the element is removed.</p>
<div data-example="focus"></div>
<ul>
<li>Create the ref with <code>useRef(null)</code>: there's no DOM node during the first render yet.</li>
<li>Use the node in <b>event handlers</b> or <b>effects</b>, never while rendering: during render the DOM may not exist or may be out of date.</li>
<li>DOM methods you'll use most: <code>focus()</code>, <code>blur()</code>, <code>select()</code>, <code>scrollIntoView()</code>, <code>getBoundingClientRect()</code>, and <code>play()</code> / <code>pause()</code> on media.</li>
</ul>

<h3>Focus when the component appears</h3>
<p>To act on the DOM right after it appears, use an effect (World 6). Effects run after React has updated the page, so <code>ref.current</code> is set.</p>
<div data-example="autofocus"></div>
<div class="tip">For a simple "focus this on mount", the <code>autoFocus</code> attribute does the same: <code>&lt;input autoFocus /&gt;</code>. The ref + effect version is the general tool, and it also works for focusing later in response to something.</div>

<h3>Select text and scroll</h3>
<div data-example="selectScroll"></div>

<h3>Measuring an element</h3>
<p>Size and position only exist after the browser lays the page out. Read them in an effect, or in <code>useLayoutEffect</code> when the measurement decides what to render before the user sees the screen (for example, positioning a tooltip).</p>
<div data-example="measure"></div>

<h2>3. Values that shouldn't re-render: timer ids, counters</h2>
<p>A timer id is needed later (to stop the timer) but is never shown on screen, so it's a perfect fit for a ref.</p>
<div data-example="timer"></div>
<div class="warn"><b>Why not a normal variable?</b> <code>let id;</code> inside the component is re-created as <code>undefined</code> on every render. If anything re-renders between Start and Stop, the id is lost and the timer can never be stopped. Variables outside the component are shared by every copy of the component. A ref belongs to one component instance and survives renders.</div>
<div class="warn"><b>Clean up.</b> If a component that started a timer is removed, the timer keeps running. Clear it in an effect cleanup: <code>useEffect(() =&gt; () =&gt; clearInterval(idRef.current), [])</code>.</div>

<h2>4. Ref callbacks</h2>
<p>Instead of a ref object, <code>ref</code> can take a <b>function</b>. React calls it with the DOM node when the element appears. In React 19 the function can return a <b>cleanup</b> function, which runs when the element is removed.</p>
<div data-example="callbackRef"></div>
<p>Use a callback when you need to react to the node itself: measure it as soon as it exists, attach an observer, or keep refs to a <i>list</i> of items (a <code>Map</code> of id → node).</p>

<h2>5. Passing a ref to your own component</h2>
<p>In <b>React 19</b>, <code>ref</code> is an ordinary prop for function components. Accept it and pass it on to the element that should receive it:</p>
<div data-example="refProp"></div>
<div class="info"><b>Older code: forwardRef.</b> Before React 19 a component couldn't receive <code>ref</code> as a prop, so it was wrapped: <code>const SearchInput = forwardRef(function SearchInput(props, ref) { … })</code>. You'll see this a lot in existing projects and libraries. It still works, but new code doesn't need it.</div>

<h3>useImperativeHandle: expose a small API instead of the DOM node</h3>
<p>Sometimes a parent shouldn't get the whole DOM node, only a couple of actions. <code>useImperativeHandle(ref, () =&gt; ({ … }))</code> decides what <code>ref.current</code> will be.</p>
<div data-example="imperative"></div>
<div class="tip">Reach for this rarely. Most of the time, props such as <code>isOpen</code> or <code>selectedIndex</code> are clearer than calling methods on a child.</div>

<h2>6. Rules and common mistakes</h2>
<ul>
<li><b>Don't read or write <code>ref.current</code> during render</b> (in the component body or the JSX). The value isn't tracked, so the screen won't update, and render must stay pure. Do it in event handlers and effects. (One exception: lazily initialising a ref the first time, <code>if (ref.current === null) ref.current = createThing()</code>.)</li>
<li><b>If it's shown on screen, it's state.</b> A ref that changes what you see won't update the screen.</li>
<li><b>Don't manipulate DOM that React manages</b>, for example removing children React rendered. Stick to focus, scroll, measure and media, or use refs on elements React leaves empty (for maps, charts and similar widgets).</li>
<li>Refs are an escape hatch. If you can describe something with props and state, do that instead.</li>
</ul>

<div class="ts-note"><p>Give DOM refs the element type and <code>null</code> as the start value: <code>const inputRef = useRef&lt;HTMLInputElement&gt;(null)</code>. <code>inputRef.current</code> is then <code>HTMLInputElement | null</code>, so write <code>inputRef.current?.focus()</code>.
For timers: <code>useRef&lt;ReturnType&lt;typeof setInterval&gt; | null&gt;(null)</code> (or <code>number | null</code> with <code>window.setInterval</code>).
A component that accepts a ref types it as a prop: <code>{ ref?: Ref&lt;HTMLInputElement&gt; }</code> (import the <code>Ref</code> type from <code>"react"</code>). With <code>useImperativeHandle</code>, describe the exposed API: <code>type GalleryHandle = { next(): void }</code> and <code>ref?: Ref&lt;GalleryHandle&gt;</code>.</p></div>
`;
