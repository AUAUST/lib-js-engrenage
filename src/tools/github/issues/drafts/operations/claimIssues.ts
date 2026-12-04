import { Document } from "yaml";

import { formatChanges } from "#project/sync/index.ts";
import { createGithubClient } from "#tools/github/issues/api/index.ts";
import { issueContracts } from "#tools/github/issues/contract/constants.ts";
import {
  fetchIssue,
  findContractMeaning,
  type IssueAccess,
  type IssueContract,
} from "#tools/github/issues/contract/index.ts";
import { resolveDraftsContext } from "#tools/github/issues/drafts/operations/resolveDraftsContext.ts";
import { writeFieldValue } from "#tools/github/issues/drafts/operations/writeFieldValue.ts";
import { findBlockersField } from "#tools/github/issues/drafts/utils/findBlockersField.ts";
import { listManifestOptions } from "#tools/github/issues/drafts/utils/listManifestOptions.ts";
import { locateFetchedIssue } from "#tools/github/issues/drafts/utils/locateFetchedIssue.ts";
import { readIssueManifest } from "#tools/github/issues/drafts/utils/readIssueManifest.ts";
import { renderDraft } from "#tools/github/issues/drafts/utils/renderDraft.ts";
import { resolveManifestTarget } from "#tools/github/issues/drafts/utils/resolveManifestTarget.ts";
import { toDraftBody } from "#tools/github/issues/drafts/utils/toDraftBody.ts";
import {
  locateDraft,
  parseStem,
  refreshAfterWrites,
  resolveStem,
} from "#tools/github/issues/reads/index.ts";
import type { LoadedConfig } from "#project/config/index.ts";
import type { DraftsContext } from "#tools/github/issues/drafts/types/DraftsContext.ts";

function toClaimedIssue(stem: string, context: DraftsContext) {
  const parsed = parseStem(stem);

  if (parsed?.kind !== "issue") {
    throw new Error(
      `${stem}: claim takes published issues, such as 123 or <repo>.123`,
    );
  }

  const resolved = resolveStem(parsed, context);

  return { ...resolved, number: parsed.number };
}

export async function claimIssues(
  config: LoadedConfig,
  stems: readonly string[],
): Promise<readonly string[]> {
  const { filesystem } = config.context;

  const context = await resolveDraftsContext(config);

  const claimed = stems.map((stem) => toClaimedIssue(stem, context));

  for (const { stem } of claimed) {
    if (await filesystem.exists(locateDraft(stem))) {
      throw new Error(
        `${locateDraft(stem)} exists: publish or delete it before claiming ${stem} again`,
      );
    }
  }

  const client = await createGithubClient();

  const drafting = context.contractNames.options.drafting;

  await refreshAfterWrites(config, async (wrote) => {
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

      await formatChanges(config);

      await filesystem.flush();
    }
  });

  return claimed.map(({ stem }) => stem);
}
