import { isString } from "@auaust/toolkit";

import type { ListedRecord, RecordKind } from "#metalbrain/records";

/**
 * The text of a listed `kind` log entry after its ID:
 * `<subject>: <second field> — <third field>`, its statements left to `show`.
 */
export function formatLogEntryLine(
  kind: RecordKind,
  { entry }: ListedRecord,
): string {
  const [subject = "(no subject)", ...rest] = Object.entries(entry)
    .filter(([key]) => {
      return key !== "id" && kind.fields[key]?.type !== "statements";
    })
    .map(([, value]) => {
      return isString(value) ? value : "(missing)";
    });

  return `${subject}: ${rest.join(" — ")}`;
}
