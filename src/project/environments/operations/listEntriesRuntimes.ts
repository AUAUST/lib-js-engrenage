import { flatMap } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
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
  const [names, execution] = await awaitAll([
    listNamespaceEnvironments(config, (kind) => kind.entries === true),
    config.resolve("environments.execution"),
  ]);

  return flatMap(names, (name) => {
    const runtime = getOwn(execution, name)?.runtime;

    return runtime === undefined ? [] : { name, runtime };
  });
}
