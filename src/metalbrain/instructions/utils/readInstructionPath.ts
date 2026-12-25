import { formatTextReference } from "#metalbrain/instructions/utils/formatTextReference.ts";
import { readPackageName } from "#metalbrain/instructions/utils/readPackageName.ts";

const extension = ".md";

/**
 * The path of the text a package specifier names where that package exports its
 * texts, without `.md`, as `readings` names it; none for any other reference.
 */
export function readInstructionPath(reference: string): string | undefined {
  const directory = formatTextReference(readPackageName(reference), "");

  return reference.startsWith(directory) && reference.endsWith(extension)
    ? reference.slice(directory.length, -extension.length)
    : undefined;
}
