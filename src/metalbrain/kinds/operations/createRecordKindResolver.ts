import { resolveRecordKind } from "#metalbrain/kinds/operations/resolveRecordKind.ts";
import { findNamedRecordKind } from "#metalbrain/kinds/utils/findNamedRecordKind.ts";
import type { Filesystem } from "#foundation/filesystem/index.ts";
import type { RecordKind } from "#metalbrain/records/index.ts";

/**
 * The kind of the entry each given ID names: the kind `name` names for
 * every ID when given, so an ID of another kind fails, otherwise the kind
 * `resolveRecordKind` reads from the ID.
 *
 * @throws {Error} When `name` names no record kind.
 */
export function createRecordKindResolver(
  filesystem: Filesystem,
  name: string | undefined,
): (given: string) => RecordKind | Promise<RecordKind> {
  const named = name === undefined ? undefined : findNamedRecordKind(name);

  return (given) => {
    return named ?? resolveRecordKind(filesystem, given);
  };
}
