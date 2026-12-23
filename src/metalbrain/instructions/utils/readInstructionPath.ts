import { metalbrain } from "#metalbrain/instructions/constants";

const extension = ".md";

/**
 * The path of the text a package specifier names under its metalbrain directory,
 * without `.md`, as `readings` names it; none for any other reference.
 */
export function readInstructionPath(reference: string): string | undefined {
  const directory = `/${metalbrain}/`;

  const start = reference.indexOf(directory);

  return start === -1 || !reference.endsWith(extension)
    ? undefined
    : reference.slice(start + directory.length, -extension.length);
}
