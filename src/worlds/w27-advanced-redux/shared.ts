/** Code reused by the World 27 challenges. */

/** App.jsx: one store per mounted app. `body` is the JSX inside the Provider. */
export const withStore = (imports: string, body: string, before = "") => `import { useState } from "react";
import { Provider } from "react-redux";
import { makeStore } from "./store";
${imports}
${before}
export default function App() {
  const [store] = useState(makeStore);
  return (
    <Provider store={store}>
${body}
    </Provider>
  );
}
`;

/** api.js: an empty API slice with a custom base query. Endpoints are injected by the features. */
export const apiFile = `import { createApi } from "@reduxjs/toolkit/query/react";
import { fetchProducts, fetchReviews } from "shopverse";

const server = { fetchProducts, fetchReviews };

// The one place that knows how to talk to the server. An endpoint's query() returns { call, arg }.
const shopBaseQuery = async ({ call, arg }) => {
  try {
    return { data: await server[call](arg) };
  } catch (e) {
    return { error: { message: e.message } };
  }
};

// No endpoints yet: each feature injects its own
export const shopApi = createApi({
  reducerPath: "shopApi",
  baseQuery: shopBaseQuery,
  endpoints: () => ({}),
});
`;

export const apiStore = `import { configureStore } from "@reduxjs/toolkit";
import { shopApi } from "./api";

export const makeStore = () =>
  configureStore({
    reducer: { [shopApi.reducerPath]: shopApi.reducer },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(shopApi.middleware),
  });
`;
