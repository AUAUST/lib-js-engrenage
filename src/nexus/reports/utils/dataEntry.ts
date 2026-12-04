import type { DataEntry } from "#nexus/reports/types/DataEntry.ts";
import type { ReportContent } from "#nexus/reports/types/ReportContent.ts";

/**
 * A result stating `value` for machines, read through `entries` otherwise, or
 * through `person` by a person.
 *
 * @pure
 */
export function dataEntry(
  value: unknown,
  entries: readonly ReportContent[],
  {
    person,
  }: {
    /**
     * The entries a person reads instead of `entries`.
     */
    person?: readonly ReportContent[];
  } = {},
): DataEntry {
  return {
    kind: "data",
    value,
    entries,
    ...(person !== undefined && { person }),
  };
}
