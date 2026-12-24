import { cache } from "@auaust/toolkit/function";

import { syncCommand } from "#tools/metalbrain/constants";
import type { ProjectSource } from "#metalbrain/commands";
import type { LoadedConfig } from "#project/config";

function buildSource(config: LoadedConfig): ProjectSource {
  const { root, filesystem, reporter } = config.context;

  return {
    root,
    filesystem,
    reporter,
    syncCommand,
    async formatWrites() {
      const { formatChanges } = await import("#project/sync");

      await formatChanges(config);
    },
    async flushWrites() {
      await filesystem.flush();
    },
    async loadAgents() {
      return config.resolve("agents");
    },
    async loadGithub() {
      const { readManifestRepository } = await import("#tools/github");

      const [{ contract, repositories }, repository] = await Promise.all([
        config.resolve("github"),
        readManifestRepository(root),
      ]);

      return {
        contract,
        repositories,
        repository,
      };
    },
    host: {
      async format(content, file) {
        const {
          loadInstructionFormatter,
        } = await import("#tools/metalbrain/operations/loadInstructionFormatter.ts");

        const format = await loadInstructionFormatter(config);

        return format(content, file);
      },
      async listLinkedCheckouts(directory) {
        const { readLinkedCheckouts } = await import("#tools/pnpm");

        return readLinkedCheckouts(directory);
      },
      async listLocalFiles(own) {
        const {
          listLocalFilePatterns,
        } = await import("#tools/metalbrain/operations/listLocalFilePatterns.ts");

        return listLocalFilePatterns(config, own);
      },
      async locateCache(name) {
        const caches = await config.resolve("cache");

        return caches.for(name);
      },
    },
  };
}

/**
 * What metalbrain needs of `config`'s project, built once per loaded config.
 */
export const createProjectSource = cache(buildSource);
