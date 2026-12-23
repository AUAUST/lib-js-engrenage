import { instructionDirectories } from "#metalbrain/instructions/constants";
import { readInstructionPath } from "#metalbrain/instructions/utils/readInstructionPath.ts";
import { readPackageName } from "#metalbrain/instructions/utils/readPackageName.ts";
import type {
  InstructionKind,
  InstructionRegistry,
} from "#metalbrain/instructions/types";

/**
 * Whether `reference` names an instruction of `kind` in a package registering no
 * instruction, as once the host no longer lists it.
 */
export function isOrphanedReference(
  reference: string,
  kind: InstructionKind,
  instructions: InstructionRegistry,
): boolean {
  const path = readInstructionPath(reference);

  if (
    reference.startsWith(".") ||
    path?.startsWith(`${instructionDirectories[kind]}/`) !== true
  ) {
    return false;
  }

  const name = readPackageName(reference);

  return instructions.every((registered) => {
    return readPackageName(registered.reference) !== name;
  });
}
