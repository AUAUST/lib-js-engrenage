import type { JsonEdit } from "#foundation/json";
import type { LoadedConfig } from "#project/config";
import type { TsconfigTarget } from "#project/tsconfig";

/**
 * Lets the base tsconfig, and each tsconfig extending it, import modules by
 * their `.ts` and `.tsx` file names, as `#` specifiers do; states `noEmit` in
 * the file, which that option requires, so editors accept it too.
 */
export function produceTsconfigImportExtensions(
  _config: LoadedConfig,
  { key }: TsconfigTarget,
): readonly JsonEdit[] {
  return key === "base"
    ? [
        {
          path: ["compilerOptions", "allowImportingTsExtensions"],
          value: true,
        },
        {
          path: ["compilerOptions", "noEmit"],
          value: true,
        },
      ]
    : [];
}
