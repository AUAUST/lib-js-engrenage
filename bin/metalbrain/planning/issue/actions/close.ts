import { getRunContext } from "@auaust/extendo";

import { closeIssue, type CloseReason } from "#metalbrain/planning";
import type { CommandHost } from "#metalbrain/commands";

export default async function (
  host: CommandHost,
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

  const project = await host.loadProject();

  const planning = await project.loadPlanning();

  await closeIssue(planning, await project.loadCitations(), reference, {
    reason,
    duplicateOf,
    comment,
  });

  reporter.log(`${reference}: closed as ${reason}`);
}
