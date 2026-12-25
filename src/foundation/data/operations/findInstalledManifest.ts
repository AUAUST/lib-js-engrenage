import { findPackageJSON } from "node:module";

import { isError } from "@auaust/toolkit/error";
import { get } from "@auaust/toolkit/object";

import { createResolutionBase } from "#foundation/data/utils/createResolutionBase.ts";
import type { Directory, File, PackageName } from "#types";

/**
 * The manifest of the package `name` as the project at `root` resolves it, its
 * own included when its exports allow self-reference, unless `selfReference` is
 * `false`; `undefined` when it does not resolve it.
 */
export function findInstalledManifest(
  root: Directory,
  name: PackageName,
  { selfReference }: { selfReference?: boolean | undefined } = {},
): File | undefined {
  try {
    return findPackageJSON(name, createResolutionBase(root, selfReference));
  } catch (error) {
    if (isError(error) && get(error, "code") === "ERR_MODULE_NOT_FOUND") {
      return;
    }

    throw error;
  }
}
