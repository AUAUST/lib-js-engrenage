import {
  createGithubClient,
  requireCurrentRepository,
} from "#tools/github/issues/api/index.ts";
import {
  fetchIssue,
  type IssueAccess,
} from "#tools/github/issues/contract/index.ts";
import { resolveDraftsContext } from "#tools/github/issues/drafts/operations/resolveDraftsContext.ts";
import { writeFieldValue } from "#tools/github/issues/drafts/operations/writeFieldValue.ts";
import { findBlockersField } from "#tools/github/issues/drafts/utils/findBlockersField.ts";
import { resolveManifestTarget } from "#tools/github/issues/drafts/utils/resolveManifestTarget.ts";
import {
  locateDraft,
  parseStem,
  refreshAfterWrites,
  resolveStem,
} from "#tools/github/issues/reads/index.ts";
import type { LoadedConfig } from "#project/config/index.ts";
import type { DraftsContext } from "#tools/github/issues/drafts/types/DraftsContext.ts";
import type { ReleasedIssue } from "#tools/github/issues/drafts/types/ReleasedIssue.ts";

// @debt duplicates `claimIssues`' stem resolution and existing-draft check, which already differ from `toClaimedIssue`'s; a shared resolver would own both.
function toReleasedNumber(
  stem: string,
  context: DraftsContext,
  current: string,
) {
  const parsed = parseStem(stem);

  if (parsed?.kind !== "issue") {
    throw new Error(`${stem}: release takes the numbers of published issues`);
  }

  const { repository } = resolveStem(parsed, context);

  if (repository !== current) {
    throw new Error(
      `${stem}: ${repository} is another repository, whose claims hold no \`drafting\` to release`,
    );
  }

  return parsed.number;
}

export async function releaseIssues(
  config: LoadedConfig,
  stems: readonly string[],
): Promise<readonly ReleasedIssue[]> {
  const { filesystem } = config.context;

  const context = await resolveDraftsContext(config);

  const current = requireCurrentRepository(context.repository, "Release");

  const numbers = stems.map((stem) => toReleasedNumber(stem, context, current));

  for (const number of numbers) {
    if (await filesystem.exists(locateDraft(String(number)))) {
      throw new Error(
        `${locateDraft(String(number))} exists: publish or delete it before releasing #${number}`,
      );
    }
  }

  const access: IssueAccess = {
    repository: current,
    client: await createGithubClient(),
    contractNames: context.contractNames,
  };

  const target = resolveManifestTarget(context.snapshot, current);

  const blockersField = findBlockersField(target, context.contractNames);

  const drafting = context.contractNames.options.drafting;

  const released: ReleasedIssue[] = [];

  await refreshAfterWrites(config, async (wrote) => {
    for (const number of numbers) {
      const issue = await fetchIssue(access, number);

      const claimed = issue.blockers.includes(drafting);

      if (claimed) {
        wrote({ repository: current, number });

        await writeFieldValue(
          access,
          number,
          blockersField,
          issue.blockers,
          issue.blockers.filter((blocker) => blocker !== drafting),
        );
      }

      released.push({ number, released: claimed });
    }
  });

  return released;
}
