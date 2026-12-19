import { findIssueStem } from "#tools/github/issues/reads";
import type { IssueLocation } from "#tools/github/issues/contract";
import type { DraftsContext } from "#tools/github/issues/drafts/types";

export function toLocalStem(
  location: IssueLocation,
  context: Pick<DraftsContext, "repository" | "registry">,
): string {
  const stem = findIssueStem(location, context);

  if (stem === undefined) {
    throw new Error(
      `${location.repository}#${location.number} is in a repository that is not registered: add it to \`github.repositories\``,
    );
  }

  return stem;
}
