import type { Examples } from "../types";

export const examples: Examples = {
  shape: {
    code: `// A comment thread. Which one makes "add a reply to comment 7" easy?

// Nested: every change copies the whole path down to the comment
const nested = [{ id: 1, replies: [{ id: 7, replies: [] }] }];

// Flat: adding is [...comments, reply], and the tree is built while rendering
const flat = [
  { id: 1, parentId: null },
  { id: 7, parentId: 1 },
];`,
    norun: true,
  },
  pure: `// pageItems knows nothing about React, so you can check it in one line
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

function pageItems(count, page) {
  if (count <= 7) return range(1, count);
  if (page <= 4) return [...range(1, 5), "…", count];
  if (page >= count - 3) return [1, "…", ...range(count - 4, count)];
  return [1, "…", page - 1, page, page + 1, "…", count];
}

export default function App() {
  return (
    <ul className="space-y-1 p-4 font-mono">
      {[1, 5, 10, 18].map((page) => (
        <li key={page}>page {page}: {pageItems(20, page).join(" ")}</li>
      ))}
    </ul>
  );
}`,
  race: {
    code: `useEffect(() => {
  let ignore = false;
  search(query).then((results) => {
    if (!ignore) setResults(results);
  });
  return () => {
    ignore = true; // the query has changed: this answer is outdated
  };
}, [query]);`,
    norun: true,
  },
};
