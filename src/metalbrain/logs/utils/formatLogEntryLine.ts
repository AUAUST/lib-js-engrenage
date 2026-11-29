import { isString } from "@auaust/toolkit";

import type { ListedRecord, RecordKind } from "#metalbrain/records/index";

/**
 * A listed `kind` log entry on one line, as the legacy logs wrote it: its ID,
 * then `<subject>: <second field> — <third field>`, its facts left to `show`.
 */
export function formatLogEntryLine(
  kind: RecordKind,
  { entry }: ListedRecord,
): string {
  const [id = "(no ID)", subject = "(no subject)", ...rest] = Object.entries(
    entry,
  )
    .filter(([key]) => kind.fields[key]?.type !== "facts")
    .map(([, value]) => {
      return isString(value) ? value : "(missing)";
    });

  return `${id} ${subject}: ${rest.join(" — ")}`;
}
