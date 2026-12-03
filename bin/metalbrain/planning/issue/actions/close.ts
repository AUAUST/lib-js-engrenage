import { getRunContext } from "#nexus/cli/index";
import { closeIssue, type CloseReason } from "#tools/github/index";
import { loadRunConfig } from "#tools/nexus/index";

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

  await closeIssue(config, reference, {
    reason,
    duplicateOf,
    comment,
  });

  reporter.log(`${reference}: closed as ${reason}`);
}
