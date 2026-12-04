import type { WordCapFinding } from "#metalbrain/records/types/WordCapFinding.ts";

// @debt word caps bound records and the agent-written texts of `tools/agents` alike, so the finding sits in the record core for want of a word-cap owner below it
/**
 * The message reporting a word cap finding, asking to link or split rather
 * than truncate.
 */
export function formatWordCapFinding({
  subject,
  kind,
  words,
  cap,
}: WordCapFinding<string>): string {
  return `${subject}: ${words} words, over the ${kind} word cap of ${cap}. Link to where the detail lives or split it; never truncate decisions.`;
}
