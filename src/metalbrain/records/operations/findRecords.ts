import { locateRecords } from "#metalbrain/records/operations/locateRecords.ts";
import type { Filesystem } from "#foundation/filesystem/index.ts";
import type { LocatedRecord } from "#metalbrain/records/types/LocatedRecord.ts";
import type { RecordKind } from "#metalbrain/records/types/RecordKind.ts";

/**
 * The entries `givens` name, as `locateRecords` locates them, when every
 * ID names one.
 *
 * @throws {Error} When any ID fails, opening with `heading` and listing every
 * failing ID's reason.
 */
export async function findRecords(
  filesystem: Filesystem,
  givens: readonly string[],
  kindOf: (given: string) => RecordKind | Promise<RecordKind>,
  heading: string,
): Promise<readonly LocatedRecord[]> {
  const { located, failures } = await locateRecords(filesystem, givens, kindOf);

  if (failures.length > 0) {
    throw new Error(
      [heading, ...failures.map((failure) => `- ${failure}`)].join("\n"),
    );
  }

  return located;
}
