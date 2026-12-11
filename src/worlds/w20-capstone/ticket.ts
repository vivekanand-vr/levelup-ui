import type { Challenge, Difficulty, Files, Trap } from "../types";
import { SOLUTION, starter, type Stage } from "./project";

interface Ticket {
  stage: Stage;
  title: string;
  difficulty: Difficulty;
  /** "As a shopper, I can …" */
  story: string;
  /** Background for the developer: what is already there, which files to write. */
  context: string;
  /** What the tests check, as a checklist. HTML. */
  criteria: string[];
  entry: string;
  tests: string;
  hint: string[];
  note: string;
  traps: Trap[];
  explain?: string;
}

/** A capstone challenge: a ticket from the team. Its starter is the project as the previous ticket left it. */
export function ticket(t: Ticket): Challenge {
  return {
    id: `w20-0${t.stage}`,
    title: t.title,
    difficulty: t.difficulty,
    prompt: `<p class="ticket"><i>${t.story}</i></p>
${t.context}
<p><b>Acceptance criteria</b></p>
<ul>
${t.criteria.map((c) => `<li>${c}</li>`).join("\n")}
</ul>`,
    files: starter(t.stage),
    entry: t.entry,
    tests: t.tests,
    hint: t.hint,
    solutions: [{ label: "the ticket's files", files: SOLUTION[t.stage], note: t.note }],
    traps: t.traps,
    explain: t.explain,
  };
}

/**
 * A trap (a classic wrong answer): the whole ticket solved, except for one deliberate mistake in one file. Traps are
 * merged over the starter, whose other files are placeholders, so they must carry the rest of the solution too.
 */
export function broken(stage: Stage, path: string, from: string, to: string): Files {
  const code = SOLUTION[stage][path];
  if (!code.includes(from)) throw new Error(`The trap's text is not in ${path}: ${from}`);
  return { ...SOLUTION[stage], [path]: code.replace(from, to) };
}
