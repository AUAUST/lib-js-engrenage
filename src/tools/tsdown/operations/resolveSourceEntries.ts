import { resolveExportPaths, type PackageJson } from "#project/package";
import {
  resolvePathAliases,
  type PathAliases,
  type Tsconfig,
} from "#project/tsconfig";
import type { Directory, File } from "#types";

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
