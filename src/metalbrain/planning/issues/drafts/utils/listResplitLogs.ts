import { renderReference } from "#foundation/references";
import {
  isSameIssue,
  type IssueLocation,
} from "#metalbrain/planning/issues/contract";
import { resplitLog } from "#metalbrain/planning/issues/contract/constants";
import { findPublishedLocation } from "#metalbrain/planning/issues/drafts/utils/findPublishedLocation.ts";
import { renderDraftReferences } from "#metalbrain/planning/issues/drafts/utils/renderDraftReferences.ts";
import { resolveIssueLocation } from "#metalbrain/planning/issues/drafts/utils/resolveIssueLocation.ts";
import type {
  DraftsContext,
  PlanLog,
  Resplit,
} from "#metalbrain/planning/issues/drafts/types";

export function listResplitLogs(
  resplits: readonly Resplit[],
  context: DraftsContext,
  numbers: ReadonlyMap<string, IssueLocation>,
  date: string,
): readonly PlanLog[] {
  const plans: { plan: IssueLocation; reasons: Map<string, string[]> }[] = [];

  for (const { draft, plan, reason } of resplits) {
    const location = resolveIssueLocation(plan, context, numbers);

    let entry = plans.find((known) => isSameIssue(known.plan, location));

    if (entry === undefined) {
      entry = { plan: location, reasons: new Map() };

      plans.push(entry);
    }

    const text = renderDraftReferences(
      reason.trim().replaceAll(/\s+/g, " "),
      location.repository,
      context,
      numbers,
    );

    const references = entry.reasons.get(text) ?? [];

    references.push(
      renderReference(
        findPublishedLocation(draft, context, numbers),
        location.repository,
      ),
    );

    entry.reasons.set(text, references);
  }

  return plans.map(({ plan, reasons }) => {
    return {
      plan,
      name: resplitLog,
      lines: [...reasons].map(([reason, references]) => {
        return `- ${date} · ${references.join(", ")}: ${reason}`;
      }),
    };
  });
}
