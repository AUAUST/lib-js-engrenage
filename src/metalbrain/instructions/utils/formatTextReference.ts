import { getTextsSubpath } from "#metalbrain/instructions/utils/getTextsSubpath.ts";

/**
 * The reference to the text the package `name` ships as `file`, such as
 * `sections/backlog.md`.
 */
export function formatTextReference(name: string, file: string): string {
  return `${name}${getTextsSubpath(name).slice(1)}/${file}`;
}
