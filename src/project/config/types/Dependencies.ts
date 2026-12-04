import type { KnownPackageName } from "#types/KnownPackageName.ts";
import type { PackageName } from "#types/PackageName.ts";

export interface Dependencies {
  hasDependency(name: PackageName): name is KnownPackageName;
}
