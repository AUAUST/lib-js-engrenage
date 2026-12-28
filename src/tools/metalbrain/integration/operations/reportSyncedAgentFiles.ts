import { includes } from "@auaust/toolkit/array";

import { loadHostedProject } from "#tools/metalbrain/adapters/loadHostedProject.ts";
import { claudeTarget } from "#tools/metalbrain/claude/constants";
import { agentsTarget } from "#tools/metalbrain/integration/constants";
import { loadMetalbrain } from "#tools/metalbrain/package";
import type { SyncDone } from "#project/sync";

/**
 * Has metalbrain report on the agent files a sync wrote: after the `agents`
 * target, all engrenage does not report itself; the agents' integration alone
 * after the `claude` one.
 */
export async function reportSyncedAgentFiles({
  config,
  targets,
}: SyncDone): Promise<void> {
  const {
    reportProject,
  } = await loadMetalbrain(config.context.root, ["reportProject"]);

  if (includes(targets, agentsTarget)) {
    await reportProject(await loadHostedProject(config));
  } else if (includes(targets, claudeTarget)) {
    await reportProject(await loadHostedProject(config), {
      reports: ["integration"],
    });
  }
}
