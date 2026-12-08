import type { Challenge } from "../../types";
import { challenge as c01 } from "./01-reset-with-a-key";
import { challenge as c02 } from "./02-move-state-down";
import { challenge as c03 } from "./03-pass-children-instead";
import { challenge as c04 } from "./04-react-memo";
import { challenge as c05 } from "./05-usecallback-for-memoized-children";
import { challenge as c06 } from "./06-usememo-for-an-expensive-sort";
import { challenge as c07 } from "./07-same-position-same-state";
import { challenge as c08 } from "./08-split-the-context";
import { challenge as c09 } from "./09-boss-tune-the-catalog-page";

export const challenges: Challenge[] = [c01, c02, c03, c04, c05, c06, c07, c08, c09];
