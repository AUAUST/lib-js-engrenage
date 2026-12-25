import { pathToFileURL } from "node:url";

import { packageJsonFile } from "#constants";
import { resolve } from "#foundation/filesystem";
import type { Directory } from "#types";

/**
 * The URL packages of the project at `root` resolve from; without `selfReference`,
 * in `node_modules`, outside its package scope, so its own name finds the
 * installed package.
 */
export function createResolutionBase(
  root: Directory,
  selfReference = true,
): URL {
  return pathToFileURL(
    selfReference
      ? resolve(root, packageJsonFile)
      : resolve(root, "node_modules", packageJsonFile),
  );
}
