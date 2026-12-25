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
    { listReferences },
    { instructionDirectories, metalbrain: texts },
  ] = await Promise.all([
    loadMetalbrain(root, "instructions"),
    loadMetalbrain(root, "instructions/constants"),
  ]);

  const prefix = `${engrenage}/${texts}/`;

  const kept = agentContributions.instructions.map(({ kind, name }) => {
    return `${prefix}${instructionDirectories[kind]}/${name}`;
  });

  function isOutdated(reference: string) {
    return (
      reference.startsWith(prefix) &&
      !kept.some((text) => {
        return (
          reference.startsWith(`${text}.md`) || reference.startsWith(`${text}/`)
        );
      })
    );
  }

  const files = await filesystem.glob([
    ...instructionFiles,
    ...(snippetsDir === undefined ? [] : [`${snippetsDir}/**/*.md`]),
  ]);

  const outdated: string[] = [];

  for (const file of new Set(files)) {
    const content = (await filesystem.read(file)) ?? "";

    for (const reference of listReferences(content).filter(isOutdated)) {
      outdated.push(
        `${file}: \`${reference}\`, now \`${metalbrain}${reference.slice(engrenage.length)}\``,
      );
    }
  }

  if (isNonEmptyArray(outdated)) {
    throw new Error(
      `References name ${engrenage} for texts ${metalbrain} now ships, rename each: ${outdated.join("; ")}`,
    );
  }
}
