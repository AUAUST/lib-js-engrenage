import { readInstructionPath } from "#metalbrain/instructions/utils/readInstructionPath.ts";
import { readPackageName } from "#metalbrain/instructions/utils/readPackageName.ts";
import type { InstructionRegistry } from "#metalbrain/instructions/types";

/**
 * Whether `reference` names a text under the metalbrain directory of a package
 * registering no instruction, as once the host no longer lists it.
 */
export function isOrphanedReference(
  reference: string,
  instructions: InstructionRegistry,
): boolean {
  if (
    reference.startsWith(".") ||
    readInstructionPath(reference) === undefined
  ) {
    return false;
  }

  const name = readPackageName(reference);

  return instructions.every((registered) => {
    return readPackageName(registered.reference) !== name;
  });
}
