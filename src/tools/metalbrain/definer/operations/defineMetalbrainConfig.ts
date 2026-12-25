import { isFunction } from "@auaust/toolkit";
import { once } from "@auaust/toolkit/function";

import { createRootedDefiner } from "#foundation/config";
import { ownFeatures } from "#metalbrain/commands/constants";
import { createHookGuards } from "#tools/metalbrain/adapters/createHookGuards.ts";
import { createHostFunctions } from "#tools/metalbrain/adapters/createHostFunctions.ts";
import type { MetalbrainInput } from "#metalbrain/config";
import type { LoadedConfig } from "#project/config";
import type {
  MetalbrainDefinition,
  ProjectAgents,
} from "#tools/metalbrain/types";

/**
 * Returns metalbrain's configuration, `options` beside what engrenage's config
 * states and engrenage's answers as its `host`, that config loaded only once an
 * option or answer needs it. `.at(root)` takes the config of the project holding
 * `root`, a directory or a file URL such as `import.meta.url`.
 */
export const defineMetalbrainConfig = createRootedDefiner(
  defineMetalbrainConfigAt,
  async (directory): Promise<LoadedConfig> => {
    const { loadConfig } = await import("#project/config");

    return loadConfig(directory);
  },
);

function defineMetalbrainConfigAt(
  loadProject: () => Promise<LoadedConfig>,
  { github, ...options }: MetalbrainDefinition = {},
): MetalbrainInput {
  // @debt `engrenage sync --check` runs on a copy of this config, whose staged files these answers miss
  const load = once(async () => {
    const {
      refuseMovedOptions,
    } = await import("#tools/metalbrain/operations/refuseMovedOptions.ts");

    const config = await loadProject();

    await refuseMovedOptions(config);

    return config;
  });

  function readAgents<Value>(read: (agents: ProjectAgents) => Value) {
    return async () => {
      const config = await load();

      return read(await config.resolve("agents"));
    };
  }

  return {
    async codeFiles() {
      const {
        loadCodeFiles,
      } = await import("#tools/metalbrain/operations/loadCodeFiles.ts");

      return loadCodeFiles(await load());
    },
    ...options,
    preferred: readAgents(({ preferred }) => {
      return preferred && [...preferred];
    }),
    attribution: readAgents(({ attribution }) => attribution),
    instructionFiles: readAgents(({ instructionFiles }) => instructionFiles),
    async github() {
      const {
        loadGithubOptions,
      } = await import("#tools/metalbrain/operations/loadGithubOptions.ts");

      return loadGithubOptions(
        await load(),
        isFunction(github) ? await github() : github,
      );
    },
    async extensions() {
      const {
        listInstructionPackages,
      } = await import("#tools/metalbrain/operations/listInstructionPackages.ts");

      return listInstructionPackages(await load());
    },
    host: {
      ...createHostFunctions(load, { except: ownFeatures }),
      ...createHookGuards(),
    },
  };
}
