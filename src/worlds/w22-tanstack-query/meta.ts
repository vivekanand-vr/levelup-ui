import type { WorldMeta } from "../types";

export const meta: WorldMeta = {
  id: 22,
  title: "TanStack Query",
  icon: "refresh-cw",
  tagline: "Server state with TanStack Query: queries, keys, caching, mutations and invalidation, compared with useEffect fetching and RTK Query.",
  keywords: ["useQuery", "queryKey", "staleTime", "useMutation", "invalidateQueries", "QueryClientProvider"],
  libs: ["@tanstack/react-query"],
  // An optional world: it sits between World 13 and Redux Toolkit on the map without being part of the unlock chain
  order: 13.2,
  optional: true,
};
