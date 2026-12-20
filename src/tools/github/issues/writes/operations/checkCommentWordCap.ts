import { formatWordCapFinding } from "#metalbrain/records";
import { measureIssueWrite } from "#tools/github/issues/contract";
import type { LoadedConfig } from "#project/config";

/**
 * The word-cap notices on the comment `body` for the issue `reference` names,
 * failing instead when the agents config sets the word caps to `deny`.
 */
export async function checkCommentWordCap(
  config: LoadedConfig,
  reference: string,
  body: string,
): Promise<string[]> {
  const { wordCaps } = await config.resolve("agents");

  const messages = measureIssueWrite(reference, "comment", body, wordCaps).map(
    formatWordCapFinding,
  );

  if (messages.length > 0 && wordCaps.mode === "deny") {
    throw new Error(messages.join("\n"));
  }

  return messages;
}
