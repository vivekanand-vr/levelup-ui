/**
 * EVERY world with ALL its content, loaded at once. The app must not import this (it would put the whole course into
 * the first download): it uses `index.ts` (the generated manifest) and `loadWorld`. This file is for the verifier,
 * the manifest generator and tests.
 *
 * Each world lives in its own folder (`wNN-topic/`) and default-exports a `World`.
 * To add a world: create the folder, import it below, then run `npm run build:worlds`.
 */
import { sortWorlds } from "./order";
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
import w20 from "./w20-capstone";
import w21 from "./w21-react-router";
import w22 from "./w22-tanstack-query";
import w23 from "./w23-zustand";
import w24 from "./w24-react-apis";
import w25 from "./w25-testing";
import w26 from "./w26-forms-zod";
import w27 from "./w27-advanced-redux";
import w28 from "./w28-nextjs-full-stack";
import w29 from "./w29-interview-junior";
import w30 from "./w30-interview-mid";
import w31 from "./w31-interview-senior";
import w32 from "./w32-interview-next";

export const ALL_WORLDS: World[] = sortWorlds([w00, w01, w02, w03, w04, w05, w06, w07, w08, w09, w10, w11, w12, w13, w14, w15, w16, w17, w18, w19, w20, w21, w22, w23, w24, w25, w26, w27, w28, w29, w30, w31, w32]);
