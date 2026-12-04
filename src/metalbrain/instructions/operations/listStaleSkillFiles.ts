import { posix } from "node:path";

import { isSkillFileReference } from "#metalbrain/instructions/utils/isSkillFileReference.ts";
import { listReferences } from "#metalbrain/instructions/utils/listReferences.ts";
import type { Filesystem } from "#foundation/filesystem/index.ts";
import type { File } from "#types/File.ts";

/**
 * The files beside an installed skill that reference one of its supporting files
 * or a shared file but that the skill's rendering no longer generates.
 */
export async function listStaleSkillFiles(
  filesystem: Filesystem,
  skillFile: File,
  skill: {
    /**
     * Reference of the skill's body, which the references of its supporting
     * files sit beside.
     */
    reference: string;
    /**
     * Files the skill's rendering generates, never stale.
     */
    files: readonly { file: File }[];
  },
): Promise<readonly File[]> {
  const stale: File[] = [];

  for (const file of await filesystem.glob(
    `${posix.dirname(skillFile)}/*.md`,
  )) {
    if (skill.files.some((output) => output.file === file)) {
      continue;
    }

    const references = listReferences((await filesystem.read(file)) ?? "");

    if (
      references.some((reference) => {
        return isSkillFileReference(reference, skill.reference);
      })
    ) {
      stale.push(file);
    }
  }

  return stale;
}
