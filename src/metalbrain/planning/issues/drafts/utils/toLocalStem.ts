import {
  findIssueStem,
  type StemContext,
} from "#metalbrain/planning/issues/reads";
import type { IssueLocation } from "#metalbrain/planning/issues/contract";

export function toLocalStem(
  location: IssueLocation,
  context: StemContext,
): string {
  const stem = findIssueStem(location, context);

  if (stem === undefined) {
    throw new Error(
      `${location.repository}#${location.number} is in a repository that is not registered: add it to \`github.repositories\``,
    );
  }

  return stem;
}
