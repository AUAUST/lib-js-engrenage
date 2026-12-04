import { findRecord } from "#metalbrain/records/operations/findRecord.ts";
import type { Filesystem } from "#foundation/filesystem/index.ts";
import type { LocatedRecord } from "#metalbrain/records/types/LocatedRecord.ts";
import type { RecordKind } from "#metalbrain/records/types/RecordKind.ts";

/**
 * The entries `givens` name, in argument order, each found by `findRecord` in the
 * kind `kindOf` gives for its ID; an entry two IDs name, such as its former and
 * current ones, appears once. Each ID failing yields its reason in `failures`
 * instead, a reason shared by several IDs once.
 */
export async function locateRecords(
  filesystem: Filesystem,
  givens: readonly string[],
  kindOf: (given: string) => RecordKind | Promise<RecordKind>,
): Promise<{
  located: readonly LocatedRecord[];
  failures: readonly string[];
}> {
  const settled = await Promise.allSettled(
    givens.map(async (given): Promise<LocatedRecord> => {
      const kind = await kindOf(given);

      return {
        given,
        kind,
        found: await findRecord(filesystem, kind, given),
      };
    }),
  );

  const failures = [
    ...new Set(
      settled
        .filter((result) => result.status === "rejected")
        .map(({ reason }: PromiseRejectedResult) => {
          return reason instanceof Error ? reason.message : String(reason);
        }),
    ),
  ];

  const ids = new Set<string>();

  const located = settled.flatMap((result) => {
    if (result.status === "rejected" || ids.has(result.value.found.id)) {
      return [];
    }

    ids.add(result.value.found.id);

    return [result.value];
  });

  return { located, failures };
}
