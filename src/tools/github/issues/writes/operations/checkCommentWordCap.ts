import { formatWordCapFinding } from "#metalbrain/records";
import { measureIssueWrite } from "#tools/github/issues/contract";
import type { PlanningHost } from "#tools/github/issues/host";

/**
 * The word-cap notices on the comment `body` for the issue `reference` names,
 * failing instead when the host sets the word caps to `deny`.
 */
export function checkCommentWordCap(
  { wordCaps }: PlanningHost,
  reference: string,
  body: string,
): string[] {
  const messages = measureIssueWrite(reference, "comment", body, wordCaps).map(
    formatWordCapFinding,
  );

  if (messages.length > 0 && wordCaps.mode === "deny") {
    throw new Error(messages.join("\n"));
  }

  return messages;
}
