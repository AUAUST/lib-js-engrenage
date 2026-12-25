import { gitReader } from "#metalbrain/planning";

/**
 * The one checkout, at HEAD, issues of `repository` are checked against.
 */
export function checkoutAt(root: string, repository = "o/r") {
  return [
    {
      repository,
      root,
      ref: "HEAD",
      listCommits: () => gitReader.listIssueCommits(root, "HEAD"),
    },
  ];
}
