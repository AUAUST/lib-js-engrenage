import { startsWith } from "@auaust/toolkit/string";

import { relativeToTsconfig } from "#project/tsconfig/utils/relativeToTsconfig.ts";
import type { File } from "#types";

export function toTsconfigSpecifier(tsconfig: File, target: string): string {
  const relative = relativeToTsconfig(tsconfig, target);

  return startsWith(relative, "..") ? relative : `./${relative}`;
}
