import type { ReportText } from "#nexus/reports/types/ReportText.ts";
import type { TitleEntry } from "#nexus/reports/types/TitleEntry.ts";

/**
 * A heading for the entries reported after it.
 *
 * @pure
 */
export function titleEntry(text: ReportText): TitleEntry {
  return { kind: "title", text };
}
