import { engrenage } from "#constants";
import { resolvePackageRoot } from "#foundation/data";

/**
 * The root of the package shipping metalbrain's own instruction fragments.
 */
export function resolveMetalbrainRoot(): URL {
  return resolvePackageRoot(engrenage);
}
