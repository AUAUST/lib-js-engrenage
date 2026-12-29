import { resolveListOption } from "@auaust/nexus/options";
import { isNonEmptyArray, iterable, toArray } from "@auaust/toolkit";
import { map, some } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { filesIn } from "#foundation/filesystem";
import { readEnvironmentLanguages } from "#project/environments";
import { toTsconfigGlobs, type TsconfigTarget } from "#project/tsconfig";
import { createTsconfigListWarnings } from "#tools/typescript/operations/createTsconfigListWarnings.ts";
import { excludeAround } from "#tools/typescript/utils/excludeAround.ts";
import { isBelow } from "#tools/typescript/utils/isBelow.ts";
import { toTsconfigEnvironment } from "#tools/typescript/utils/toTsconfigEnvironment.ts";
import type { EnvironmentInstance } from "#batiment/environments";
import type { JsonEdit } from "#foundation/json";
import type { LoadedConfig } from "#project/config";
import type { Directory, Glob } from "#types";

async function listNestedPlacements(
  config: LoadedConfig,
  instance: EnvironmentInstance | undefined,
): Promise<readonly Glob[]> {
  if (instance === undefined) {
    return [];
  }

  const languages = await readEnvironmentLanguages(
    await config.context.scope(instance.scope),
    instance.environment,
  );

  const kept = [...instance.dirs, ...instance.files];

  const excluded = await awaitAll(
    map(instance.nested, async ({ dir }) => {
      const files = some(kept, (path) => isBelow(dir, path))
        ? await config.context.filesystem.list(dir)
        : [];

      // @debt the directories present at sync spell out the subtree around its own placements, and the files present at sync the levels holding its file placements, so a directory or file added there leaves the tsconfig stale until the next sync, which `sync --check` reports
      return excludeAround(dir, instance, { files, languages });
    }),
  );

  return toArray(iterable.unique(iterable.flat(excluded)));
}

async function listScopeFixtures(
  config: LoadedConfig,
  scope: Directory,
): Promise<readonly Glob[]> {
  const scoped = await config.context.scope(scope);

  const tests = await scoped.resolve("tests");

  return filesIn(tests.dirs, tests.fixtures);
}

async function createDefaultExclude(
  config: LoadedConfig,
  { key, file, scope, instance }: TsconfigTarget,
): Promise<() => readonly string[]> {
  const name = toTsconfigEnvironment(key);

  const fixtures = name === "tests"
    ? await listScopeFixtures(config, scope)
    : [];

  const nested = await listNestedPlacements(config, instance);

  return () => toTsconfigGlobs(file, [...fixtures, ...nested]);
}

export async function produceTsconfigExclude(
  config: LoadedConfig,
  target: TsconfigTarget,
): Promise<readonly JsonEdit[]> {
  const { key, exclude: option } = target;

  if (key === "base") {
    return [];
  }

  const exclude = resolveListOption(
    option,
    await createDefaultExclude(config, target),
    await createTsconfigListWarnings(config, key, "exclude"),
  );

  const isDefault = option == null || option === true;

  if (exclude === false || (!isNonEmptyArray(exclude) && isDefault)) {
    return [];
  }

  return [{ path: ["exclude"], value: [...exclude] }];
}
