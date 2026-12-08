import type { Challenge } from "../../types";
import { challenge as c01 } from "./01-usetoggle";
import { challenge as c02 } from "./02-break-no-rules";
import { challenge as c03 } from "./03-usecounter-with-limits";
import { challenge as c04 } from "./04-uselocalstorage";
import { challenge as c05 } from "./05-usedebounce";
import { challenge as c06 } from "./06-useproduct-loading-errors-and-races";
import { challenge as c07 } from "./07-usewindowsize";
import { challenge as c08 } from "./08-useprevious";
import { challenge as c09 } from "./09-click-outside-and-escape";
import { challenge as c10 } from "./10-boss-search-with-your-own-hooks";

export const challenges: Challenge[] = [c01, c02, c03, c04, c05, c06, c07, c08, c09, c10];
