import { eslintFixTrap } from "#tools/metalbrain/adapters/eslintFixTrap.ts";
import type { HookGuards } from "#metalbrain/claude";
import type { SourceProvider } from "#metalbrain/commands";
import type { LoadedConfig } from "#project/config";

/**
 * Finds the engrenage projects metalbrain runs in, each part loading its code
 * when called, `checkStop` answering whether a gated run may stop.
 */
export function createSourceProvider({
  checkStop,
}: Required<Pick<HookGuards, "checkStop">>): SourceProvider {
  const guards: HookGuards = {
    async findGateBypass(command) {
      const { findHookBypass } = await import("#tools/git");

      return findHookBypass(command);
    },
    listBinaryTraps() {
      return [eslintFixTrap];
    },
    checkStop,
  };

  async function createSource(config: Promise<LoadedConfig>) {
    const [loaded, { createProjectSource }] = await Promise.all([
      config,
      import("#tools/metalbrain/adapters/createProjectSource.ts"),
    ]);

    return createProjectSource(loaded);
  }

  return {
    async load(directory, { validated = true, reporter } = {}) {
      if (directory === undefined) {
        const { loadRunConfig } = await import("#tools/extendo");

        return createSource(loadRunConfig({ validated }));
      }

      const {
        loadConfig,
        loadValidatedConfig,
      } = await import("#project/config");

      const load = validated ? loadValidatedConfig : loadConfig;

      return createSource(
        load(directory, reporter === undefined ? {} : { reporter }),
      );
    },
    loadGuards() {
      return Promise.resolve(guards);
    },
    async readRepository(root) {
      const { readManifestRepository } = await import("#tools/github");

      return readManifestRepository(root);
    },
  };
}
