import {
  metalbrain,
  metalbrainPackage,
} from "#metalbrain/instructions/constants";

/**
 * The subpath under which the package `name` exports its instruction texts: its
 * own root for metalbrain's package, its metalbrain directory for any other.
 */
export function getTextsSubpath(name: string): "." | `./${typeof metalbrain}` {
  return name === metalbrainPackage ? "." : `./${metalbrain}`;
}
