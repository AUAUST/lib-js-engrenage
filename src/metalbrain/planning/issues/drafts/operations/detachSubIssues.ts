import { splitRepository } from "#metalbrain/planning/issues/api";
import { isSameIssue } from "#metalbrain/planning/issues/contract";
import { findPublishedLocation } from "#metalbrain/planning/issues/drafts/utils/findPublishedLocation.ts";
import { listDraftReferences } from "#metalbrain/planning/issues/drafts/utils/listDraftReferences.ts";
import { resolveIssueLocation } from "#metalbrain/planning/issues/drafts/utils/resolveIssueLocation.ts";
import type {
  Publication,
  PublishedDraft,
} from "#metalbrain/planning/issues/drafts/types";
import type { IssueWriteRecorder } from "#metalbrain/planning/issues/reads";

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
