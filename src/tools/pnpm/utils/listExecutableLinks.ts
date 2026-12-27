import { join, relative } from "node:path";

import { map } from "@auaust/toolkit/array";

import { executablesDirectory, modulesDirectory } from "#tools/pnpm/constants";
import { listExecutables } from "#tools/pnpm/utils/listExecutables.ts";
import type { PackageManifest } from "#tools/pnpm/types";
import type { Directory } from "#types";

/**
 * Each executable `manifest` declares, as `root` installs it: its path in
 * `node_modules/.bin` and its target relative to it, through the package's
 * symlink so it follows a relink.
 */
export function listExecutableLinks(
  root: Directory,
  manifest: PackageManifest,
): { path: string; target: string }[] {
  const directory = join(root, executablesDirectory);

  return map(listExecutables(manifest), ([executable, file]) => {
    return {
      path: join(directory, executable),
      target: relative(
        directory,
        join(root, modulesDirectory, manifest.name, file),
      ),
    };
  });
}
