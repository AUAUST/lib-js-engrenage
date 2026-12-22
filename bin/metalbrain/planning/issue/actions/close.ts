import { getRunContext } from "@auaust/extendo";

import { loadRunConfig } from "#tools/extendo";
import { closeIssue, type CloseReason } from "#tools/github";
import { createCitationPolicy } from "#tools/metalbrain";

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

  await closeIssue(config, createCitationPolicy(config), reference, {
    reason,
    duplicateOf,
    comment,
  });

  reporter.log(`${reference}: closed as ${reason}`);
}
