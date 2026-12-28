import { filter, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { relativeWithin } from "#foundation/filesystem";
import type { LoadedConfig } from "#project/config";
import type { Files } from "#types";

/**
 * The root-relative path of each `generators.dependencies` contribution whose
 * resource is located.
 */
export async function listDependencyFiles(
  config: LoadedConfig,
): Promise<Files> {
  const [resources, contributions] = await awaitAll([
    config.resolve("resources"),
    config.context.registry.contributions("generators.dependencies", config),
  ]);

  const located = filter(contributions, ({ entry }) => {
    return resources.get(entry.name) !== undefined;
  });

  return map(located, ({ entry }) => {
    return relativeWithin(config.context.root, resources.path(entry.name));
  });
}
