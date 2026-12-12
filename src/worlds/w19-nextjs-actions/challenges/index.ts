import type { Challenge } from "../../types";
import { challenge as c01 } from "./01-your-first-server-action";
import { challenge as c02 } from "./02-pending-state";
import { challenge as c03 } from "./03-validation-with-useactionstate";
import { challenge as c04 } from "./04-revalidate-after-a-mutation";
import { challenge as c05 } from "./05-redirect-after-checkout";
import { challenge as c06 } from "./06-optimistic-reviews";
import { challenge as c07 } from "./07-remove-with-a-bound-action";
import { challenge as c08 } from "./08-boss-checkout";

export const challenges: Challenge[] = [c01, c02, c03, c04, c05, c06, c07, c08];
