import { every, filter, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import type { LoadedConfig } from "#project/config";
import type { IntegrationEntry } from "#tools/vscode/ports";

/**
 * The `vscode.integrations` entries of the project's active extensions whose
 * required packages are all dependencies.
 */
export async function listIntegrations(
  config: LoadedConfig,
): Promise<IntegrationEntry[]> {
  const [contributions, { hasDependency }] = await awaitAll([
    config.context.registry.contributions("vscode.integrations", config),
    config.resolve("dependencies"),
  ]);

  const entries = map(contributions, ({ entry }) => entry);

  return filter(entries, ({ requires }) => {
    return every(requires ?? [], hasDependency);
  });
}
