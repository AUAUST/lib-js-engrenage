import { defined } from "@auaust/toolkit/object";

import { findRecords } from "#metalbrain/records/operations/findRecords.ts";
import { tapRecord } from "#metalbrain/records/operations/tapRecord.ts";
import { checkTapNote } from "#metalbrain/records/utils/checkTapNote.ts";
import { formatRecordTime } from "#metalbrain/records/utils/formatRecordTime.ts";
import type { Filesystem } from "#foundation/filesystem";
import type {
  LocatedRecord,
  RecordKind,
  RecordWriteOptions,
} from "#metalbrain/records/types";

/**
 * Stages one tap at the current time, with `note` when given, on every entry
 * `givens` name, each tapped as `tapRecord` taps it, once `findRecords` has found
 * all of them in the kind `kindOf` gives for each ID.
 *
 * @returns The tapped entries, in argument order.
 * @throws {Error} When the note is not one line within `noteCap` words, or
 * `findRecords` fails on any ID or its kind takes no taps, staging nothing.
 */
export async function tapRecords(
  filesystem: Filesystem,
  givens: readonly string[],
  kindOf: (given: string) => RecordKind,
  {
    note,
    noteCap,
    optionsOf,
  }: {
    note: string | undefined;
    noteCap: number;
    optionsOf(kind: RecordKind): Promise<RecordWriteOptions>;
  },
): Promise<readonly LocatedRecord[]> {
  if (note !== undefined) {
    checkTapNote(note, noteCap);
  }

  const located = await findRecords(
    filesystem,
    givens,
    (given) => {
      const kind = kindOf(given);

      if (kind.taps !== true) {
        throw new Error(`The ${kind.name} records take no taps: ${given}`);
      }

      return kind;
    },
    "No entry was tapped:",
  );

  const options = await Promise.all(
    located.map(async ({ kind }) => optionsOf(kind)),
  );

  const at = formatRecordTime(new Date());

  for (const [index, { kind, found }] of located.entries()) {
    await tapRecord(filesystem, kind, found.id, {
      at,
      ...defined({ note }),
      ...options[index],
    });
  }

  return located;
}
