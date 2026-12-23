import {
  findShortName,
  renderReference,
  toDraftReference,
} from "#foundation/references";
import { toLocalStem } from "#metalbrain/planning/issues/drafts/utils/toLocalStem.ts";
import type { IssueLocation } from "#metalbrain/planning/issues/contract";
import type { DraftsContext } from "#metalbrain/planning/issues/drafts/types";

/**
 * The canonical reference to an issue in a draft of `source`: `#<n>` in the
 * current repository alone, its full name where it lacks a short one.
 *
 * @throws {Error} When its repository is neither current nor registered.
 */
export function toLocalReference(
  location: IssueLocation,
  source: string | undefined,
  context: Pick<DraftsContext, "repository" | "registry">,
): string {
  const stem = toLocalStem(location, context);

  const bare = stem === String(location.number);

  if (!bare || source?.toLowerCase() === context.repository?.toLowerCase()) {
    return toDraftReference(stem);
  }

  const short = findShortName(location.repository, context.registry);

  return short === undefined
    ? renderReference(location)
    : toDraftReference(`${short}.${location.number}`);
}
