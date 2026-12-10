/**
 * The world registry. Each world lives in its own folder (`wNN-topic/`) and default-exports a `World`.
 * To add a world: create the folder, then import it below. Order here does not matter; worlds are sorted by id.
 */
import type { World } from "./types";
import w00 from "./w00-hello";
import w01 from "./w01-tailwind";
import w02 from "./w02-props";
import w03 from "./w03-lists";
import w04 from "./w04-state";
import w05 from "./w05-forms";
import w06 from "./w06-effects";
import w07 from "./w07-refs";
import w08 from "./w08-context";
import w09 from "./w09-hooks";
import w10 from "./w10-performance";
import w11 from "./w11-patterns";
import w12 from "./w12-react19";
import w13 from "./w13-boss";
import w14 from "./w14-redux-toolkit";
import w15 from "./w15-rtk-query";
import w16 from "./w16-shadcn-ui";
import w17 from "./w17-nextjs-routing";
import w18 from "./w18-nextjs-data";
import w19 from "./w19-nextjs-actions";

export const WORLDS: World[] = [w00, w01, w02, w03, w04, w05, w06, w07, w08, w09, w10, w11, w12, w13, w14, w15, w16, w17, w18, w19].sort((a, b) => a.id - b.id);

export type { World, Challenge, Files, Difficulty, Solution, Trap, ExampleSpec, Examples, WorldMeta } from "./types";
export type { LibraryName } from "../sandbox/libraries";
