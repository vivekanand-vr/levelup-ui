export const lesson: string = `
<p>In World 8 you built the ShopVerse cart with context and <code>useReducer</code>. It works, but as an app grows, more and more state ends up in providers, every consumer re-renders when anything in the value changes, and the logic is spread over components.
<b>Redux</b> keeps that state in one <b>store</b>, outside React. <b>Redux Toolkit</b> (RTK) is the official, modern way to write Redux. This world moves the cart into a store, step by step.</p>

<div class="info"><b>New libraries.</b> This world imports <code>@reduxjs/toolkit</code> and <code>react-redux</code>. They are downloaded the first time you open a world that uses them, so the first preview or test run may take a moment.</div>

<h2>1. The idea: one store, actions, reducers</h2>
<ul>
<li>The <b>store</b> holds the app's state in one object, for example <code>{ cart: { items: [] }, ui: { theme: "light" } }</code>.</li>
<li>Nothing changes the state directly. Components <b>dispatch actions</b>, plain objects that describe what happened: <code>{ type: "cart/itemAdded", payload: product }</code>.</li>
<li><b>Reducers</b> compute the next state from the current one and the action, exactly like the reducers of World 8.</li>
<li>Components <b>subscribe</b> to the parts they need, and re-render only when those parts change.</li>
</ul>

<h2>2. Slices, the store and the hooks</h2>
<p>RTK groups a piece of state with its reducers in a <b>slice</b>. <code>createSlice</code> generates an action creator for each reducer, and <code>configureStore</code> combines slices into a store.
In React, <code>&lt;Provider&gt;</code> makes the store available, <code>useSelector</code> reads from it and <code>useDispatch</code> sends actions:</p>
<div data-example="counter"></div>
<p>Each reducer you write becomes an action creator with a type made from the slice name and the reducer name:</p>
<div data-example="actions"></div>
<div class="tip"><b>One store per app, created when it mounts.</b> <code>makeStore()</code> is a factory, and <code>useState(makeStore)</code> calls it once. Many apps simply write <code>export const store = configureStore(…)</code>, which also works, but a factory lets every test (and every server request in Next.js) start from a clean store. The challenges use the factory.</div>

<h2>3. Immer: "mutating" safely</h2>
<p>Redux state must never be mutated: React Redux finds changes by comparing references. <code>createSlice</code> runs your reducers through <b>Immer</b>, which hands you a <i>draft</i>. Change the draft as if it were mutable, and Immer produces a new, frozen state from your changes. The rules:</p>
<div data-example="immer"></div>
<div class="warn">Immer only works <b>inside</b> slice reducers. State you get from <code>useSelector</code> is frozen: <code>items.push(…)</code> in a component throws <i>Cannot add property, object is not extensible</i>. Dispatch an action instead.</div>

<h2>4. Selectors: derive, don't store</h2>
<p>Store the minimum (the cart lines) and <b>derive</b> everything else (count, total) with <b>selectors</b>, functions that take the whole state and return what a component needs. They keep components independent of the state's shape.</p>
<p>One trap: <code>useSelector</code> runs its selector after <b>every</b> action in the whole store and re-renders when the result is not <code>===</code> to the last one. A selector that builds a new object or array (<code>{ count, total }</code>, <code>items.filter(…)</code>) therefore re-renders its component on every action. Memoise those with <code>createSelector</code>, which recomputes only when its inputs change:</p>
<div data-example="selectors"></div>
<ul>
<li>Selectors returning numbers, strings or existing objects (<code>state.cart.items</code>) need no memoising.</li>
<li>Use the parts of the state the result depends on as inputs, never <code>(state) =&gt; state</code>: the whole state changes on every action.</li>
</ul>

<h2>5. Async logic: createAsyncThunk</h2>
<p>Reducers must be pure, so requests live in <b>thunks</b>. <code>createAsyncThunk</code> wraps an async function and dispatches <code>pending</code>, then <code>fulfilled</code> (with the return value) or <code>rejected</code> (if it throws). The slice handles them in <code>extraReducers</code>:</p>
<div data-example="thunk"></div>
<ul>
<li>The thunk's function receives the argument and a <code>thunkAPI</code> with <code>getState</code>, <code>dispatch</code> and <code>rejectWithValue</code>.</li>
<li><code>action.meta.arg</code> is the argument in all three actions; <code>action.error.message</code> is the error of a rejected one.</li>
<li>Always handle <code>rejected</code>: otherwise a failed request leaves the status at <code>"loading"</code> forever.</li>
<li>Any slice can react to a thunk, so the cart can empty itself on <code>checkout.fulfilled</code> while the order slice stores the order id.</li>
</ul>
<div class="info"><b>Fetching lots of server data?</b> Loading flags, caching and refetching add up fast. World 15 shows RTK Query, which writes all of that for you.</div>

<h2>6. Normalised data: createEntityAdapter</h2>
<p>For collections, store each item once, by id: <code>{ ids: [1, 2], entities: { 1: {…}, 2: {…} } }</code>. Finding or updating one product is then a lookup instead of a search. <code>createEntityAdapter</code> writes the reducers and selectors for that shape:</p>
<div data-example="entities"></div>

<h2>7. Redux or Context?</h2>
<table>
<tr><th></th><th>Context + useReducer</th><th>Redux Toolkit</th></tr>
<tr><td>Good for</td><td>Small or rarely changing values: theme, signed-in user, a form wizard</td><td>Large, often-changing state shared by many components: carts, catalogues, editors</td></tr>
<tr><td>Re-renders</td><td>Every consumer, whenever the value changes</td><td>Only components whose selected value changed</td></tr>
<tr><td>Async logic</td><td>In components or the provider</td><td>Thunks, outside React</td></tr>
<tr><td>Tooling</td><td>React DevTools</td><td>Redux DevTools: every action, time-travel</td></tr>
<tr><td>Cost</td><td>Built in</td><td>Two libraries and some structure</td></tr>
</table>
<p>Context is a way to <i>pass</i> a value down; it is not a state manager. Start with local state and context, and reach for Redux when shared state becomes hard to follow.</p>

<div class="ts-note"><b>TypeScript.</b> Infer the types from the store instead of writing them: <code>RootState</code> from <code>getState</code>, <code>AppDispatch</code> from <code>dispatch</code>. Then create typed hooks once with <code>.withTypes</code>, and type action payloads with <code>PayloadAction&lt;T&gt;</code>:
<div data-example="typed"></div>
<code>useAppDispatch</code> matters for thunks: the plain <code>Dispatch</code> type only accepts plain actions.</div>

<div class="info"><b>Going further.</b> World 27 (optional) covers the rest of the toolkit: <code>prepare</code> callbacks, matchers such as <code>isPending</code>, listener middleware for side effects, thunk <code>condition</code>s, code-split reducers, and more of RTK Query. The <a href="#/handbook/redux-architecture">Handbook</a> covers how to organise a large Redux app.</div>

<h2>8. Testing a store</h2>
<p>Slices are plain functions, so reducers and selectors can be tested without React. For components, give each test its own store, started from exactly the state it needs:</p>
<div data-example="testing"></div>
`;
