import { metalbrain } from "#metalbrain/instructions/constants";
import { readPackageName } from "#metalbrain/instructions/utils/readPackageName.ts";

const extension = ".md";

/**
 * The path of the text a package specifier names under its metalbrain directory,
 * without `.md`, as `readings` names it; none for any other reference.
 */
export function readInstructionPath(reference: string): string | undefined {
  const directory = `${readPackageName(reference)}/${metalbrain}/`;

  return reference.startsWith(directory) && reference.endsWith(extension)
    ? reference.slice(directory.length, -extension.length)
    : undefined;
}
