import { createRun } from "#nexus/cli/operations/createRun.ts";
import type { Reporter, RunContext } from "#nexus/cli/index.ts";

export function createRunScope(
  reporter: Reporter,
  signal: AbortSignal = new AbortController().signal,
): RunContext {
  return {
    signal,
    reporter,
    run: createRun({ reporter, enableDebug() {} }),
  };
}
