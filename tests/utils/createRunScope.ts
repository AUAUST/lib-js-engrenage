import type { Reporter, RunContext } from "@auaust/engrenage/future/nexus/cli";

export function createRunScope(
  reporter: Reporter,
  signal: AbortSignal = new AbortController().signal,
): RunContext {
  return {
    signal,
    reporter,
    run: {
      reporter,
      enableDebug() {},
    },
  };
}
