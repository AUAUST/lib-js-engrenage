import type { PackageName } from "#types";

export function isPackageAlias(packageName: PackageName, alias: string) {
  return alias === packageName || alias.startsWith(`${packageName}/`);
}
