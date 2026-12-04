import { runSync, settleChanges } from "#project/sync/index.ts";
import { agentsTarget } from "#tools/metalbrain/constants.ts";
import type { LoadedConfig } from "#project/config/index.ts";

/**
 * Renders the agent instructions from their sources: runs the `agents` sync
 * target, with every fill target, and writes the files it changes, reporting
 * them as `engrenage sync` does.
 */
export async function renderInstructions(config: LoadedConfig): Promise<void> {
  const failures = await runSync(config, { names: [agentsTarget] });

  await settleChanges(config, { check: false, failures });
}
