import { externalWriteLog } from "#tools/github/issues/contract/constants";
import { findPublishedLocation } from "#tools/github/issues/drafts/utils/findPublishedLocation";
import { isExternalWrite } from "#tools/github/issues/drafts/utils/isExternalWrite";
import type { IssueLocation } from "#tools/github/issues/contract/index";
import type { DraftsContext } from "#tools/github/issues/drafts/types/DraftsContext";
import type { PlanLog } from "#tools/github/issues/drafts/types/PlanLog";
import type { PublishedDraft } from "#tools/github/issues/drafts/types/PublishedDraft";

/**
 * One external-write log line, the publishing repository and `date`, for each
 * Plan of another repository among `drafts`.
 */
export function listExternalWriteLogs(
  drafts: readonly PublishedDraft[],
  context: DraftsContext,
  numbers: ReadonlyMap<string, IssueLocation>,
  date: string,
): readonly PlanLog[] {
  const { repository } = context;

  return drafts
    .filter((draft) => {
      return (
        draft.meaning === "plan" &&
        isExternalWrite(draft.access.repository, repository)
      );
    })
    .map((draft) => {
      return {
        plan: findPublishedLocation(draft, context, numbers),
        name: externalWriteLog,
        lines: [`- ${date} · ${repository}`],
      };
    });
}
