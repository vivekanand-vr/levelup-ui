import { defineWorld } from "../define";
import { meta } from "./meta";
import { lesson } from "./lesson";
import { examples } from "./examples";
import { challenges } from "./challenges";

/** World 1: Tailwind CSS Essentials. */
export default defineWorld({ ...meta, lesson, examples, challenges });
