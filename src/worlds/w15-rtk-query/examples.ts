import type { Examples } from "../types";

export const examples: Examples = {
  before: {
    code: `// World 6: every component that needs products does all of this itself
function AudioDeals() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState(null);
  useEffect(() => {
    let ignore = false;
    fetchProducts({ category: "Audio" })
      .then((r) => { if (!ignore) setItems(r.items); })
      .catch((e) => { if (!ignore) setError(e.message); });
    return () => { ignore = true; };
  }, []);
  // …and a second component asking for the same data sends a second request
}

// RTK Query: one line, cached and shared
function AudioDeals() {
  const { data, isLoading, error } = useGetProductsQuery({ category: "Audio" });
}`,
    norun: true,
  },
  firstApi: `import { useState } from "react";
import { configureStore } from "@reduxjs/toolkit";
import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";
import { Provider } from "react-redux";
import { fetchProducts } from "shopverse";

// 1. The API slice: one endpoint per kind of request
const shopApi = createApi({
  reducerPath: "shopApi",
  baseQuery: fakeBaseQuery(), // shopverse is a module, not a URL: each endpoint brings a queryFn
  endpoints: (build) => ({
    getProducts: build.query({
      queryFn: async (arg) => {
        try {
          return { data: await fetchProducts(arg) };
        } catch (e) {
          return { error: e.message };
        }
      },
    }),
  }),
});
const { useGetProductsQuery } = shopApi; // generated from the endpoint's name

// 2. Its reducer and middleware go into the store
const makeStore = () =>
  configureStore({
    reducer: { [shopApi.reducerPath]: shopApi.reducer },
    middleware: (getDefault) => getDefault().concat(shopApi.middleware),
  });

// 3. Components call the hook. Both of these share ONE request.
function AudioCount() {
  const { data } = useGetProductsQuery({ category: "Audio" });
  return <p className="font-semibold">{data ? data.total + " audio products" : "Counting…"}</p>;
}

function AudioList() {
  const { data, isLoading, isError, error } = useGetProductsQuery({ category: "Audio" });
  if (isLoading) return <p className="text-slate-500">Loading…</p>;
  if (isError) return <p role="alert" className="text-red-600">{error}</p>;
  return (
    <ul className="list-disc pl-5">
      {data.items.map((p) => <li key={p.id}>{p.name}</li>)}
    </ul>
  );
}

export default function App() {
  const [store] = useState(makeStore);
  return (
    <Provider store={store}>
      <div className="space-y-2 p-6">
        <AudioCount />
        <AudioList />
      </div>
    </Provider>
  );
}`,
  fetchBase: {
    code: `// Against a real HTTP API, the base query does the fetching and endpoints just describe the request
const api = createApi({
  baseQuery: fetchBaseQuery({ baseUrl: "https://api.example.com/" }),
  endpoints: (build) => ({
    getProduct: build.query({ query: (id) => "products/" + id }),               // GET /products/7
    addReview: build.mutation({
      query: (review) => ({ url: "reviews", method: "POST", body: review }),   // POST /reviews
    }),
  }),
});`,
    norun: true,
  },
  flags: {
    code: `const {
  data,         // the last successful result (kept while a new argument loads)
  currentData,  // the result for THIS argument only
  error,        // what the queryFn returned as { error }
  isLoading,    // first request, no data at all yet
  isFetching,   // any request is running, including refetches
  isSuccess,    // the latest request succeeded
  isError,      // the latest request failed
  refetch,      // ask again now
} = useGetProductQuery(id, {
  skip: !id,                       // don't run at all (yet)
  pollingInterval: 5000,           // refetch every 5 s while mounted
  refetchOnMountOrArgChange: 30,   // refetch on mount if the data is older than 30 s
});`,
    norun: true,
  },
  reviews: `import { useState } from "react";
import { configureStore } from "@reduxjs/toolkit";
import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";
import { Provider } from "react-redux";
import { addReview, fetchReviews } from "shopverse";

const fromShop = (request) => async (arg) => {
  try {
    return { data: await request(arg) };
  } catch (e) {
    return { error: e.message };
  }
};

const shopApi = createApi({
  reducerPath: "shopApi",
  baseQuery: fakeBaseQuery(),
  tagTypes: ["Review"],
  endpoints: (build) => ({
    getReviews: build.query({
      queryFn: fromShop(fetchReviews),
      providesTags: (result, error, productId) => [{ type: "Review", id: productId }],
    }),
    addReview: build.mutation({
      queryFn: fromShop(({ productId, ...review }) => addReview(productId, review)),
      invalidatesTags: (result, error, { productId }) => [{ type: "Review", id: productId }],
    }),
  }),
});
const { useGetReviewsQuery, useAddReviewMutation } = shopApi;

function Reviews({ productId }) {
  const { data = [], isFetching } = useGetReviewsQuery(productId);
  const [add, { isLoading }] = useAddReviewMutation();
  const [text, setText] = useState("");

  async function submit(e) {
    e.preventDefault();
    await add({ productId, author: "You", rating: 5, text });
    setText(""); // the tag refetches the list by itself
  }

  return (
    <div className="space-y-3 p-6">
      <ul className={"space-y-1 " + (isFetching ? "opacity-60" : "")}>
        {data.map((r) => <li key={r.id}><b>{r.author}</b>: {r.text}</li>)}
      </ul>
      <form onSubmit={submit} className="flex gap-2">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a review" className="flex-1 rounded border border-slate-300 px-2 py-1" />
        <button disabled={isLoading} className="rounded bg-blue-600 px-3 py-1 text-sm text-white">{isLoading ? "Posting…" : "Post"}</button>
      </form>
    </div>
  );
}

export default function App() {
  const [store] = useState(() =>
    configureStore({
      reducer: { [shopApi.reducerPath]: shopApi.reducer },
      middleware: (getDefault) => getDefault().concat(shopApi.middleware),
    }),
  );
  return (
    <Provider store={store}>
      <Reviews productId={1} />
    </Provider>
  );
}`,
  optimistic: {
    code: `addReview: build.mutation({
  queryFn: fromShop(({ productId, ...review }) => addReview(productId, review)),
  async onQueryStarted({ productId, ...review }, { dispatch, queryFulfilled }) {
    // 1. change the cached list now (an Immer recipe, like a slice reducer)
    const patch = dispatch(
      shopApi.util.updateQueryData("getReviews", productId, (draft) => {
        draft.push({ id: "temp", productId, ...review });
      }),
    );
    try {
      await queryFulfilled;   // 2. wait for the server
    } catch {
      patch.undo();           // 3. it said no: roll back
    }
  },
}),`,
    norun: true,
  },
  typed: {
    code: `type Product = { id: number; name: string; price: number };

export const shopApi = createApi({
  reducerPath: "shopApi",
  baseQuery: fakeBaseQuery<string>(),        // the type of { error }
  endpoints: (build) => ({
    // build.query<Result, Argument>, build.mutation<Result, Argument>
    getProduct: build.query<Product, number>({
      queryFn: async (id) => {
        try {
          return { data: (await fetchProduct(id)) as Product };
        } catch (e) {
          return { error: e instanceof Error ? e.message : "Request failed" };
        }
      },
    }),
  }),
});

// The hooks are fully typed: data is Product | undefined, the argument must be a number
const { data } = shopApi.useGetProductQuery(7);`,
    ts: true,
    norun: true,
  },
};
