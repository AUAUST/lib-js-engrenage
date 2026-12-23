import { getRunContext } from "@auaust/extendo";

import { closeIssue, type CloseReason } from "#metalbrain/planning";
import { loadRunConfig } from "#tools/extendo";
import { createCitationPolicy, loadPlanningHost } from "#tools/metalbrain";

export default async function (
  reference: string,
  {
    reason,
    duplicateOf,
    comment,
  }: {
    reason: CloseReason;
    duplicateOf?: string | undefined;
    comment?: string | undefined;
  },
): Promise<void> {
  const { reporter } = getRunContext();

  const config = await loadRunConfig();

  const host = await loadPlanningHost(config);

  await closeIssue(host, createCitationPolicy(config), reference, {
    reason,
    duplicateOf,
    comment,
  });

  reporter.log(`${reference}: closed as ${reason}`);
}
