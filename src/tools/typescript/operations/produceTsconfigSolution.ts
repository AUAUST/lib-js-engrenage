import { map } from "@auaust/toolkit/array";

import { toTsconfigSpecifier, type TsconfigTarget } from "#project/tsconfig";
import { partitionInstanceTsconfigs } from "#tools/typescript/operations/partitionInstanceTsconfigs.ts";
import type { JsonEdit } from "#foundation/json";
import type { LoadedConfig } from "#project/config";

export async function produceTsconfigSolution(
  config: LoadedConfig,
  { key, file }: TsconfigTarget,
): Promise<readonly JsonEdit[]> {
  if (key !== "base") {
    return [];
  }

  const { checked } = await partitionInstanceTsconfigs(config);

  return [
    {
      path: ["files"],
      value: [],
    },
    {
      path: ["references"],
      value: map(checked, (referenced) => {
        return { path: toTsconfigSpecifier(file, referenced) };
      }),
    },
  ];
}
