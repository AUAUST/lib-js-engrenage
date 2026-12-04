import { readPlanningLog } from "#tools/github/issues/contract/index.ts";
import type { CommentRead } from "#tools/github/issues/reads/types/CommentRead.ts";
import type { IssueRead } from "#tools/github/issues/reads/types/IssueRead.ts";

/**
 * The planning logs the issue's comments hold, each with the first comment
 * opening with its name.
 */
export function listIssueLogs({ comments }: IssueRead): readonly {
  readonly name: string;
  readonly comment: CommentRead;
}[] {
  const logs = new Map<string, CommentRead>();

  for (const comment of comments) {
    const name = readPlanningLog(comment.body)?.name;

    if (name !== undefined && !logs.has(name)) {
      logs.set(name, comment);
    }
  }

  return [...logs].map(([name, comment]) => {
    return { name, comment };
  });
}
