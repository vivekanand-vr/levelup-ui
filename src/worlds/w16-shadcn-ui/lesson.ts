export const lesson: string = `
<p><b>shadcn/ui</b> is one of the most popular ways to build React interfaces today, and it is not a component library you install. It is a collection of well-made components that you <b>copy into your project</b> and own: Tailwind for the looks, <b>Radix</b> primitives for the behaviour and accessibility.
This world builds ShopVerse screens from shadcn components, and teaches the four ideas underneath: <code>cn()</code>, variants, <code>asChild</code> and theming with CSS variables.</p>

<div class="info"><b>New libraries.</b> This world imports <code>clsx</code>, <code>tailwind-merge</code>, <code>class-variance-authority</code>, Radix (<code>@radix-ui/react-slot</code>, <code>-label</code>, <code>-dialog</code>, <code>-select</code>) and a set of <code>lucide-react</code> icons. They download the first time you open the world (about 150 KB). The sandbox includes about 40 common lucide icons, such as <code>Check</code>, <code>X</code>, <code>ChevronDown</code>, <code>Search</code>, <code>ShoppingCart</code>, <code>Moon</code> and <code>Sun</code>; using another one tells you which ones exist.</div>

<h2>1. Copy, don't install</h2>
<p>In a real project the shadcn CLI copies a component's source file into <code>components/ui/</code>. From then on it is your code: you read it, change it, add variants. There is no package to upgrade and no styling API to fight.</p>
<div data-example="cli"></div>
<p>The CLI cannot run inside this page, so every challenge here starts with the <code>components/ui/*</code> files already copied in, exactly as the CLI would leave them (shortened a little). A typical project looks like this:</p>
<div data-example="tree"></div>
<p>Imports use the <code>@/</code> alias for the project root: <code>import { Button } from "@/components/ui/button"</code>. The sandbox understands it, like Next.js and Vite projects set up by shadcn.</p>

<h2>2. cn(): mergeable class names</h2>
<p>Every shadcn component accepts a <code>className</code> that is merged <i>last</i> with its own classes. The merging is done by <code>cn</code>, a two-line helper in <code>lib/utils</code>: <code>clsx</code> turns conditions, objects and arrays into a string, and <code>tailwind-merge</code> removes classes that conflict with later ones (<code>px-2</code> loses to <code>px-4</code>):</p>
<div data-example="cn"></div>

<h2>3. Variants with cva</h2>
<p>A component's looks are described as <b>variants</b> with <code>cva</code> (class-variance-authority): base classes, then a table of classes for each value of each variant prop. <code>buttonVariants({ variant: "outline", size: "sm" })</code> returns the matching class string, which you can also put on a link or anything else:</p>
<div data-example="cva"></div>

<h2>4. asChild and Radix</h2>
<p>Some components need to render a different element: a link that looks like a button, or your own <code>Button</code> as a dialog's trigger. shadcn and Radix use the <b><code>asChild</code></b> pattern for this: Radix's <code>Slot</code> renders the single child and merges the parent's props, classes, handlers and ref into it.</p>
<div data-example="slot"></div>
<p>Radix also supplies the hard parts of interactive components: roles and aria attributes, keyboard handling, focus trapping and portals. shadcn's <code>Dialog</code> is Radix's dialog with classes:</p>
<div data-example="dialog"></div>
<div class="warn"><b>Portals and tests.</b> Dialogs, selects and popovers render at the end of <code>&lt;body&gt;</code>, outside your component's root element. In tests, find them with <code>screen</code> (the whole document) by role and name, not inside the <code>container</code> that <code>render</code> returns.</div>

<h2>5. Theming with CSS variables</h2>
<p>shadcn components never use raw colours like <code>bg-slate-900</code>. They use <b>semantic</b> colours (<code>bg-primary</code>, <code>text-muted-foreground</code>, <code>border-input</code>) defined as CSS variables in your global CSS, once for light mode (<code>:root</code>) and once for dark (<code>.dark</code>). Tailwind v4's <code>@theme inline</code> turns the variables into utility classes:</p>
<div data-example="theme"></div>
<ul>
<li>Change <code>--primary</code> once, and every primary button, focus ring and link follows.</li>
<li>Toggling the <code>dark</code> class on <code>&lt;html&gt;</code> switches every variable, so the whole app changes theme. The moon button above each preview does exactly that.</li>
<li>In the challenges, <code>App.jsx</code> imports <code>./globals.css</code>; the preview applies it to the page.</li>
</ul>

<h2>6. Forms</h2>
<p>shadcn's <code>Label</code>, <code>Input</code> and <code>Button</code> are styled elements; accessibility comes from wiring them correctly: <code>htmlFor</code> + <code>id</code> to name a field, <code>aria-invalid</code> to mark it wrong (shadcn's classes turn it red) and <code>aria-describedby</code> to point at the message. shadcn's own <code>Form</code> component wires all of this for you on top of react-hook-form and zod; this world does it by hand so you know what it generates.</p>

<div class="ts-note"><b>TypeScript.</b> shadcn's real files are <code>.tsx</code>. Props are the element's own props plus the variant props, which <code>VariantProps</code> derives from the <code>cva</code> table:
<div data-example="typed"></div></div>

<p class="text-sm">shadcn/ui is open source (MIT license) by <a href="https://ui.shadcn.com" target="_blank" rel="noreferrer">shadcn</a>. The component files in this world are adapted from it. Radix Primitives are MIT licensed by WorkOS.</p>
`;
