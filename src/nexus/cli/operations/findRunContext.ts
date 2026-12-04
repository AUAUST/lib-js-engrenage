import { runContext } from "#nexus/cli/operations/runContext.ts";
import type { RunContext } from "#nexus/cli/types/RunContext.ts";

/**
 * The context of the program run the caller runs within, or `undefined`
 * outside any run.
 */
export function findRunContext(): RunContext | undefined {
  return runContext.getStore();
}
