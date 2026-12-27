import { join } from "@auaust/toolkit/array";

/**
 * The warning naming the tests environment's instances `engrenage typecheck`
 * skips, as `resolveTscArguments` describes them, whose types nothing else
 * checks; none when it skips none.
 */
export function describeUncheckedTests(
  skippedTests: readonly string[],
): string | undefined {
  return skippedTests.length === 0
    ? undefined
    : `Test files not type-checked, and no other check types them: ${join(skippedTests, ", ")}`;
}
