import { posix } from "node:path";

import { resolveListOption } from "@auaust/nexus/options";
import { isNonEmptyArray, iterable, toArray } from "@auaust/toolkit";
import { filter, flatMap, includes, map, some } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { endsWith, split } from "@auaust/toolkit/string";

import { filesIn, withExtensions } from "#foundation/filesystem";
import { readEnvironmentLanguages } from "#project/environments";
import { toTsconfigGlobs, type TsconfigTarget } from "#project/tsconfig";
import { createTsconfigListWarnings } from "#tools/typescript/operations/createTsconfigListWarnings.ts";
import { isBelow } from "#tools/typescript/utils/isBelow.ts";
import { toTsconfigEnvironment } from "#tools/typescript/utils/toTsconfigEnvironment.ts";
import type { EnvironmentInstance } from "#batiment/environments";
import type { LanguageEntry } from "#batiment/languages";
import type { JsonEdit } from "#foundation/json";
import type { LoadedConfig } from "#project/config";
import type { Directories, Directory, Files, Glob } from "#types";

function listChildDirectories(files: Files, dir: Directory): Directories {
  return toArray(
    iterable.unique(
      iterable.filterMap(files, (file) => {
        if (!isBelow(dir, file)) {
          return;
        }

        const [child, ...rest] = split(file.slice(dir.length + 1), "/");

        return rest.length === 0 ? undefined : `${dir}/${child}`;
      }),
    ),
  );
}

interface KeptPlacements {
  readonly dirs: Directories;
  readonly files: Files;
}

interface LevelExclusion {
  readonly files: Files;
  readonly languages: readonly LanguageEntry[];
}

function excludeLevel(
  dir: Directory,
  kept: Files,
  { files, languages }: LevelExclusion,
): readonly Glob[] {
  const extensions = flatMap(languages, (language) => language.extensions);

  if (!some(kept, (file) => posix.dirname(file) === dir)) {
    return map(languages, (language) => {
      return withExtensions(`${dir}/*`, language.extensions);
    });
  }

  return filter(files, (file) => {
    return (
      posix.dirname(file) === dir &&
      !includes(kept, file) &&
      some(extensions, (extension) => endsWith(file, extension))
    );
  });
}

function excludeAround(
  dir: Directory,
  kept: KeptPlacements,
  level: LevelExclusion,
): readonly Glob[] {
  if (!some([...kept.dirs, ...kept.files], (path) => isBelow(dir, path))) {
    return [`${dir}/**`];
  }

  return [
    ...excludeLevel(dir, kept.files, level),
    ...flatMap(
      filter(listChildDirectories(level.files, dir), (child) => {
        return !includes(kept.dirs, child);
      }),
      (child) => {
        return excludeAround(child, kept, level);
      },
    ),
  ];
}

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
