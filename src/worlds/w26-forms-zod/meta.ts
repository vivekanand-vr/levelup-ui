import type { WorldMeta } from "../types";

export const meta: WorldMeta = {
  id: 26,
  title: "React Hook Form & Zod",
  icon: "file-check",
  tagline: "Big forms without the pain: register, validation, schemas shared with the server, dynamic lists of fields and errors from the server.",
  keywords: ["useForm", "register", "handleSubmit", "zod", "zodResolver", "useFieldArray", "setError"],
  libs: ["react-hook-form", "zod", "@hookform/resolvers"],
  // Optional: between the boss projects and Redux Toolkit on the map, outside the unlock chain
  order: 13.5,
  optional: true,
};
