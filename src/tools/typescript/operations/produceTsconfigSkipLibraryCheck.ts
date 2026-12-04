import type { JsonEdit } from "#foundation/json/index.ts";
import type { LoadedConfig } from "#project/config/index.ts";
import type { TsconfigTarget } from "#project/tsconfig/index.ts";

export function produceTsconfigSkipLibraryCheck(
  _config: LoadedConfig,
  { key }: TsconfigTarget,
): readonly JsonEdit[] {
  return key === "tests.dist"
    ? [{ path: ["compilerOptions", "skipLibCheck"], value: false }]
    : [];
}
