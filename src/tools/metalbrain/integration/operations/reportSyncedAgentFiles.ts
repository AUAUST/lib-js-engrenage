import { includes } from "@auaust/toolkit/array";

import { loadProjectSource } from "#tools/metalbrain/adapters/loadProjectSource.ts";
import { claudeTarget } from "#tools/metalbrain/claude/constants";
import { agentsTarget } from "#tools/metalbrain/integration/constants";
import { loadMetalbrain } from "#tools/metalbrain/package";
import type { SyncDone } from "#project/sync";

/**
 * Has metalbrain report on the agent files a sync wrote: all it reports after
 * the `agents` target, the agents' integration alone after the `claude` one.
 */
export async function reportSyncedAgentFiles({
  config,
  targets,
}: SyncDone): Promise<void> {
  const {
    checkAgentFiles,
  } = await loadMetalbrain(config.context.root, "commands");

  if (includes(targets, agentsTarget)) {
    await checkAgentFiles(await loadProjectSource(config), { checks: [] });
  } else if (includes(targets, claudeTarget)) {
    await checkAgentFiles(await loadProjectSource(config), {
      checks: [],
      reports: ["integration"],
    });
  }
}
