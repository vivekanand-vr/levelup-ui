import type { Examples } from "../types";

export const examples: Examples = {
  order: {
    code: `// 1. Hard-code the markup, so the shape is right
// 2. Move the data into an array or props
// 3. Add the state: as little as possible, everything else is calculated
// 4. Handle the empty, first, last and failing cases
// 5. Style it with whatever time is left`,
    norun: true,
  },
  derived: `import { useState } from "react";

export default function App() {
  const [votes, setVotes] = useState([3, 1]);
  const total = votes[0] + votes[1];              // calculated, not state
  const share = total ? (votes[0] / total) * 100 : 0;

  return (
    <div className="space-y-2 p-4">
      <button onClick={() => setVotes([votes[0] + 1, votes[1]])}>Tea ({votes[0]})</button>{" "}
      <button onClick={() => setVotes([votes[0], votes[1] + 1])}>Coffee ({votes[1]})</button>
      <p>Tea has {Math.round(share)}%</p>
    </div>
  );
}`,
};
