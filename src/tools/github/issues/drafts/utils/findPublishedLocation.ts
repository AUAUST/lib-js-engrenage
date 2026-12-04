import { resolveIssueLocation } from "#tools/github/issues/drafts/utils/resolveIssueLocation.ts";
import { toDraftReference } from "#tools/github/issues/drafts/utils/toDraftReference.ts";
import type { IssueLocation } from "#tools/github/issues/contract";
import type {
  DraftsContext,
  PublishedDraft,
} from "#tools/github/issues/drafts/types";

export function findPublishedLocation(
  { stem }: PublishedDraft,
  context: DraftsContext,
  numbers: ReadonlyMap<string, IssueLocation>,
): IssueLocation {
  return resolveIssueLocation(toDraftReference(stem), context, numbers);
}
