import { defineWorld } from "../define";
import { meta } from "./meta";
import { lesson } from "./lesson";
import { examples } from "./examples";
import { challenges } from "./challenges";

/** Interview track, mid-level rounds. Questions 21 to 51 of docs/INTERVIEW-QUESTIONS.md. */
export default defineWorld({ ...meta, lesson, examples, challenges });
