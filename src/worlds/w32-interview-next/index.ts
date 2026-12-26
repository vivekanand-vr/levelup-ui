import { defineWorld } from "../define";
import { meta } from "./meta";
import { lesson } from "./lesson";
import { examples } from "./examples";
import { challenges } from "./challenges";

/** Interview track: our own Next.js versions of six questions. No company has been reported asking them, so they carry no company names. */
export default defineWorld({ ...meta, lesson, examples, challenges });
