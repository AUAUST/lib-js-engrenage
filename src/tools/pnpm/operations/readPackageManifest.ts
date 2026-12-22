import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { packageJsonFile } from "#constants";
import { parseJson } from "#foundation/json";
import { validate } from "#foundation/options";
import { packageManifestSchema } from "#tools/pnpm/config/schemas/packageManifestSchema.ts";
import type { PackageManifest } from "#tools/pnpm/types";
import type { Directory } from "#types";

/**
 * The package name, executables and peer dependencies of the package
 * at `directory`.
 */
export async function readPackageManifest(
  directory: Directory,
): Promise<PackageManifest> {
  const path = join(directory, packageJsonFile);

  const content = await readFile(path, "utf-8");

  return validate(packageManifestSchema, parseJson(content, path), path);
}
