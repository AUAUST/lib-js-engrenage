import { posix } from "node:path";

import { toTsconfigSpecifier, type TsconfigTarget } from "#project/tsconfig";
import type { JsonEdit } from "#foundation/json";
import type { LoadedConfig } from "#project/config";

/**
 * Roots an environment tsconfig lying below its scope's root at that root, the
 * `rootDir` it would default to there, since TypeScript defaults it to the
 * tsconfig's directory, which its `include` leaves for files outside it.
 */
export function produceTsconfigRootDir(
  _config: LoadedConfig,
  { key, scope, file }: TsconfigTarget,
): readonly JsonEdit[] {
  if (key === "base") {
    return [];
  }

  const rootDir = posix.dirname(file) === scope
    ? undefined
    : toTsconfigSpecifier(file, scope);

  return [{ path: ["compilerOptions", "rootDir"], value: rootDir }];
}
