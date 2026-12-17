import { resolve } from "node:path";

import type { EnvironmentOptions } from "vite";

import { getOwn, mapValues } from "@auaust/toolkit/object";

import { resolveBuildTarget, type Runtime } from "#project/baseline";
import { hostConsumers } from "#tools/vite/constants";
import type { ResolvedExecution } from "#project/environments";
import type { Plugin } from "#tools/vite/types";
import type { Directory } from "#types";

function targetEnvironment(runtime: Runtime | undefined): EnvironmentOptions {
  return runtime === undefined
    ? {}
    : {
        build: { target: resolveBuildTarget(runtime) },
      };
}

function configureEnvironment(
  options: EnvironmentOptions,
  execution: ResolvedExecution | undefined,
  targeted: boolean,
): EnvironmentOptions {
  const consumer = (
    options.consumer === undefined && execution?.globals !== undefined
  )
    ? getOwn(hostConsumers, execution.globals)
    : undefined;

  return {
    ...(consumer === undefined ? {} : { consumer }),
    ...targetEnvironment(
      targeted || options.build?.target !== undefined
        ? undefined
        : execution?.runtime,
    ),
  };
}

/**
 * Configures each Vite environment by the engrenage environment it runs, where
 * the config states neither a top-level nor its own value: the client by the
 * environment `resolveRootRuntime` finds at the config's root, any other named
 * after one by its host's consumer and its runtime's build target. Vite merges
 * the top-level target's list into each environment's, so none is set there.
 */
export function createEnvironmentRuntimesPlugin(
  name: string,
  {
    execution,
    resolveRootRuntime,
  }: {
    execution: Readonly<Record<string, ResolvedExecution>>;
    resolveRootRuntime(root: Directory): Promise<Runtime | undefined>;
  },
): Plugin {
  return {
    name,
    enforce: "post",
    async config(config) {
      const targeted = config.build?.target !== undefined;

      const { client, ...others } = config.environments ?? {};

      const clientRuntime = targeted || client?.build?.target !== undefined
        ? undefined
        : await resolveRootRuntime(resolve(config.root ?? ""));

      return {
        environments: {
          ...mapValues(others, (options, key) => {
            return configureEnvironment(
              options,
              getOwn(execution, key),
              targeted,
            );
          }),
          client: targetEnvironment(clientRuntime),
        },
      };
    },
  };
}
