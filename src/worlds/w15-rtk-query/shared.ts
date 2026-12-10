/** Code reused by several World 15 challenges. */

/** store.js: a store with the API slice's reducer and middleware. */
export const apiStore = `import { configureStore } from "@reduxjs/toolkit";
import { shopApi } from "./api";

export const makeStore = () =>
  configureStore({
    reducer: { [shopApi.reducerPath]: shopApi.reducer },
    // The middleware runs the requests and manages the cache: without it, nothing loads
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(shopApi.middleware),
  });
`;

/** The helper at the top of api.js: wraps a shopverse function in RTK Query's { data } / { error } result shape. */
export const fromShop = `// Turns a shopverse function into a queryFn: RTK Query expects { data } on success and { error } on failure.
const fromShop = (request) => async (arg) => {
  try {
    return { data: await request(arg) };
  } catch (e) {
    return { error: e.message };
  }
};`;

/** App.jsx wrapper: one store per mounted app. `body` is the JSX inside the Provider. */
export const withStore = (imports: string, components: string, body: string) => `import { useState } from "react";
import { Provider } from "react-redux";
import { makeStore } from "./store";
${imports}

${components}

export default function App() {
  const [store] = useState(makeStore);
  return (
    <Provider store={store}>
${body}
    </Provider>
  );
}
`;
