import type { PackageName } from "#types/PackageName.ts";

export function isPackageAlias(packageName: PackageName, alias: string) {
  return alias === packageName || alias.startsWith(`${packageName}/`);
}
