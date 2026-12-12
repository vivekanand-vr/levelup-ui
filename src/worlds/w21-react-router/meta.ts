import type { WorldMeta } from "../types";

export const meta: WorldMeta = {
  id: 21,
  title: "React Router",
  icon: "signpost",
  tagline: "Client-side routing: routes, nested layouts, links, params, navigation, and loaders and actions with a data router.",
  keywords: ["createMemoryRouter", "Routes", "Link", "NavLink", "useParams", "useNavigate", "loader", "action"],
  libs: ["react-router-dom"],
  // An optional world: it sits between World 13 and Redux Toolkit on the map without being part of the unlock chain
  order: 13.1,
  optional: true,
};
