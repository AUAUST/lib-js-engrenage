import { isNonEmptyArray } from "@auaust/toolkit/array";

import { engrenage, metalbrain } from "#constants";
import { listMarkedFiles } from "#tools/metalbrain/operations/listMarkedFiles.ts";
import { loadReferenceRenamer } from "#tools/metalbrain/operations/loadReferenceRenamer.ts";
import { loadMetalbrain } from "#tools/metalbrain/package";
import { renameCommand } from "#tools/metalbrain/package/constants";
import type { ProjectSource } from "#metalbrain/commands";
import type { Directory } from "#types";

/**
 * Refuses the `@reference` markers of the project at `root` naming engrenage for
 * a text metalbrain's own package ships, once the project declares it.
 *
 * @throws {Error} A file holds one, each named with its new reference.
 */
export async function refuseCopyReferences(
  root: Directory,
  source: ProjectSource,
): Promise<void> {
  const { preferred = [] } = await source.loadAgents();

  if (preferred.length === 0) {
    return;
  }

  const [rename, { listReferences }, files] = await Promise.all([
    loadReferenceRenamer(root),
    loadMetalbrain(root, "instructions"),
    listMarkedFiles(source),
  ]);

  const outdated: string[] = [];

  for (const file of files) {
    const content = (await source.filesystem.read(file)) ?? "";

    for (const reference of listReferences(content)) {
      const renamed = rename(reference);

      if (renamed !== undefined) {
        outdated.push(`${file}: \`${reference}\`, now \`${renamed}\``);
      }
    }
  }

  if (isNonEmptyArray(outdated)) {
    throw new Error(
      `References name ${engrenage} for texts ${metalbrain} now ships, run \`engrenage ${renameCommand}\` to rename each: ${outdated.join("; ")}`,
    );
  }
}
