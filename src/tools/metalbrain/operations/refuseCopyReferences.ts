import { isNonEmptyArray } from "@auaust/toolkit/array";

import { engrenage, metalbrain } from "#constants";
import { agentContributions } from "#tools/metalbrain/agents/constants";
import { loadMetalbrain } from "#tools/metalbrain/package";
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
  { filesystem, loadAgents }: ProjectSource,
): Promise<void> {
  const { instructionFiles, preferred = [], snippetsDir } = await loadAgents();

  if (preferred.length === 0) {
    return;
  }

  const [
    { formatTextReference, listReferences, readInstructionPath },
    { instructionDirectories },
  ] = await Promise.all([
    loadMetalbrain(root, "instructions"),
    loadMetalbrain(root, "instructions/constants"),
  ]);

  const kept = agentContributions.instructions.map(({ kind, name }) => {
    return `${instructionDirectories[kind]}/${name}`;
  });

  function findRenamed(reference: string) {
    const path = reference.startsWith(`${engrenage}/`)
      ? readInstructionPath(reference)
      : undefined;

    return path === undefined ||
      kept.some((text) => {
        return path === text || path.startsWith(`${text}/`);
      })
      ? undefined
      : formatTextReference(metalbrain, `${path}.md`);
  }

  const files = await filesystem.glob([
    ...instructionFiles,
    ...(snippetsDir === undefined ? [] : [`${snippetsDir}/**/*.md`]),
  ]);

  const outdated: string[] = [];

  for (const file of new Set(files)) {
    const content = (await filesystem.read(file)) ?? "";

    for (const reference of listReferences(content)) {
      const renamed = findRenamed(reference);

      if (renamed !== undefined) {
        outdated.push(`${file}: \`${reference}\`, now \`${renamed}\``);
      }
    }
  }

  if (isNonEmptyArray(outdated)) {
    throw new Error(
      `References name ${engrenage} for texts ${metalbrain} now ships, rename each: ${outdated.join("; ")}`,
    );
  }
}
