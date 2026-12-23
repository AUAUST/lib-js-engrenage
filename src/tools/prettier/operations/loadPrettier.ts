import { existsSync } from "node:fs";
import { createRequire } from "node:module";

import type { format, getFileInfo, resolveConfig } from "prettier";

import { some } from "@auaust/toolkit/array";

import { packageJsonFile, prettier } from "#constants";
import { resolve } from "#foundation/filesystem";
import type { Directory } from "#types";

interface Prettier {
  format: typeof format;
  getFileInfo: typeof getFileInfo;
  resolveConfig: typeof resolveConfig;
}

// @debt `require` of the project's prettier loads it synchronously; a dynamic `import` would make this async
/**
 * The project's Prettier, `undefined` until it is installed. Node remembers a
 * failed `require` for the process's lifetime, so a missing package is never
 * required: one installed later still loads.
 */
export function loadPrettier(root: Directory): Prettier | undefined {
  const require = createRequire(resolve(root, packageJsonFile));

  const installed = some(require.resolve.paths(prettier) ?? [], (directory) => {
    return existsSync(resolve(directory, prettier));
  });

  return installed ? require(prettier) : undefined;
}
