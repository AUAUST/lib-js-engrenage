import { getRunContext } from "#nexus/cli/index";
import { closeIssue, type CloseReason } from "#tools/github/index";
import { loadValidatedConfig } from "#workflows/config/index";

export default async function (
  reference: string,
  {
    reason,
    "duplicate-of": duplicateOf,
    comment,
  }: {
    "reason": CloseReason;
    "duplicate-of"?: string | undefined;
    "comment"?: string | undefined;
  },
): Promise<void> {
  const { reporter } = getRunContext();

  const config = await loadValidatedConfig(process.cwd(), { reporter });

  await closeIssue(config, reference, {
    reason,
    duplicateOf,
    comment,
  });

  reporter.log(`${reference}: closed as ${reason}`);
}
