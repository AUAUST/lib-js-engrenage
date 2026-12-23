import { externalWriteLog } from "#metalbrain/planning/issues/contract/constants";
import { findPublishedLocation } from "#metalbrain/planning/issues/drafts/utils/findPublishedLocation.ts";
import { isExternalWrite } from "#metalbrain/planning/issues/drafts/utils/isExternalWrite.ts";
import type { IssueLocation } from "#metalbrain/planning/issues/contract";
import type {
  DraftsContext,
  PlanLog,
  PublishedDraft,
} from "#metalbrain/planning/issues/drafts/types";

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
