import { entries } from "@auaust/toolkit/object";
import { isString } from "@auaust/toolkit/string";

import type { PackageManifest } from "#tools/pnpm/types";

/**
 * Each executable of `publishConfig.bin`, else `bin`, with its file relative
 * to the package.
 *
 * @pure
 */
export function listExecutables({
  name,
  bin: source,
  publishConfig,
}: PackageManifest): (readonly [executable: string, file: string])[] {
  const bin = publishConfig?.bin ?? source;

  if (bin === undefined) {
    return [];
  }

  return isString(bin) ? [[name.replace(/^@[^/]+\//u, ""), bin]] : entries(bin);
}
