import { startsWith } from "@auaust/toolkit/string";

import type { PackageName } from "#types";

export function isPackageAlias(packageName: PackageName, alias: string) {
  return alias === packageName || startsWith(alias, `${packageName}/`);
}
