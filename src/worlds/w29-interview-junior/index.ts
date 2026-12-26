import { defineWorld } from "../define";
import { meta } from "./meta";
import { lesson } from "./lesson";
import { examples } from "./examples";
import { challenges } from "./challenges";

/** Interview track, junior rounds. Questions 1 to 20 of docs/INTERVIEW-QUESTIONS.md. */
export default defineWorld({ ...meta, lesson, examples, challenges });
