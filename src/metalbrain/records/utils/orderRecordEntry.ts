import type { RecordKind } from "#metalbrain/records/types/RecordKind.ts";

/**
 * `entry`'s defined keys as `kind` orders them: `id`, its fields, `created`,
 * so two entries appended apart close on different lines for a union merge,
 * then keys the kind lacks.
 */
export function orderRecordEntry(
  kind: RecordKind,
  entry: Readonly<Record<string, unknown>>,
): Record<string, unknown> {
  const declared = ["id", ...Object.keys(kind.fields), "created"];

  return Object.fromEntries([
    ...declared.flatMap((key) => {
      return entry[key] === undefined ? [] : [[key, entry[key]] as const];
    }),
    ...Object.entries(entry).filter(([key]) => !declared.includes(key)),
  ]);
}
