import { includes } from "@auaust/toolkit/array";

import { checkAgentFiles } from "#metalbrain/commands";
import { loadSyncSource } from "#tools/metalbrain/adapters/loadSyncSource.ts";
import { claudeTarget } from "#tools/metalbrain/claude/constants";
import { agentsTarget } from "#tools/metalbrain/constants";
import type { SyncDone } from "#project/sync";

/**
 * Has metalbrain report on the agent files a sync wrote: all it reports after
 * the `agents` target, the agents' integration alone after the `claude` one.
 */
export async function reportSyncedAgentFiles({
  config,
  targets,
}: SyncDone): Promise<void> {
  if (includes(targets, agentsTarget)) {
    await checkAgentFiles(await loadSyncSource(config), { checks: [] });
  } else if (includes(targets, claudeTarget)) {
    await checkAgentFiles(await loadSyncSource(config), {
      checks: [],
      reports: ["integration"],
    });
  }
}
