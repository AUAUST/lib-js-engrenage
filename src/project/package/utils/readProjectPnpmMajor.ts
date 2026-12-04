import { parseVersion } from "#project/package/utils/parseVersion.ts";
import { readProjectPnpmVersion } from "#project/package/utils/readProjectPnpmVersion.ts";
import type { PackageJson } from "#project/package/types/PackageJson.ts";

/**
 * The major of the pnpm version `readProjectPnpmVersion` reads; `undefined` when
 * it reads none or the version holds no digit.
 */
export function readProjectPnpmMajor(
  packageJson: PackageJson,
): number | undefined {
  const version = readProjectPnpmVersion(packageJson);

  return version === undefined ? undefined : parseVersion(version)?.major;
}
