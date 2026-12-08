export const lesson: string = `
<p>A <code>ProductCard</code> that always shows the same phone isn't much use. <b>Props</b> let the parent decide what a component shows, so one component can render every product in the store.</p>

<h2>1. Props are function arguments</h2>
<div data-example="basic"></div>
<ul>
<li>You pass props like HTML attributes: <code>&lt;Greeting name="Aarav" /&gt;</code>.</li>
<li>React collects them into <b>one object</b> and passes it as the component's first argument: <code>{ name: "Aarav" }</code>.</li>
<li>Strings go in quotes; everything else goes in braces: <code>price={699}</code>, <code>inStock={true}</code>, <code>tags={["new"]}</code>, <code>product={product}</code>.</li>
<li>A prop with no value is <code>true</code>: <code>&lt;Button disabled /&gt;</code>.</li>
</ul>

<h2>2. Destructuring and default values</h2>
<p>Instead of writing <code>props.name</code> everywhere, unpack the object in the parameter list. Defaults work just like in normal JavaScript functions:</p>
<div data-example="defaults"></div>
<div class="tip">A default is used only when the prop is <code>undefined</code> (missing). Passing <code>null</code> or <code>0</code> does <b>not</b> trigger the default.</div>

<h2>3. children: content between the tags</h2>
<p>Whatever you put between a component's opening and closing tags arrives as the special prop <code>children</code>. This is how you build wrappers like cards, modals and layouts.</p>
<div data-example="children"></div>

<h2>4. Passing functions: callbacks</h2>
<p>Props can be functions. The parent passes a function, and the child calls it when something happens. This is how a child tells its parent about events.</p>
<div data-example="callbacks"></div>
<div class="warn"><b>Pass the function, don't call it.</b> <code>onClick={onAdd}</code> or <code>onClick={() =&gt; onAdd(id)}</code> are right. <code>onClick={onAdd(id)}</code> calls <code>onAdd</code> immediately while rendering, and passes its result (usually <code>undefined</code>) as the click handler.</div>
<p>By convention, event props are named <code>onSomething</code> (<code>onAdd</code>, <code>onSelect</code>), and the functions that handle them <code>handleSomething</code>.</p>

<h2>5. Spreading props</h2>
<p>When a component wraps a native element, you can forward all the remaining props to it with the spread syntax. Then callers can use any normal attribute (<code>type</code>, <code>placeholder</code>, <code>disabled</code>, <code>onChange</code>) without you listing each one.</p>
<div data-example="spread"></div>
<p><code>{ label, ...rest }</code> takes <code>label</code> out and puts every other prop in <code>rest</code>; <code>{...rest}</code> then passes them all to the <code>&lt;input&gt;</code>.</p>

<h2>6. Variants: styling from props</h2>
<p>A prop can choose between styles. Map each value to a <b>complete</b> set of Tailwind classes (World 1 explained why the names must be complete):</p>
<div data-example="variants"></div>

<h2>7. Props are read-only</h2>
<p>A component must never change its props. They belong to the parent; changing them breaks React's assumption that the same props give the same output, and leads to bugs that are hard to track. If you need a different value, compute a <b>new</b> one:</p>
<div data-example="readonly"></div>
<p>When a value has to change over time (a counter, a form input), that's <b>state</b>, which arrives in World 4.</p>

<h2>8. Composition</h2>
<p>Big screens are small components put together. Besides <code>children</code>, any prop can hold JSX, which lets a layout have several "slots":</p>
<div data-example="slots"></div>

<h2>9. Passing data down several levels</h2>
<p>Data flows <b>one way</b>: from parents down to children. If a deeply nested component needs a value, every component in between has to pass it along. That's called <b>prop drilling</b>. It's fine for two or three levels; World 8 introduces Context for data many components need.</p>

<div class="info"><code>key</code> (World 3) and <code>ref</code> look like props but are special: React uses <code>key</code> itself, and it is <b>not</b> passed to your component. If the component needs the id too, pass it again as a normal prop.</div>

<div class="ts-note">
<p>Describe the props with a <code>type</code> (or <code>interface</code>) and annotate the destructured parameter:</p>
<p><code>type PriceProps = { amount: number; currency?: string };</code><br><code>function Price({ amount, currency = "$" }: PriceProps)</code></p>
<p>A <code>?</code> marks a prop as optional. Use <code>React.ReactNode</code> for <code>children</code> or any JSX slot, and a function type for callbacks: <code>onAdd: (id: number) =&gt; void</code>.</p>
<p>To accept every attribute of a native element, extend its props: <code>type InputProps = React.ComponentProps&lt;"input"&gt; &amp; { label: string };</code></p>
</div>
<div data-example="tsProps"></div>
`;
