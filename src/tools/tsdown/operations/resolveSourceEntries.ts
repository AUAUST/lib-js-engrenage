import {
  resolveExportPaths,
  type PackageJson,
} from "#project/package/index.ts";
import {
  resolvePathAliases,
  type PathAliases,
  type Tsconfig,
} from "#project/tsconfig/index.ts";
import type { Directory } from "#types/Directory.ts";
import type { File } from "#types/File.ts";

export async function resolveSourceEntries({
  packageJson,
  root,
  exposed,
  tsconfig,
}: {
  packageJson: PackageJson;
  root: Directory;
  exposed: Readonly<Record<string, File>> | undefined;
  tsconfig: Tsconfig;
}): Promise<PathAliases> {
  const { name } = packageJson;

  return resolvePathAliases(
    name,
    exposed === undefined ? tsconfig.paths : resolveExportPaths(name, exposed),
    root,
  );
}
