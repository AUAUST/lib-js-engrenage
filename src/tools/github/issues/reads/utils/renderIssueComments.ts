import type { IssueRead } from "#tools/github/issues/reads/types/IssueRead.ts";

/**
 * Each comment under a heading naming its id, author, creation time and file.
 */
export function renderIssueComments({ comments }: IssueRead): string {
  if (comments.length === 0) {
    return "No comments";
  }

  return comments
    .map(({ id, author, created, file, body }) => {
      return `### ${id}, ${author}, ${created}\n\n${file}\n\n${body}`;
    })
    .join("\n\n");
}
