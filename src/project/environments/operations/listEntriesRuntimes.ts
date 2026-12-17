import { getOwn } from "@auaust/toolkit/object";

import { listNamespaceEnvironments } from "#project/environments/operations/listNamespaceEnvironments.ts";
import type { ConfigResolver } from "#project/config";
import type { EnvironmentRuntime } from "#project/environments/types";

/**
 * The runtimes of the environments on the package entries, leaving out those
 * that resolve none.
 */
export async function listEntriesRuntimes(
  config: ConfigResolver,
): Promise<readonly EnvironmentRuntime[]> {
  const [names, execution] = await Promise.all([
    listNamespaceEnvironments(config, (kind) => kind.entries === true),
    config.resolve("environments.execution"),
  ]);

  return names.flatMap((name) => {
    const runtime = getOwn(execution, name)?.runtime;

    return runtime === undefined ? [] : { name, runtime };
  });
}
