import {
  createGithubClient,
  requireCurrentRepository,
} from "#metalbrain/planning/issues/api";
import {
  fetchIssue,
  type IssueAccess,
} from "#metalbrain/planning/issues/contract";
import { resolveDraftsContext } from "#metalbrain/planning/issues/drafts/operations/resolveDraftsContext.ts";
import { writeFieldValue } from "#metalbrain/planning/issues/drafts/operations/writeFieldValue.ts";
import { findBlockersField } from "#metalbrain/planning/issues/drafts/utils/findBlockersField.ts";
import { resolveManifestTarget } from "#metalbrain/planning/issues/drafts/utils/resolveManifestTarget.ts";
import {
  locateDraft,
  refreshAfterWrites,
  resolveIssueReference,
} from "#metalbrain/planning/issues/reads";
import type {
  DraftsContext,
  ReleasedIssue,
} from "#metalbrain/planning/issues/drafts/types";
import type { PlanningHost } from "#metalbrain/planning/issues/host";

function toReleasedNumber(
  reference: string,
  context: DraftsContext,
  current: string,
) {
  const {
    repository,
    number,
  } = resolveIssueReference(reference, "release", context);

  if (repository !== current) {
    throw new Error(
      `${reference}: ${repository} is another repository, whose claims hold no \`drafting\` to release`,
    );
  }

  return number;
}

export async function releaseIssues(
  host: PlanningHost,
  references: readonly string[],
): Promise<readonly ReleasedIssue[]> {
  const { filesystem } = host.workspace;

  const context = await resolveDraftsContext(host);

  const current = requireCurrentRepository(context.repository, "Release", {
    option: context.repositoryOption,
  });

  const numbers = references.map((reference) => {
    return toReleasedNumber(reference, context, current);
  });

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

  await refreshAfterWrites(host, async (wrote) => {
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
