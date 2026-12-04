import { includes } from "@auaust/toolkit/array";

import { claudeTarget } from "#tools/metalbrain/claude/constants.ts";
import { agentsTarget } from "#tools/metalbrain/constants.ts";
import { reportAgentChecks } from "#tools/metalbrain/operations/reportAgentChecks.ts";
import type { SyncDone } from "#project/sync/index.ts";

export async function reportSyncedAgentChecks({
  config,
  targets,
}: SyncDone): Promise<void> {
  const reported = [agentsTarget, claudeTarget];

  if (targets.some((target) => includes(reported, target))) {
    await reportAgentChecks(config);
  }
}
