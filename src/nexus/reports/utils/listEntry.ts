import type { ListEntry } from "#nexus/reports/types/ListEntry.ts";
import type { ReportText } from "#nexus/reports/types/ReportText.ts";

/**
 * A list reporting `items` one after another.
 *
 * @pure
 */
export function listEntry(items: readonly ReportText[]): ListEntry {
  return { kind: "list", items };
}
