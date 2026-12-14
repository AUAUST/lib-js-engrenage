import { join, relative } from "node:path";

import { entries } from "@auaust/toolkit/object";
import { isString } from "@auaust/toolkit/string";

import { executablesDirectory, modulesDirectory } from "#tools/pnpm/constants";
import type { PackageManifest } from "#tools/pnpm/types";
import type { Directory } from "#types";

/**
 * Each executable of `publishConfig.bin`, else `bin`, as `root` installs it:
 * its path in `node_modules/.bin` and its target relative to it, through the
 * package's symlink so it follows a relink.
 */
export function listExecutableLinks(
  root: Directory,
  { name, bin: source, publishConfig }: PackageManifest,
): { path: string; target: string }[] {
  const bin = publishConfig?.bin ?? source;

  const executables = bin === undefined
    ? []
    : isString(bin)
      ? [[name.replace(/^@[^/]+\//u, ""), bin] as const]
      : entries(bin);

  const directory = join(root, executablesDirectory);

  return executables.map(([executable, file]) => {
    return {
      path: join(directory, executable),
      target: relative(directory, join(root, modulesDirectory, name, file)),
    };
  });
}
