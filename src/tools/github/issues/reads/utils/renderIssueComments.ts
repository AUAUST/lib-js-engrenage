import type { IssueRead } from "#tools/github/issues/reads/types/IssueRead";

export function renderIssueComments({ issue }: IssueRead): string {
  if (issue.comments.length === 0) {
    return "No comments";
  }

  return issue.comments
    .map(({ author, created, body }) => `### ${author}, ${created}\n\n${body}`)
    .join("\n\n");
}
