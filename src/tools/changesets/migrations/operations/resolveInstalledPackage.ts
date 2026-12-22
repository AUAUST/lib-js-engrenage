import { readFile } from "node:fs/promises";
import { findPackageJSON } from "node:module";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

import { looseObject, string } from "valibot";

import { isError } from "@auaust/toolkit/error";
import { get } from "@auaust/toolkit/object";

import { packageJsonFile } from "#constants";
import { resolve } from "#foundation/filesystem";
import { parseJson } from "#foundation/json";
import { validate } from "#foundation/options";
import { changelogFile } from "#tools/changesets/constants";
import type { InstalledPackage } from "#tools/changesets/migrations/types";
import type { Directory, File } from "#types";

const versionSchema = looseObject({ version: string() });

function isModuleNotFound(error: unknown): boolean {
  return isError(error) && get(error, "code") === "ERR_MODULE_NOT_FOUND";
}

function findManifest(root: Directory, name: string): File | undefined {
  try {
    return findPackageJSON(name, pathToFileURL(resolve(root, packageJsonFile)));
  } catch (error) {
    if (isModuleNotFound(error)) {
      return;
    }

    throw error;
  }
}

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
  const manifest = findManifest(root, name);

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
