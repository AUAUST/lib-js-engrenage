import { engrenage } from "#constants";
import { resolvePackageRoot } from "#foundation/data";
import type { MetalbrainPackage } from "#metalbrain/facts";

/**
 * Engrenage, the package shipping metalbrain's own instructions.
 */
export function resolveMetalbrainPackage(): MetalbrainPackage {
  return { name: engrenage, root: resolvePackageRoot(engrenage) };
}
