import { defineWorld } from "../define";
import { meta } from "./meta";
import { lesson } from "./lesson";
import { examples } from "./examples";
import { challenges } from "./challenges";

/** Interview track, senior rounds. Questions 52 to 66 of docs/INTERVIEW-QUESTIONS.md. */
export default defineWorld({ ...meta, lesson, examples, challenges });
