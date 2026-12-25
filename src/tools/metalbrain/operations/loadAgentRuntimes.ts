import { map } from "@auaust/toolkit/array";

import { loadSyncSource } from "#tools/metalbrain/adapters/loadSyncSource.ts";
import { declaresMetalbrain } from "#tools/metalbrain/package";
import type { AgentRuntime } from "#metalbrain/runtimes";
import type { LoadedConfig } from "#project/config";

/**
 * The runtimes registered in `config`, those metalbrain has too as the package
 * the project declares states them.
 */
export async function loadAgentRuntimes(
  config: LoadedConfig,
): Promise<readonly AgentRuntime[]> {
  const { registry, root } = config.context;

  const contributions = await registry.contributions("agents.runtimes", config);

  const registered = map(contributions, ({ entry }) => entry);

  if (!(await declaresMetalbrain(root))) {
    return registered;
  }

  const source = await loadSyncSource(config);

  const own = await source.loadRuntimes();

  return map(registered, (runtime) => {
    return own.find(({ name }) => name === runtime.name) ?? runtime;
  });
}
