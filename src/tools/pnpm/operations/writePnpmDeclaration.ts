import { toArray } from "@auaust/toolkit/array";

import { jsonIndentation } from "#project/format/constants.ts";
import {
  writePackageJsonValue,
  type PackageJson,
} from "#project/package/index.ts";
import type { File } from "#types/File.ts";

export function writePnpmDeclaration(
  content: string,
  path: File,
  packageJson: PackageJson,
  version: string,
): string {
  const [
    declared,
    ...others
  ] = toArray(packageJson.optional.devEngines?.packageManager);

  if (others.length > 0) {
    throw new Error(
      `${path} lists several devEngines.packageManager entries: update the pnpm one by hand`,
    );
  }

  const current = declared?.name === "pnpm" ? declared : undefined;

  return writePackageJsonValue(
    content,
    path,
    ["devEngines", "packageManager"],
    {
      ...current,
      name: "pnpm",
      version: `^${version}`,
      onFail: current?.onFail ?? "download",
    },
    jsonIndentation,
  );
}
