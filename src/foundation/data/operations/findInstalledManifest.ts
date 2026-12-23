import { findPackageJSON } from "node:module";
import { pathToFileURL } from "node:url";

import { isError } from "@auaust/toolkit/error";
import { get } from "@auaust/toolkit/object";

import { packageJsonFile } from "#constants";
import { resolve } from "#foundation/filesystem";
import type { Directory, File, PackageName } from "#types";

/**
 * The manifest of the package `name` as the project at `root` resolves it,
 * its own included when its exports allow self-reference; `undefined` when
 * it does not resolve it.
 */
export function findInstalledManifest(
  root: Directory,
  name: PackageName,
): File | undefined {
  try {
    return findPackageJSON(name, pathToFileURL(resolve(root, packageJsonFile)));
  } catch (error) {
    if (isError(error) && get(error, "code") === "ERR_MODULE_NOT_FOUND") {
      return;
    }

    throw error;
  }
}
