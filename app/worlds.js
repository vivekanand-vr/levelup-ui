// Registry that every world file adds itself to with RQ.world({...}).
// The format is documented in docs/AUTHORING.md.
(function (root) {
  const WORLDS = [];
  root.RQ = {
    worlds: WORLDS,
    world(w) {
      WORLDS.push(w);
      WORLDS.sort((a, b) => a.id - b.id);
    },
  };
})(typeof window !== "undefined" ? window : globalThis);
