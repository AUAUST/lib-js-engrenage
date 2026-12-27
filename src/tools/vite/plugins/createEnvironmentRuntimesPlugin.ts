import { dirname, resolve } from "node:path";

import type { EnvironmentOptions, UserConfig } from "vite";

import { isArray, isString, toArray } from "@auaust/toolkit";
import { filter, includes, join, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { unique } from "@auaust/toolkit/iterable";
import {
  fromEntries,
  getOwn,
  hasOwn,
  entries as toolkitEntries,
  values,
} from "@auaust/toolkit/object";

import { resolveBuildTarget, type Runtime } from "#project/baseline";
import { hostConsumers } from "#tools/vite/constants";
import type { ResolvedExecution } from "#project/environments";
import type { Plugin } from "#tools/vite/types";
import type { Directory, File } from "#types";

type BuildOptions = NonNullable<EnvironmentOptions["build"]>;

type InputOption = NonNullable<BuildOptions["rolldownOptions"]>["input"];

function listInputOption(input: InputOption | undefined): readonly File[] {
  if (input === undefined) {
    return [];
  }

  return isString(input) || isArray(input) ? toArray(input) : values(input);
}

/**
 * The files a build reads its modules from: its bundler input, else its library
 * entry, else its SSR entry.
 */
function listBuildInputs(build: BuildOptions | undefined): readonly File[] {
  const inputs = listInputOption(
    build?.rolldownOptions?.input ?? build?.rollupOptions?.input,
  );

  if (inputs.length > 0) {
    return inputs;
  }

  const entries = listInputOption(
    build?.lib === false ? undefined : build?.lib?.entry,
  );

  if (entries.length > 0) {
    return entries;
  }

  return isString(build?.ssr) ? [build.ssr] : [];
}

function targetEnvironment(runtime: Runtime | undefined): EnvironmentOptions {
  return runtime === undefined
    ? {}
    : {
        build: { target: resolveBuildTarget(runtime) },
      };
}

/**
 * Sets each Vite environment's unstated consumer, the client's excepted, and
 * build target from the engrenage environment it runs: the one it is named
 * after, else the one placing its inputs' directories, the client's input
 * defaulting to the root's `index.html`. None is set top-level, which Vite merges
 * into each environment's.
 *
 * @throws {Error} An environment's inputs lie in several engrenage environments,
 * or, in a build, one that is not the client resolves none.
 */
export function createEnvironmentRuntimesPlugin(
  name: string,
  {
    execution,
    resolveDirectoryEnvironment,
    resolveUnplacedRuntime,
  }: {
    execution: Readonly<Record<string, ResolvedExecution>>;
    resolveDirectoryEnvironment(
      directory: Directory,
    ): Promise<string | undefined>;
    resolveUnplacedRuntime(): Promise<Runtime | undefined>;
  },
): Plugin {
  async function resolveInputsEnvironment(
    config: UserConfig,
    key: string,
    options: EnvironmentOptions,
  ): Promise<string | undefined> {
    const root = resolve(config.root ?? "");

    const stated = listBuildInputs(options.build);

    const inputs = stated.length > 0 ? stated : listBuildInputs(config.build);

    const files = inputs.length > 0 || key !== "client"
      ? inputs
      : ["index.html"];

    const environments = await awaitAll(
      map(
        [...unique(map(files, (file) => dirname(resolve(root, file))))],
        resolveDirectoryEnvironment,
      ),
    );

    const [
      environment,
      ...others
    ] = [...unique(filter(environments, (found) => found !== undefined))];

    if (others.length > 0) {
      throw new Error(
        `The Vite environment ${key} has inputs in the engrenage environments ${join([environment, ...others], ", ")}: split its inputs, or name it after the environment it runs`,
      );
    }

    return includes(environments, undefined) ? undefined : environment;
  }

  async function configureEnvironment(
    config: UserConfig,
    key: string,
    options: EnvironmentOptions,
    isBuild: boolean,
  ): Promise<EnvironmentOptions> {
    const isClient = key === "client";

    const consumed = isClient || options.consumer !== undefined;

    const targeted = (
      config.build?.target !== undefined || options.build?.target !== undefined
    );

    if (consumed && targeted) {
      return {};
    }

    const environment = hasOwn(execution, key)
      ? key
      : await resolveInputsEnvironment(config, key, options);

    if (environment === undefined && isClient) {
      return targetEnvironment(
        targeted ? undefined : await resolveUnplacedRuntime(),
      );
    }

    if (environment === undefined) {
      if (isBuild) {
        throw new Error(
          `The Vite environment ${key} runs no engrenage environment: name it after one, give it inputs inside one, or state its consumer and build target`,
        );
      }

      return {};
    }

    const { globals, runtime } = getOwn(execution, environment) ?? {};

    const consumer = consumed || globals === undefined
      ? undefined
      : getOwn(hostConsumers, globals);

    return {
      ...(consumer === undefined ? {} : { consumer }),
      ...targetEnvironment(targeted ? undefined : runtime),
    };
  }

  return {
    name,
    enforce: "post",
    async config(config, { command }) {
      const { client = {}, ...others } = config.environments ?? {};

      const entries = await awaitAll(
        map(toolkitEntries({ client, ...others }), async ([key, options]) => {
          return [
            key,
            await configureEnvironment(
              config,
              key,
              options,
              command === "build",
            ),
          ] as const;
        }),
      );

      return {
        environments: fromEntries(entries),
      };
    },
  };
}
