import type { Directory } from "#types/Directory.ts";
import type { PackageName } from "#types/PackageName.ts";

export interface ResolvedCache {
  readonly dir: Directory;
  for(packageName: PackageName): Directory;
}
