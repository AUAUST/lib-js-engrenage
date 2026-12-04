import { includes } from "@auaust/toolkit/array";

import { claudeTarget } from "#tools/metalbrain/claude/constants";
import { agentsTarget } from "#tools/metalbrain/constants";
import { reportAgentChecks } from "#tools/metalbrain/operations/reportAgentChecks.ts";
import type { SyncDone } from "#project/sync";

export async function reportSyncedAgentChecks({
  config,
  targets,
}: SyncDone): Promise<void> {
  const reported = [agentsTarget, claudeTarget];

  if (targets.some((target) => includes(reported, target))) {
    await reportAgentChecks(config);
  }
}
