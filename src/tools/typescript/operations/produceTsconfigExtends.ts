import { resolveListOption } from "@auaust/nexus/options";

import { engrenage } from "#constants";
import { resolveEnvironmentTsconfig } from "#project/environments";
import { toTsconfigSpecifier, type TsconfigTarget } from "#project/tsconfig";
import { createTsconfigListWarnings } from "#tools/typescript/operations/createTsconfigListWarnings.ts";
import type { JsonEdit } from "#foundation/json";
import type { LoadedConfig } from "#project/config";

async function createDefaultExtends(
  config: LoadedConfig,
  { key, file }: TsconfigTarget,
): Promise<() => readonly string[]> {
  if (key === "base") {
    const { published } = await config.resolve("traits");

    return () => {
      return published
        ? [`${engrenage}/tsconfig/library.json`]
        : [`${engrenage}/tsconfig/base.json`];
    };
  }

  const typescript = await config.resolve("typescript");

  const { file: parent } = key === "tests.dist"
    ? await resolveEnvironmentTsconfig(config, "tests")
    : typescript.tsconfig;

  return () => {
    return parent === undefined ? [] : [toTsconfigSpecifier(file, parent)];
  };
}

export async function produceTsconfigExtends(
  config: LoadedConfig,
  target: TsconfigTarget,
): Promise<readonly JsonEdit[]> {
  const bases = resolveListOption(
    target.extends,
    await createDefaultExtends(config, target),
    await createTsconfigListWarnings(config, target.key, "extends"),
  );

  if (bases === false) {
    return [];
  }

  return [
    {
      path: ["extends"],
      value: bases.length === 1 ? bases[0] : [...bases],
    },
  ];
}
