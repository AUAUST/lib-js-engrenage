import { isString } from "@auaust/toolkit";

import type { ListedRecord, RecordKind } from "#metalbrain/records/index.ts";

/**
 * The text of a listed `kind` log entry after its ID, as the legacy logs wrote
 * it: `<subject>: <second field> — <third field>`, its facts left to `show`.
 */
export function formatLogEntryLine(
  kind: RecordKind,
  { entry }: ListedRecord,
): string {
  const [subject = "(no subject)", ...rest] = Object.entries(entry)
    .filter(([key]) => {
      return key !== "id" && kind.fields[key]?.type !== "facts";
    })
    .map(([, value]) => {
      return isString(value) ? value : "(missing)";
    });

  return `${subject}: ${rest.join(" — ")}`;
}
