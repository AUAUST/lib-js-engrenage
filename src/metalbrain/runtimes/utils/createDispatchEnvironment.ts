import { entries, record } from "@auaust/toolkit/object";

import type { AgentRuntime } from "#metalbrain/runtimes/ports";

/**
 * The environment of a headless agent run: the caller's, without the session
 * variables of any of `runtimes` or what `removeHostEnvironment` removes, which
 * would leak into the run.
 */
export function createDispatchEnvironment(
  environment: NodeJS.ProcessEnv,
  runtimes: readonly Pick<AgentRuntime, "variables">[],
  removeHostEnvironment: (environment: NodeJS.ProcessEnv) => NodeJS.ProcessEnv,
): NodeJS.ProcessEnv {
  return record(
    entries(removeHostEnvironment(environment)).filter(([name]) => {
      return !runtimes.some(({ variables }) => {
        const dropped = variables?.headless;

        return (
          dropped !== undefined &&
          name.startsWith(dropped.prefix) &&
          !dropped.kept.includes(name)
        );
      });
    }),
  );
}
