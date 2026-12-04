import { splitRepository } from "#tools/github/issues/api";
import { isSameIssue } from "#tools/github/issues/contract";
import { findPublishedLocation } from "#tools/github/issues/drafts/utils/findPublishedLocation.ts";
import { listDraftReferences } from "#tools/github/issues/drafts/utils/listDraftReferences.ts";
import { resolveIssueLocation } from "#tools/github/issues/drafts/utils/resolveIssueLocation.ts";
import type { Publication } from "#tools/github/issues/drafts/types/Publication.ts";
import type { PublishedDraft } from "#tools/github/issues/drafts/types/PublishedDraft.ts";
import type { IssueWriteRecorder } from "#tools/github/issues/reads";

export async function detachSubIssues(
  { context, numbers }: Publication,
  draft: PublishedDraft,
  wrote: IssueWriteRecorder,
): Promise<void> {
  const { manifest, remote, access } = draft;

  if (manifest.subIssues === undefined) {
    return;
  }

  const desired = listDraftReferences(manifest.subIssues).map((reference) => {
    return resolveIssueLocation(reference, context, numbers);
  });

  for (const child of remote?.subIssues ?? []) {
    if (desired.some((location) => isSameIssue(location, child))) {
      continue;
    }

    wrote(child);

    await access.client.request(
      "DELETE /repos/{owner}/{repo}/issues/{issue_number}/sub_issue",
      {
        ...splitRepository(access.repository),
        issue_number: findPublishedLocation(draft, context, numbers).number,
        sub_issue_id: child.id,
      },
    );
  }
}
