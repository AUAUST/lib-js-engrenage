import {
  readTsconfigValue,
  type TsconfigTarget,
} from "#project/tsconfig/index.ts";
import { resolveTsconfigLibrary } from "#tools/typescript/operations/resolveTsconfigLibrary.ts";
import type { JsonEdit } from "#foundation/json/index.ts";
import type { LoadedConfig } from "#project/config/index.ts";

export async function produceTsconfigLibrary(
  config: LoadedConfig,
  target: TsconfigTarget,
): Promise<readonly JsonEdit[]> {
  if (target.key === "base") {
    return [];
  }

  const removeNoLibrary: JsonEdit = {
    path: ["compilerOptions", "noLib"],
    value: undefined,
  };

  const library = await resolveTsconfigLibrary(config, target);

  if (library !== false) {
    return [
      removeNoLibrary,
      { path: ["compilerOptions", "lib"], value: [...library] },
    ];
  }

  return target.lib === false ||
    (await readTsconfigValue(config, target, ["compilerOptions", "lib"])) !==
      null
    ? [removeNoLibrary]
    : [removeNoLibrary, { path: ["compilerOptions", "lib"], value: undefined }];
}
