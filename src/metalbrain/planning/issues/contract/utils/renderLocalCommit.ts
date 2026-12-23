import type {
  IssueLocation,
  LocalCommit,
} from "#metalbrain/planning/issues/contract/types";

/**
 * The hash of a commit related to `issue`, as `<owner>/<repo>@<hash>` when it
 * is another repository's.
 */
export function renderLocalCommit(
  { repository, hash }: LocalCommit,
  issue: Pick<IssueLocation, "repository">,
): string {
  return repository.toLowerCase() === issue.repository.toLowerCase()
    ? hash
    : `${repository}@${hash}`;
}
