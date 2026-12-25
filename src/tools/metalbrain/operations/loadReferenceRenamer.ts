import { engrenage, metalbrain } from "#constants";
import { agentContributions } from "#tools/metalbrain/agents/constants";
import { loadMetalbrain } from "#tools/metalbrain/package";
import type { Directory } from "#types";

const copyEntries = `${engrenage}/future/metalbrain/`;

/**
 * Answers the name metalbrain's own package gives what a specifier names in
 * engrenage's copy, an entry or a text; `undefined` for what stays engrenage's.
 *
 * @throws {Error} The project at `root` declares the package without
 * having it installed.
 */
export async function loadReferenceRenamer(
  root: Directory,
): Promise<(specifier: string) => string | undefined> {
  const [
    { formatTextReference, readInstructionPath },
    { instructionDirectories },
  ] = await Promise.all([
    loadMetalbrain(root, "instructions"),
    loadMetalbrain(root, "instructions/constants"),
  ]);

  const kept = agentContributions.instructions.map(({ kind, name }) => {
    return `${instructionDirectories[kind]}/${name}`;
  });

  return function rename(specifier) {
    if (specifier.startsWith(copyEntries)) {
      return `${metalbrain}/${specifier.slice(copyEntries.length)}`;
    }

    const path = specifier.startsWith(`${engrenage}/`)
      ? readInstructionPath(specifier)
      : undefined;

    return path === undefined ||
      kept.some((text) => {
        return path === text || path.startsWith(`${text}/`);
      })
      ? undefined
      : formatTextReference(metalbrain, `${path}.md`);
  };
}
