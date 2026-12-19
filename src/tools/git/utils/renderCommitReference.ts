import { renderReference } from "#foundation/references";
import type { CommitReference } from "#tools/git/types";

/**
 * The canonical message line of a reference whose repository, when it has one,
 * is a full name: `Closes #<n>` or `Towards <owner>/<repo>#<n>`.
 */
export function renderCommitReference({
  relation,
  issue: { repository, number },
}: CommitReference): string {
  const keyword = relation === "closes" ? "Closes" : "Towards";

  const reference = repository === undefined
    ? `#${number}`
    : renderReference({ repository, number });

  return `${keyword} ${reference}`;
}
