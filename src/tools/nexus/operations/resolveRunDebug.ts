import { loadRunConfig } from "#tools/nexus/operations/loadRunConfig";
import type { RunContext } from "#nexus/cli/index";

/**
 * Settles a failing run's debug level from its config's `debug` key, loading the
 * config unvalidated unless the run already loaded it.
 */
export async function resolveRunDebug(context: RunContext): Promise<void> {
  await loadRunConfig({ validated: false, context });
}
