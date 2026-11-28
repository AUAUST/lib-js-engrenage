import { posix } from "node:path";

/**
 * Whether `reference` names a supporting file of the skill at `skillReference`:
 * a file in the directory named after the skill beside it.
 */
export function isSupportingReference(
  reference: string,
  skillReference: string,
): boolean {
  const { dir, name } = posix.parse(skillReference);

  return posix.dirname(reference) === `${dir}/${name}`;
}
