import type { JsonEdit } from "#foundation/json";
import type { LoadedConfig } from "#project/config";
import type { TsconfigTarget } from "#project/tsconfig";

export function produceTsconfigSkipLibraryCheck(
  _config: LoadedConfig,
  { key }: TsconfigTarget,
): readonly JsonEdit[] {
  return key === "tests.dist"
    ? [{ path: ["compilerOptions", "skipLibCheck"], value: false }]
    : [];
}
