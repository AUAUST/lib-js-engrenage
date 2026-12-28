import { some } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { buildScript } from "#project/package/constants";
import { createScriptCall } from "#project/package/operations/createScriptCall.ts";
import type { LoadedConfig } from "#project/config";

/**
 * Runs the root's `build` script: the contributed one or, in a project with
 * workspaces, whose own builds CI also runs, the one its manifest states.
 */
export async function resolveRootBuildCall(
  config: LoadedConfig,
): Promise<string | undefined> {
  const resolveContributed = createScriptCall(buildScript);

  const contributed = await resolveContributed(config);

  if (contributed !== undefined) {
    return contributed;
  }

  const [workspaces, { optional }] = await awaitAll([
    config.resolve("workspaces"),
    config.resolve("packageJson"),
  ]);

  return some(workspaces, ({ active }) => active) &&
    optional.scripts?.[buildScript] !== undefined
    ? `pnpm run ${buildScript}`
    : undefined;
}
