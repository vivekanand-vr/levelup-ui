import { defineWorld } from "../define";
import { meta } from "./meta";
import lesson from "./lesson.mdx";
import { examples } from "./examples";
import { challenges } from "./challenges";

/** World 20: the capstone. */
export default defineWorld({ ...meta, lesson, examples, challenges });
