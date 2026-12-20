import { readCommit } from "#tools/git/operations/readCommit.ts";
import { runGit } from "#tools/git/operations/runGit.ts";
import { findCommitReferences } from "#tools/git/utils/findCommitReferences.ts";
import type { CommitReference, IssueCommit } from "#tools/git/types";
import type { Directory } from "#types";

const numberGrep = "--grep=#[1-9]";

function parseCommit(
  record: string,
  unpushed: ReadonlySet<string>,
): IssueCommit {
  const [
    fullHash = "",
    hash = "",
    subject = "",
    authored = "",
    message = "",
  ] = record.split("\x1f");

  const references = findCommitReferences(message);

  function listIssues(wanted: CommitReference["relation"]) {
    return references
      .filter(({ relation }) => relation === wanted)
      .map(({ issue }) => issue);
  }

  return {
    hash,
    subject,
    authored,
    closes: listIssues("closes"),
    towards: listIssues("towards"),
    pushed: !unpushed.has(fullHash),
  };
}

export async function listIssueCommits(
  root: Directory,
  reference = "HEAD",
): Promise<readonly IssueCommit[]> {
  const commit = await readCommit(root, reference);

  if (commit === undefined) {
    return [];
  }

  const [output, unpushedOutput] = await Promise.all([
    runGit(root, [
      "log",
      "-z",
      numberGrep,
      "--format=%H%x1f%h%x1f%s%x1f%aI%x1f%B",
      commit,
    ]),
    runGit(root, ["rev-list", numberGrep, commit, "--not", "--remotes"]),
  ]);

  const unpushed = new Set(
    unpushedOutput
      .split("\n")
      .map((line) => {
        return line.trim();
      })
      .filter((line) => {
        return line !== "";
      }),
  );

  return output
    .split("\0")
    .filter((record) => record !== "")
    .map((record) => parseCommit(record, unpushed));
}
