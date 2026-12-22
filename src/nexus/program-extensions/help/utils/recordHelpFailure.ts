import { join } from "@auaust/toolkit/array";

import type { HelpReading } from "#nexus/program-extensions/help/types";

/**
 * Records `error`, keeping the `kind` of a command out of its help.
 *
 * @confined
 */
export function recordHelpFailure(
  { path, program, failures }: HelpReading,
  kind: string,
  error: unknown,
): void {
  failures.push(
    new Error(
      `The ${kind} of '${join([program, ...path], " ")}' failed to load`,
      { cause: error },
    ),
  );
}
