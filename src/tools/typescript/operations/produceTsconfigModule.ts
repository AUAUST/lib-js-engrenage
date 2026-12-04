import { resolveTsconfigExecution } from "#tools/typescript/operations/resolveTsconfigExecution.ts";
import type { JsonEdit } from "#foundation/json/index.ts";
import type { LoadedConfig } from "#project/config/index.ts";
import type { TsconfigTarget } from "#project/tsconfig/index.ts";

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
