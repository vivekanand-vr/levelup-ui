import type { Examples } from "../types";

export const examples: Examples = {
  before: {
    code: `// World 6: every component does all of this itself
function Categories() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  useEffect(() => {
    let ignore = false;
    fetchCategories()
      .then((d) => { if (!ignore) setData(d); })
      .catch((e) => { if (!ignore) setError(e); });
    return () => { ignore = true; };
  }, []);
  // …and a second component asking for the same data sends a second request
}

// TanStack Query: one call, cached and shared
function Categories() {
  const { data, error, isPending } = useQuery({ queryKey: ["categories"], queryFn: fetchCategories });
}`,
    norun: true,
  },
  setup: `import { useState } from "react";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { fetchCategories } from "shopverse";

function Categories() {
  // queryKey: what this data is (its address in the cache). queryFn: how to get it (must return a promise).
  const { data, isPending, isFetching, isError, error } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
  });

  if (isPending) return <p className="text-slate-500">Loading…</p>;
  if (isError) return <p role="alert" className="text-red-600">{error.message}</p>;
  return (
    <div className="space-y-2">
      <p className="text-sm text-slate-500">{isFetching ? "Refreshing…" : "Up to date"}</p>
      <ul className="list-disc pl-5">
        {data.map((c) => <li key={c}>{c}</li>)}
      </ul>
    </div>
  );
}

export default function App() {
  // The client is the cache. Create it once, inside the component (not at module level):
  // each mounted App gets its own. retry: false reports errors at once instead of retrying 3 times.
  const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: false } } }));
  return (
    <QueryClientProvider client={client}>
      <div className="p-6"><Categories /></div>
    </QueryClientProvider>
  );
}`,
  keys: {
    code: `// The key is the dependency list of the query: everything the function reads goes in it
useQuery({
  queryKey: ["products", { category, sort }],   // same value → same cache entry, anywhere in the app
  queryFn: () => fetchProducts({ category, sort }),
});

// Keys are hierarchical: invalidation and cache updates match by PREFIX
queryClient.invalidateQueries({ queryKey: ["products"] });              // every products query
queryClient.invalidateQueries({ queryKey: ["products", { category }] }); // just that one (and anything below it)`,
    norun: true,
  },
  stale: {
    code: `useQuery({
  queryKey: ["product", id],
  queryFn: () => fetchProduct(id),
  staleTime: 60 * 1000, // fresh for a minute: used again without any request
  gcTime: 10 * 60 * 1000, // unused for 10 minutes: thrown away (the default is 5)
});

// Defaults for every query of a client
new QueryClient({ defaultOptions: { queries: { staleTime: 30 * 1000 } } });`,
    norun: true,
  },
  enabled: {
    code: `// Not yet: wait for a choice (a disabled query is pending, but not fetching)
const { data, isLoading } = useQuery({
  queryKey: ["products", category],
  queryFn: () => fetchProducts({ category }),
  enabled: Boolean(category),
});

// Dependent queries: the second waits for the first one's data
const user = useQuery({ queryKey: ["user"], queryFn: fetchUser });
const orders = useQuery({
  queryKey: ["orders", user.data?.id],
  queryFn: () => fetchOrdersOf(user.data.id),
  enabled: Boolean(user.data),
});`,
    norun: true,
  },
  paging: {
    code: `// Pages: each page is its own query; keepPreviousData fills the gap between two keys
const { data, isPlaceholderData } = useQuery({
  queryKey: ["products", { page }],
  queryFn: () => fetchProducts({ page, pageSize: 6 }),
  placeholderData: keepPreviousData,
});

// "Load more": ONE query made of several pages
const { data, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
  queryKey: ["feed"],
  queryFn: ({ pageParam }) => fetchProducts({ page: pageParam, pageSize: 8 }),
  initialPageParam: 1,
  getNextPageParam: (last) => (last.page * last.pageSize < last.total ? last.page + 1 : undefined),
});
const items = data?.pages.flatMap((page) => page.items) ?? [];`,
    norun: true,
  },
  mutation: `import { useState } from "react";
import { QueryClient, QueryClientProvider, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addReview, fetchReviews } from "shopverse";

function Reviews() {
  const queryClient = useQueryClient();
  const reviews = useQuery({ queryKey: ["reviews", 1], queryFn: () => fetchReviews(1) });
  const [text, setText] = useState("");

  const post = useMutation({
    mutationFn: (review) => addReview(1, review),
    // After a successful post the cached list is out of date: refetch it.
    // The returned promise keeps isPending true until the list is fresh.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["reviews", 1] }),
  });

  return (
    <div className="space-y-3 p-6">
      <ul className="list-disc pl-5">
        {(reviews.data ?? []).map((r) => <li key={r.id}>{r.author}: {r.text}</li>)}
      </ul>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          post.mutate({ author: "You", rating: 5, text }, { onSuccess: () => setText("") });
        }}
        className="flex gap-2"
      >
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Your review" className="rounded border border-slate-300 px-2 py-1" />
        <button disabled={post.isPending} className="rounded bg-blue-600 px-3 py-1 text-white disabled:opacity-50">
          {post.isPending ? "Posting…" : "Post"}
        </button>
      </form>
      {post.isError && <p role="alert" className="text-red-600">{post.error.message}</p>}
    </div>
  );
}

export default function App() {
  const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: false } } }));
  return <QueryClientProvider client={client}><Reviews /></QueryClientProvider>;
}`,
  optimistic: {
    code: `const queryKey = ["reviews", productId];

useMutation({
  mutationFn: (review) => addReview(productId, review),
  onMutate: async (review) => {
    await queryClient.cancelQueries({ queryKey });        // a running refetch would overwrite the guess
    const previous = queryClient.getQueryData(queryKey);   // snapshot
    queryClient.setQueryData(queryKey, (old = []) => [...old, { id: "pending", ...review }]);
    return { previous };                                   // → context
  },
  onError: (error, review, context) => {
    queryClient.setQueryData(queryKey, context.previous);  // roll back
  },
  onSettled: () => queryClient.invalidateQueries({ queryKey }), // success or failure: trust the server
});`,
    norun: true,
  },
  typed: {
    code: `type Product = { id: number; name: string; price: number };

// useQuery<Data, Error>: data is Product | undefined, error is Error | null
const { data } = useQuery<Product, Error>({
  queryKey: ["product", id],
  queryFn: () => fetchProduct(id),
});

// A typed hook is the usual unit of reuse
function useProduct(id: number) {
  return useQuery({ queryKey: ["product", id], queryFn: (): Promise<Product> => fetchProduct(id) });
}`,
    ts: true,
    norun: true,
  },
};
