import type { JsonEdit } from "#foundation/json";
import type { LoadedConfig } from "#project/config";
import type { TsconfigTarget } from "#project/tsconfig";

export function produceTsconfigTarget(
  _config: LoadedConfig,
  { key }: TsconfigTarget,
): readonly JsonEdit[] {
  if (key === "base") {
    return [];
  }

  return [{ path: ["compilerOptions", "target"], value: "ESNext" }];
}
