import { posix } from "node:path";

import { sharedFilesKind } from "#metalbrain/instructions/constants";
import { isSupportingReference } from "#metalbrain/instructions/utils/isSupportingReference.ts";
import { readInstructionPath } from "#metalbrain/instructions/utils/readInstructionPath.ts";

/**
 * Whether `reference` names a file sync installs beside the skill of
 * `skillReference`: one of its supporting files or a shared file.
 */
export function isSkillFileReference(
  reference: string,
  skillReference: string,
): boolean {
  const path = readInstructionPath(reference);

  return (
    isSupportingReference(reference, skillReference) ||
    (path !== undefined && posix.dirname(path) === sharedFilesKind)
  );
}
