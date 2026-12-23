import { Document } from "yaml";

import { createGithubClient } from "#metalbrain/planning/issues/api";
import {
  fetchIssue,
  findContractMeaning,
  type IssueAccess,
  type IssueContract,
} from "#metalbrain/planning/issues/contract";
import { issueContracts } from "#metalbrain/planning/issues/contract/constants";
import { resolveDraftsContext } from "#metalbrain/planning/issues/drafts/operations/resolveDraftsContext.ts";
import { writeFieldValue } from "#metalbrain/planning/issues/drafts/operations/writeFieldValue.ts";
import { findBlockersField } from "#metalbrain/planning/issues/drafts/utils/findBlockersField.ts";
import { listManifestOptions } from "#metalbrain/planning/issues/drafts/utils/listManifestOptions.ts";
import { locateFetchedIssue } from "#metalbrain/planning/issues/drafts/utils/locateFetchedIssue.ts";
import { readIssueManifest } from "#metalbrain/planning/issues/drafts/utils/readIssueManifest.ts";
import { renderDraft } from "#metalbrain/planning/issues/drafts/utils/renderDraft.ts";
import { resolveManifestTarget } from "#metalbrain/planning/issues/drafts/utils/resolveManifestTarget.ts";
import { toDraftBody } from "#metalbrain/planning/issues/drafts/utils/toDraftBody.ts";
import { toLocalStem } from "#metalbrain/planning/issues/drafts/utils/toLocalStem.ts";
import {
  locateDraft,
  refreshAfterWrites,
  resolveIssueReference,
} from "#metalbrain/planning/issues/reads";
import type { PlanningHost } from "#metalbrain/planning/issues/host";

export async function claimIssues(
  host: PlanningHost,
  references: readonly string[],
): Promise<readonly string[]> {
  const { filesystem } = host.workspace;

  const context = await resolveDraftsContext(host);

  const claimed = references.map((reference) => {
    const location = resolveIssueReference(reference, "claim", context);

    return {
      ...location,
      stem: toLocalStem(location, context),
    };
  });

  for (const { stem } of claimed) {
    if (await filesystem.exists(locateDraft(stem))) {
      throw new Error(
        `${locateDraft(stem)} exists: publish or delete it before claiming ${stem} again`,
      );
    }
  }

  const client = await createGithubClient();

  const drafting = context.contractNames.options.drafting;

  await refreshAfterWrites(host, async (wrote) => {
    for (const { repository, stem, number } of claimed) {
      const access: IssueAccess = {
        repository,
        client,
        contractNames: context.contractNames,
      };

      const target = resolveManifestTarget(context.snapshot, repository);

      const issue = await fetchIssue(access, number);

      const fields = (
        target.types.find(({ name }) => {
          return name === issue.type;
        })?.fields ?? []
      );

      const meaning = findContractMeaning(context.contractNames, issue.type);

      const contract: IssueContract | undefined = meaning === undefined
        ? undefined
        : issueContracts[meaning];

      const manifest = readIssueManifest(issue, target, context);

      await filesystem.write(
        locateFetchedIssue(stem),
        renderDraft(new Document(manifest), issue.body),
      );

      await filesystem.write(
        locateDraft(stem),
        renderDraft(
          new Document(manifest),
          toDraftBody(issue.body, repository, context, contract),
          listManifestOptions(target.labels, fields),
        ),
      );

      if (
        repository === context.repository &&
        !issue.blockers.includes(drafting)
      ) {
        wrote({ repository, number });

        await writeFieldValue(
          access,
          number,
          findBlockersField(target, context.contractNames),
          issue.blockers,
          [...issue.blockers, drafting],
        );
      }

      await host.settler.formatWrites();

      await host.settler.settle();
    }
  });

  return claimed.map(({ stem }) => stem);
}
