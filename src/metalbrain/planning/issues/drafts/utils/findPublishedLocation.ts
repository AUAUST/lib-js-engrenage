import { toDraftReference } from "#foundation/references";
import { resolveIssueLocation } from "#metalbrain/planning/issues/drafts/utils/resolveIssueLocation.ts";
import type { IssueLocation } from "#metalbrain/planning/issues/contract";
import type {
  DraftsContext,
  PublishedDraft,
} from "#metalbrain/planning/issues/drafts/types";

export function findPublishedLocation(
  { stem }: PublishedDraft,
  context: DraftsContext,
  numbers: ReadonlyMap<string, IssueLocation>,
): IssueLocation {
  return resolveIssueLocation(toDraftReference(stem), context, numbers);
}
