import { resolveListOption } from "@auaust/nexus/options";
import { isArray, isString, iterable } from "@auaust/toolkit";
import { filter, toArray } from "@auaust/toolkit/array";
import type { Reporter } from "@auaust/extendo/reports";

import { engrenage } from "#constants";
import { includesEsLibrary, type Runtime } from "#project/baseline";
import { apiLibraryGroups } from "#project/baseline/constants";
import { readTsconfigValue, type TsconfigTarget } from "#project/tsconfig";
import { createTsconfigListWarnings } from "#tools/typescript/operations/createTsconfigListWarnings.ts";
import { resolveTsconfigExecution } from "#tools/typescript/operations/resolveTsconfigExecution.ts";
import { resolveTsconfigLibrary } from "#tools/typescript/operations/resolveTsconfigLibrary.ts";
import type { JsonEdit } from "#foundation/json";
import type { LoadedConfig } from "#project/config";
import type { ResolvedExecution } from "#project/environments";
import type { Directory } from "#types";

const apiTypesPrefix = `${engrenage}/apis/`;

async function createDefaultTypes(
  config: LoadedConfig,
  target: TsconfigTarget,
  {
    runtime,
    globals,
    apis,
    bundled,
  }: {
    runtime: Runtime | undefined;
    globals: ResolvedExecution["globals"];
    apis: ResolvedExecution["apis"];
    bundled: boolean;
  },
): Promise<() => readonly string[]> {
  if (runtime === undefined) {
    return () => [];
  }

  const tool = bundled
    ? await resolveToolTypes(config, target.scope, globals)
    : [];

  if (runtime.kind === "node") {
    return () => {
      return ["node", ...tool];
    };
  }

  const library = (
    (await resolveTsconfigLibrary(config, target)) || runtime.lib
  ).map((name) => name.toLowerCase());

  return () => {
    return [
      ...listBaselineTypes(target, apis, library, config.context.reporter),
      ...tool,
    ];
  };
}

/**
 * The types the build tool selected in `scope` gives code of the host `globals`,
 * the tool bundling the environments its execution marks `bundled` there.
 */
async function resolveToolTypes(
  config: LoadedConfig,
  scope: Directory,
  globals: ResolvedExecution["globals"],
): Promise<readonly string[]> {
  if (globals === undefined) {
    return [];
  }

  const scoped = await config.context.scope(scope);

  const tool = await scoped.resolve("build.tool");

  return tool === false ? [] : (tool.types?.[globals] ?? []);
}

function listBaselineTypes(
  target: TsconfigTarget,
  apis: readonly string[],
  library: readonly string[],
  reporter: Reporter,
): readonly string[] {
  // @debt includesEsLibrary only knows the generated editions: a lib it does not know (`esnext.*`, `ESNext`, `DOM`) never counts as including a library group
  return toArray(
    iterable.map(
      iterable.filter(apis, (api) => {
        if (!isLibraryGroup(api)) {
          return true;
        }

        const name = apiLibraryGroups[api].slice(
          "lib.".length,
          -".d.ts".length,
        );

        if (!includesEsLibrary(library, name)) {
          return true;
        }

        reporter.warn(
          `The ${target.key} environment's execution.apis lists ${api}, whose lib ${name} is already in its tsconfig lib: it is left out of types; remove it from execution.apis`,
        );

        return false;
      }),
      (api) => `${apiTypesPrefix}${api}`,
    ),
  );
}

function isLibraryGroup(group: string): group is keyof typeof apiLibraryGroups {
  return group in apiLibraryGroups;
}

async function removeBaselineTypes(
  config: LoadedConfig,
  target: TsconfigTarget,
): Promise<readonly JsonEdit[]> {
  const current = await readTsconfigValue(config, target, [
    "compilerOptions",
    "types",
  ]);

  if (!isArray(current)) {
    return [];
  }

  // @debt the removed prefix is stated apart from what listDefaultTypes writes for a baseline runtime, so a new kind of baseline type must be added in both places
  const kept = filter(current, (type) => {
    return !isString(type) || !type.startsWith(apiTypesPrefix);
  });

  if (kept.length === current.length) {
    return [];
  }

  return [
    {
      path: ["compilerOptions", "types"],
      value: kept.length === 0 ? undefined : kept,
    },
  ];
}

export async function produceTsconfigTypes(
  config: LoadedConfig,
  target: TsconfigTarget,
): Promise<readonly JsonEdit[]> {
  const { key, types: option } = target;

  if (key === "base") {
    return [];
  }

  const execution = await resolveTsconfigExecution(config, {
    key,
    scope: target.scope,
  });

  const runtime = execution?.runtime;

  if (runtime === undefined && (option == null || option === true)) {
    return removeBaselineTypes(config, target);
  }

  const types = resolveListOption(
    option,
    await createDefaultTypes(config, target, {
      runtime,
      globals: execution?.globals,
      apis: execution?.apis ?? [],
      bundled: execution?.bundled ?? false,
    }),
    await createTsconfigListWarnings(config, key, "types"),
  );

  return types === false
    ? []
    : [{ path: ["compilerOptions", "types"], value: [...types] }];
}
