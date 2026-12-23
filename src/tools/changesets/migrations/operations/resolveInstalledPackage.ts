import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";

import { looseObject, string } from "valibot";

import { findInstalledManifest } from "#foundation/data";
import { parseJson } from "#foundation/json";
import { validate } from "#foundation/options";
import { changelogFile } from "#tools/changesets/constants";
import type { InstalledPackage } from "#tools/changesets/migrations/types";
import type { Directory } from "#types";

const versionSchema = looseObject({ version: string() });

/**
 * The package `name` as the project at `root` resolves it, its own package
 * included when its exports allow self-reference; `undefined` when it
 * does not resolve it.
 *
 * @throws {Error} Its manifest holds no version.
 */
export async function resolveInstalledPackage(
  root: Directory,
  name: string,
): Promise<InstalledPackage | undefined> {
  const manifest = findInstalledManifest(root, name);

  if (manifest == null) {
    return;
  }

  const content = await readFile(manifest, "utf-8");

  const {
    version,
  } = validate(versionSchema, parseJson(content, manifest), manifest);

  return {
    name,
    manifest,
    version,
    changelog: join(dirname(manifest), changelogFile),
  };
}
