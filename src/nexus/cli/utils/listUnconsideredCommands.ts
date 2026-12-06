import type { CommandPath, HelpContract } from "#nexus/cli/types";

/**
 * The paths of the commands `contract` lists without stating when to consider
 * them, the program's root and plumbing commands aside, a listing's first
 * path standing for it.
 *
 * @pure
 */
export function listUnconsideredCommands(
  contract: HelpContract,
): CommandPath[] {
  return contract.listings.flatMap(({ paths, plumbing, consider }) => {
    const [first] = paths;

    if (
      first === undefined ||
      plumbing ||
      consider !== undefined ||
      paths.some((path) => path.length === 0)
    ) {
      return [];
    }

    return [first];
  });
}
