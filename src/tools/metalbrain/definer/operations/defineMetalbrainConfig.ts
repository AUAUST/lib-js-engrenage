import { isFunction, once } from "@auaust/toolkit";
import { deduplicate } from "@auaust/toolkit/array";
import type { MetalbrainInput } from "@auaust/metalbrain/config";

import { engrenage } from "#constants";
import { createRootedDefiner } from "#foundation/config";
import { createHookGuards } from "#tools/metalbrain/adapters/createHookGuards.ts";
import { createHostFunctions } from "#tools/metalbrain/adapters/createHostFunctions.ts";
import { claudePermissions as ownPermissions } from "#tools/metalbrain/claude/constants";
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
  { github, claudePermissions, ...options }: MetalbrainDefinition = {},
): MetalbrainInput {
  // @debt `engrenage sync --check` runs on a copy of this config, whose staged files these answers miss
  const load = once(loadProject);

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
        listContributingPackages,
      } = await import("#tools/metalbrain/operations/listContributingPackages.ts");

      return listContributingPackages(await load());
    },
    async localFiles() {
      const {
        listLocalFilePatterns,
      } = await import("#tools/metalbrain/operations/listLocalFilePatterns.ts");

      return listLocalFilePatterns(await load());
    },
    async foreignDirectives() {
      const {
        listForeignDirectives,
      } = await import("#tools/metalbrain/operations/listForeignDirectives.ts");

      return listForeignDirectives(await load());
    },
    async claudePermissions() {
      const stated = isFunction(claudePermissions)
        ? await claudePermissions()
        : claudePermissions;

      return {
        ...stated,
        deny: deduplicate([...ownPermissions.deny, ...(stated?.deny ?? [])]),
      };
    },
    host: {
      package: engrenage,
      ...createHostFunctions(load),
      ...createHookGuards(),
    },
  };
}
