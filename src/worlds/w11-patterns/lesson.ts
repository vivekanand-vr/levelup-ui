export const lesson: string = `
<p>ShopVerse's design-system team wants components that other teams can reuse without copying code. This world is about the <b>patterns</b> experienced React developers use to build flexible, accessible components.</p>

<h2>1. Composition over inheritance</h2>
<p>React components don't inherit from each other. Instead you <b>compose</b> them: a component accepts other elements and places them where they belong.
The simplest tool is <code>children</code>, and when a component needs content in several places you pass more elements as <b>slot props</b>, such as <code>header</code> or <code>footer</code>.</p>
<div data-example="slots"></div>
<ul>
<li>Any prop can hold JSX: <code>footer={&lt;button&gt;Shop now&lt;/button&gt;}</code>. The component decides <i>where</i> it goes; the caller decides <i>what</i> it is.</li>
<li>Render a slot conditionally: <code>{footer &amp;&amp; &lt;footer&gt;{footer}&lt;/footer&gt;}</code>, so there's no empty wrapper when it's missing.</li>
</ul>
<div class="tip">Reach for composition first. Most "I need a flag for that" props (<code>showFooter</code>, <code>footerText</code>, <code>footerButtonLabel</code>…) disappear once the caller can pass the footer itself.</div>
<div class="ts-note"><p>Type slots and children as <code>React.ReactNode</code>: <code>type CardProps = { title: string; footer?: React.ReactNode; children: React.ReactNode }</code>.</p></div>

<h2>2. Render props: sharing behaviour, not markup</h2>
<p>A <b>render prop</b> is a function prop the component calls to find out what to render. The component owns the <i>logic</i> (state, events); the caller owns the <i>markup</i>.
Often the function is passed as <code>children</code>:</p>
<div data-example="renderProp"></div>
<p>Custom hooks (World 9) replaced most render props, because <code>const { on, toggle } = useToggle()</code> is shorter. You'll still meet render props in libraries such as form, table and animation components.</p>
<div class="ts-note"><p>Type the function: <code>children: (api: { on: boolean; toggle: () =&gt; void }) =&gt; React.ReactNode</code>.</p></div>

<h2>3. Higher-order components (legacy, but you'll see them)</h2>
<p>A <b>higher-order component</b> (HOC) is a function that takes a component and returns a new component with extra behaviour: <code>const ProductListWithLoading = withLoading(ProductList)</code>.</p>
<div data-example="hoc"></div>
<ul>
<li>Pass the remaining props through with <code>{...props}</code>, and don't forward props meant only for the wrapper.</li>
<li>Set <code>displayName</code> so React DevTools shows <code>withLoading(ProductList)</code> instead of an anonymous component.</li>
<li>Don't create HOCs inside a render function: each render would create a new component type and wipe its state.</li>
</ul>
<div class="warn">Prefer hooks for new code. HOCs hide where props come from, and several stacked HOCs ("wrapper hell") are hard to debug.</div>

<h2>4. Controlled vs uncontrolled components</h2>
<p>You met this with inputs in World 5. The same idea applies to <i>your own</i> components:</p>
<table>
<tr><th></th><th>Uncontrolled</th><th>Controlled</th></tr>
<tr><td>Who owns the value?</td><td>The component (its own state)</td><td>The parent (via props)</td></tr>
<tr><td>API</td><td><code>defaultValue</code>, optional <code>onChange</code></td><td><code>value</code> + <code>onChange</code></td></tr>
<tr><td>Good for</td><td>Simple use, less wiring</td><td>When the parent must read, validate or reset the value</td></tr>
</table>
<p>Good reusable components support both, exactly like <code>&lt;input&gt;</code>: <i>if <code>value</code> is passed, use it; otherwise keep internal state.</i></p>
<div data-example="controllable"></div>
<div class="warn">Never copy a <code>value</code> prop into state once and ignore later changes (<code>useState(props.value)</code>): the component stops following its parent. Either read the prop directly or own the state, not both.</div>

<h2>5. Compound components</h2>
<p>Some components only make sense together: tabs, accordions, menus, selects. <b>Compound components</b> split them into parts that share hidden state through context:</p>
<div data-example="compound"></div>
<ul>
<li>The parent (<code>Tabs</code>) owns the state and provides it with context.</li>
<li>The parts (<code>Tabs.Tab</code>, <code>Tabs.Panel</code>) read it with <code>useContext</code>, so they can be nested anywhere inside, in any order, with any markup around them.</li>
<li>Attach parts as properties (<code>Tabs.Tab = Tab</code>) so one import gives the whole family.</li>
</ul>
<div class="tip">An older technique, <code>React.Children.map</code> + <code>cloneElement</code>, injects props into direct children. It breaks as soon as someone wraps a child in a <code>&lt;div&gt;</code>. Context doesn't care about nesting.</div>

<h2>6. Portals: rendering outside the parent</h2>
<p>Modals, toasts and tooltips must sit above everything else, but a parent with <code>overflow: hidden</code> or its own stacking context would clip them.
<code>createPortal(jsx, domNode)</code> from <code>react-dom</code> renders JSX into another DOM node, usually <code>document.body</code>, while it stays part of your React tree: context, state and events still flow normally.</p>
<div data-example="portal"></div>
<h3>An accessible modal checklist</h3>
<ul>
<li><code>role="dialog"</code> and <code>aria-modal="true"</code>, named by its heading with <code>aria-labelledby</code>.</li>
<li>Move focus into the dialog when it opens, and back to the button that opened it when it closes.</li>
<li><b>Escape</b> closes it. Add the <code>keydown</code> listener in an effect and <b>remove it in the cleanup</b>.</li>
<li>Production modals also trap <kbd>Tab</kbd> inside the dialog. The native <code>&lt;dialog&gt;</code> element with <code>showModal()</code> does much of this for you.</li>
</ul>

<h2>7. Error boundaries (and just enough about class components)</h2>
<p>When a component throws while rendering, React unmounts the whole tree, so your users see a blank page. An <b>error boundary</b> catches errors in its children and shows a fallback instead.
There is no hook for this yet, so error boundaries are written as <b>class components</b>:</p>
<div data-example="boundary"></div>
<table>
<tr><th>Class component piece</th><th>Meaning</th></tr>
<tr><td><code>class X extends Component</code></td><td>A component written as a class</td></tr>
<tr><td><code>this.props</code></td><td>Its props</td></tr>
<tr><td><code>state = { … }</code> / <code>this.setState({ … })</code></td><td>Its state (merged, like an object spread)</td></tr>
<tr><td><code>render()</code></td><td>Returns the JSX</td></tr>
<tr><td><code>static getDerivedStateFromError(error)</code></td><td>Called after a child throws; return the new state (show the fallback)</td></tr>
<tr><td><code>componentDidCatch(error, info)</code></td><td>Called too; use it for side effects such as logging to an error service</td></tr>
</table>
<div class="warn">Error boundaries catch errors during <b>rendering</b>, in lifecycle methods and in effects. They do <b>not</b> catch errors in event handlers or in async code such as <code>fetch</code>: handle those with <code>try/catch</code> and state.</div>
<div class="ts-note"><p><code>class ErrorBoundary extends Component&lt;Props, State&gt;</code> types <code>this.props</code> and <code>this.state</code>. Many teams use the small <code>react-error-boundary</code> package instead of writing the class.</p></div>

<h2>8. Code splitting with lazy and Suspense</h2>
<p>Big apps shouldn't download every screen up front. <code>lazy()</code> loads a component's code the first time it renders, and <code>&lt;Suspense fallback={…}&gt;</code> shows something while it loads.</p>
<div data-example="lazy"></div>
<ul>
<li>Call <code>lazy</code> at the top level of a module, never inside a component (it would restart loading on every render).</li>
<li>The imported module must have a <code>default</code> export that is a component.</li>
<li>Place <code>&lt;Suspense&gt;</code> as close to the lazy part as makes sense, so the rest of the page stays visible.</li>
</ul>

<h2>9. Polymorphic components: the "as" prop</h2>
<p>A design-system <code>Button</code> sometimes needs to be a real link (<code>&lt;a href&gt;</code>) but look the same. An <code>as</code> prop chooses the element:</p>
<div data-example="polymorphic"></div>
<div class="warn">JSX treats lowercase names as HTML tags, so <code>&lt;as /&gt;</code> renders a literal <code>&lt;as&gt;</code> element. Copy it into a capitalised variable first: <code>const Tag = as;</code> then <code>&lt;Tag /&gt;</code>.</div>

<h2>10. Which pattern when?</h2>
<table>
<tr><th>Need</th><th>Pattern</th></tr>
<tr><td>Let callers put content in several places</td><td>children + slot props</td></tr>
<tr><td>Reuse stateful logic</td><td>Custom hook (World 9), or render props</td></tr>
<tr><td>A family of parts sharing state</td><td>Compound components + context</td></tr>
<tr><td>Something must escape its container</td><td>Portal</td></tr>
<tr><td>A crash must not blank the page</td><td>Error boundary</td></tr>
<tr><td>A heavy screen is rarely used</td><td>lazy + Suspense</td></tr>
<tr><td>Same look, different element</td><td><code>as</code> prop</td></tr>
</table>
`;
