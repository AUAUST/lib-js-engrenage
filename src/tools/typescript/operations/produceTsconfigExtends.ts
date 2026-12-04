import { engrenage } from "#constants";
import { resolveListOption } from "#foundation/options/index.ts";
import { resolveEnvironmentTsconfig } from "#project/environments/index.ts";
import {
  toTsconfigSpecifier,
  type TsconfigTarget,
} from "#project/tsconfig/index.ts";
import { toTsconfigOptionPath } from "#tools/typescript/utils/toTsconfigOptionPath.ts";
import type { JsonEdit } from "#foundation/json/index.ts";
import type { LoadedConfig } from "#project/config/index.ts";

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
    `${toTsconfigOptionPath(target.key)}.extends`,
    config.context.reporter,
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
