import { flatMap } from "@auaust/toolkit/array";
import { getOwn } from "@auaust/toolkit/object";

import type { ConfigResolver } from "#project/config";
import type { EnvironmentRuntime } from "#project/environments/types";

/**
 * The runtimes of the environments `names`, leaving out those that resolve none.
 */
export async function listEnvironmentRuntimes(
  config: ConfigResolver,
  names: readonly string[],
): Promise<readonly EnvironmentRuntime[]> {
  const execution = await config.resolve("environments.execution");

  return flatMap(names, (name) => {
    const runtime = getOwn(execution, name)?.runtime;

    return runtime === undefined ? [] : { name, runtime };
  });
}
