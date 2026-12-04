import { resolveTsconfigExecution } from "#tools/typescript/operations/resolveTsconfigExecution.ts";
import type { JsonEdit } from "#foundation/json";
import type { LoadedConfig } from "#project/config";
import type { TsconfigTarget } from "#project/tsconfig";

export async function produceTsconfigModule(
  config: LoadedConfig,
  target: TsconfigTarget,
): Promise<readonly JsonEdit[]> {
  const { key } = target;

  if (key === "base") {
    return [];
  }

  const execution = await resolveTsconfigExecution(config, {
    key,
    scope: target.scope,
  });

  if (execution?.module === undefined) {
    return [];
  }

  const { bundled } = execution;

  return [
    {
      path: ["compilerOptions", "module"],
      value: bundled ? "ESNext" : "NodeNext",
    },
    {
      path: ["compilerOptions", "moduleResolution"],
      value: bundled ? "Bundler" : "NodeNext",
    },
  ];
}
