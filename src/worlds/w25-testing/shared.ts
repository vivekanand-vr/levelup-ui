/** Code reused by the World 25 challenges, where the learner writes the tests. */

/**
 * Helpers at the top of a challenge's tests. `suite(overrides)` runs the learner's test file, optionally with a broken
 * file; `passes` and `catches` turn the outcome into a readable message.
 */
export const grader = (file: string) => `
const suite = (overrides) => runSuite(${JSON.stringify(file)}, overrides);
function passes(r) {
  if (r.error) throw new Error("Your test file could not run: " + r.error);
  if (!r.results.length) throw new Error("There are no tests in ${file} yet");
  const bad = r.results.find((t) => !t.pass);
  if (bad) throw new Error('The code is correct, but your test "' + bad.name + '" fails: ' + bad.error);
}
async function catches(overrides, bug) {
  passes(await suite());
  const r = await suite(overrides);
  if (!r.error && !r.failed.length) throw new Error("Your tests still pass when " + bug);
}
`;
