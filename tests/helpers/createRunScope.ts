import { createRun } from "#nexus/cli/utils/createRun.ts";
import type { RunContext } from "#nexus/cli";
import type { Reporter } from "#nexus/reports";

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
