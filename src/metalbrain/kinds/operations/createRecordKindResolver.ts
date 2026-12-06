import { findNamedRecordKind } from "#metalbrain/kinds/utils/findNamedRecordKind.ts";
import { findRecordKind } from "#metalbrain/kinds/utils/findRecordKind.ts";
import type { RecordKind } from "#metalbrain/records";

/**
 * The kind of the entry each given ID names: the kind `name` names for every ID
 * when given, so an ID of another kind fails, otherwise the kind `findRecordKind`
 * reads from the ID.
 *
 * @throws {Error} When `name` names no record kind.
 */
export function createRecordKindResolver(
  name: string | undefined,
): (given: string) => RecordKind {
  const named = name === undefined ? undefined : findNamedRecordKind(name);

  return (given) => {
    return named ?? findRecordKind(given);
  };
}
