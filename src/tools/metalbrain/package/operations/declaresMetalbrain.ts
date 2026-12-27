import { some } from "@auaust/toolkit/array";
import { includes } from "@auaust/toolkit/string";

import { metalbrain, packageJsonFile } from "#constants";
import { readTextFile, resolve } from "#foundation/filesystem";
import { readJsonValue } from "#foundation/json";
import { dependencyFields } from "#project/package/constants";
import type { Directory } from "#types";

/**
 * Whether the `package.json` in `directory` declares metalbrain's package.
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
    includes(content, metalbrain) &&
    some(dependencyFields, (field) => {
      return (
        readJsonValue(content, manifest, [field, metalbrain]) !== undefined
      );
    })
  );
}
