import { posix } from "node:path";

import { Minimatch } from "minimatch";

import { find } from "@auaust/toolkit/array";

import { rootScope } from "#batiment/scopes/constants";
import { tsconfigFile } from "#constants";
import type { EnvironmentRegistration } from "#batiment/environments";
import type { TsconfigKey } from "#project/tsconfig";
import type { File } from "#types";

/**
 * The default file of `key`'s tsconfig, from its scope root: in the registration's
 * first directory other than the root or a glob, else `tsconfig.<key>.json`
 * at the root.
 */
export function toDefaultTsconfigFile(
  key: TsconfigKey,
  registration: EnvironmentRegistration | undefined,
): File {
  const directory = find(registration?.dirs, (dir) => {
    return dir !== rootScope && !new Minimatch(dir).hasMagic();
  });

  if (directory === undefined) {
    return `tsconfig.${key}.json`;
  }

  return posix.join(
    directory,
    key === "tests.dist" ? "tsconfig.dist.json" : tsconfigFile,
  );
}
