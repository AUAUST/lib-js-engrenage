import { metalbrain, packageJsonFile } from "#constants";
import { readTextFile, resolve } from "#foundation/filesystem";
import { readJsonValue } from "#foundation/json";
import { dependencyFields } from "#project/package/constants";
import type { Directory } from "#types";

/**
 * Whether the `package.json` in `directory` declares metalbrain's own package,
 * which then runs in place of engrenage's copy.
 *
 * @throws {Error} It names the package but is no valid JSON.
 */
export async function declaresMetalbrain(
  directory: Directory,
): Promise<boolean> {
  const manifest = resolve(directory, packageJsonFile);

  const content = await readTextFile(manifest);

  return (
    content !== undefined &&
    content.includes(metalbrain) &&
    dependencyFields.some((field) => {
      return (
        readJsonValue(content, manifest, [field, metalbrain]) !== undefined
      );
    })
  );
}
