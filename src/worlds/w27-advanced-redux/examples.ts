import type { Examples } from "../types";

const code = (source: string, file = "store.js") => ({ code: source, file, norun: true });

export const examples: Examples = {
  prepare: code(`const reviewsSlice = createSlice({
  name: "reviews",
  initialState: [],
  reducers: {
    reviewAdded: {
      reducer(state, action) {
        state.push(action.payload);
      },
      // Runs in reviewAdded(author, text), before the action is dispatched
      prepare(author, text) {
        return { payload: { id: nanoid(), date: new Date().toISOString(), author, text } };
      },
    },
  },
});

dispatch(reviewAdded("Emma", "Great sound"));`, "reviewsSlice.js"),
  matchers: code(`extraReducers: (builder) => {
  builder
    .addCase(loggedOut, () => initialState)
    .addMatcher(isPending(loadProducts, loadOrders), (state) => {
      state.loading = true;
    })
    .addMatcher(isRejected, (state, action) => {
      state.error = action.error.message;
    });
}`, "statusSlice.js"),
  listener: code(`export const listener = createListenerMiddleware();

listener.startListening({
  matcher: isAnyOf(itemAdded, itemRemoved),
  effect: async (action, { getState, cancelActiveListeners, delay }) => {
    cancelActiveListeners();   // a newer change replaces this one
    await delay(1000);         // wait until it has been quiet for a second
    await saveCart(getState().cart.items);
  },
});

export const store = configureStore({
  reducer: { cart: cartReducer },
  middleware: (getDefault) => getDefault().prepend(listener.middleware),
});`),
  condition: code(`export const loadProduct = createAsyncThunk(
  "products/load",
  (id) => fetchProduct(id),
  {
    condition: (id, { getState }) => {
      const entry = getState().products.byId[id];
      return !entry || entry.status === "failed";   // already here or on its way: skip
    },
  },
);`, "productsSlice.js"),
  abort: code(`useEffect(() => {
  const request = dispatch(search(query));
  return () => request.abort();   // the query changed, or the component is gone
}, [query, dispatch]);

// With fetch, pass the signal on, so that the browser stops the download as well
export const search = createAsyncThunk("search/run", async (query, { signal }) => {
  const res = await fetch("/api/search?q=" + encodeURIComponent(query), { signal });
  if (!res.ok) throw new Error("Search failed");
  return res.json();
});`, "Search.jsx"),
  combineSlices: code(`// reducer.js: only what every page needs
export const rootReducer = combineSlices(cartSlice, authSlice);

// wishlistSlice.js: loaded together with the wish list page
const wishlistSlice = createSlice({
  name: "wishlist",
  initialState: [],
  reducers: { /* … */ },
  selectors: { selectWishlist: (state) => state },
});
const injected = wishlistSlice.injectInto(rootReducer);
export const { selectWishlist } = injected.selectors;`, "wishlistSlice.js"),
  inject: code(`// api.js
export const api = createApi({
  baseQuery: fetchBaseQuery({ baseUrl: "/api" }),
  tagTypes: ["Product"],
  endpoints: () => ({}),
});

// features/products/productsApi.js
const productsApi = api.injectEndpoints({
  endpoints: (build) => ({
    getProducts: build.query({
      query: () => "products",
      transformResponse: (response) => response.items,
      providesTags: ["Product"],
    }),
  }),
});
export const { useGetProductsQuery } = productsApi;

// ProductName.jsx: re-renders only when this product changes
const { product } = useGetProductsQuery(undefined, {
  selectFromResult: ({ data }) => ({ product: data?.find((p) => p.id === id) }),
});`, "productsApi.js"),
  infinite: code(`getProducts: build.infiniteQuery({
  infiniteQueryOptions: {
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages, lastPageParam) => (lastPage.hasMore ? lastPageParam + 1 : undefined),
  },
  query: ({ queryArg: category, pageParam }) => ({ url: "products", params: { category, page: pageParam } }),
}),

const { data, hasNextPage, fetchNextPage, isFetchingNextPage } = useGetProductsInfiniteQuery("Audio");
const products = data?.pages.flatMap((page) => page.items) ?? [];`, "productsApi.js"),
};
