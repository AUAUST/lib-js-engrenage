import type { Directory, PackageName } from "#types";

export interface ResolvedCache {
  readonly dir: Directory;
  for(packageName: PackageName): Directory;
}
