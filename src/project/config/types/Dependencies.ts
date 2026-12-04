import type { KnownPackageName, PackageName } from "#types";

export interface Dependencies {
  hasDependency(name: PackageName): name is KnownPackageName;
}
