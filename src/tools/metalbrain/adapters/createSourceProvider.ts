import { createHookGuards } from "#tools/metalbrain/adapters/createHookGuards.ts";
import type { SourceProvider } from "#metalbrain/commands";
import type { LoadedConfig } from "#project/config";

/**
 * Finds the engrenage projects metalbrain runs in, each part loading its
 * code when called.
 */
export function createSourceProvider(): SourceProvider {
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
      return Promise.resolve(createHookGuards());
    },
    async readRepository(root) {
      const { readManifestRepository } = await import("#tools/github");

      return readManifestRepository(root);
    },
  };
}
