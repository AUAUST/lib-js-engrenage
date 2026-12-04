import { posix } from "node:path";

import type { Directory } from "#types";

export function getAliasTarget(scope: Directory, path: string): string {
  return `./${posix.relative(scope, path)}`;
}
