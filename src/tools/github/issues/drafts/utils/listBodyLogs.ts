import {
  listLogLines,
  parseIssueBody,
  type IssueLocation,
} from "#tools/github/issues/contract/index.ts";
import { findPublishedLocation } from "#tools/github/issues/drafts/utils/findPublishedLocation.ts";
import type { DraftsContext } from "#tools/github/issues/drafts/types/DraftsContext.ts";
import type { PlanLog } from "#tools/github/issues/drafts/types/PlanLog.ts";
import type { PublishedDraft } from "#tools/github/issues/drafts/types/PublishedDraft.ts";

/**
 * The planning logs each published issue among `drafts` still holds as body
 * sections, which its published body drops.
 */
export function listBodyLogs(
  drafts: readonly PublishedDraft[],
  context: DraftsContext,
  numbers: ReadonlyMap<string, IssueLocation>,
): readonly PlanLog[] {
  return drafts.flatMap((draft) => {
    const { remote, contract } = draft;

    const logs = contract?.logs ?? [];

    if (remote === undefined || logs.length === 0) {
      return [];
    }

    const plan = findPublishedLocation(draft, context, numbers);

    return parseIssueBody(remote.body)
      .sections.filter(({ name }) => logs.includes(name))
      .map(({ name, content }) => {
        return {
          plan,
          name,
          lines: listLogLines(content),
        };
      });
  });
}
