import { findRunContext } from "#nexus/cli/operations/findRunContext.ts";
import type { RunContext } from "#nexus/cli/types/RunContext.ts";

/**
 * The context of the program run the caller runs within.
 *
 * @throws {Error} When called outside any program run.
 */
export function getRunContext(): RunContext {
  const context = findRunContext();

  if (context === undefined) {
    throw new Error("Commands run only within runProgram");
  }

  return context;
}
