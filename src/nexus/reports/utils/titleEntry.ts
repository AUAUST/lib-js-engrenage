import type { ReportText, TitleEntry } from "#nexus/reports/types";

/**
 * A heading for the entries reported after it.
 *
 * @pure
 */
export function titleEntry(text: ReportText): TitleEntry {
  return { kind: "title", text };
}
