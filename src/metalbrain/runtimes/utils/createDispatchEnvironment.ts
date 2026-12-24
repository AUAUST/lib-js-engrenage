import { entries, record } from "@auaust/toolkit/object";

import { removePnpmRunEnvironment } from "#metalbrain/runtimes/utils/removePnpmRunEnvironment.ts";
import type { AgentRuntime } from "#metalbrain/runtimes/ports";

/**
 * The environment of a headless agent run: the caller's, without the session
 * variables of any of `runtimes` or what pnpm sets for its package, which
 * would leak into the run.
 */
export function createDispatchEnvironment(
  environment: NodeJS.ProcessEnv,
  runtimes: readonly Pick<AgentRuntime, "variables">[],
): NodeJS.ProcessEnv {
  return record(
    entries(removePnpmRunEnvironment(environment)).filter(([name]) => {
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
