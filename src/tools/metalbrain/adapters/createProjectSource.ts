import { cache } from "@auaust/toolkit/function";

import { createHostFunctions } from "#tools/metalbrain/adapters/createHostFunctions.ts";
import { syncCommand } from "#tools/metalbrain/constants";
import { resolveMetalbrainPackage } from "#tools/metalbrain/operations/resolveMetalbrainPackage.ts";
import type { ProjectSource } from "#metalbrain/commands";
import type { LoadedConfig } from "#project/config";

function buildSource(config: LoadedConfig): ProjectSource {
  const { root, filesystem, reporter } = config.context;

  return {
    root,
    filesystem,
    reporter,
    syncCommand,
    textPackage: resolveMetalbrainPackage(),
    async formatWrites() {
      const { formatChanges } = await import("#project/sync");

      await formatChanges(config);
    },
    async flushWrites() {
      await filesystem.flush();
    },
    async settleWrites() {
      const { settleChanges } = await import("#project/sync");

      await settleChanges(config, { check: false });
    },
    async checkWrites() {
      const {
        collectChanges,
        reportSyncResults,
      } = await import("#project/sync");

      const outdated = await collectChanges(config, { check: true });

      reportSyncResults(outdated, reporter);

      return outdated.length > 0;
    },
    describeOption(name) {
      return name === "github.repository"
        ? "`repository` in package.json"
        : `\`agents.${name}\` in the engrenage config`;
    },
    async loadAgents() {
      return config.resolve("agents");
    },
    async loadGithub() {
      const { readManifestRepository } = await import("#tools/github");

      const [
        { contract, repositories, owners, labels, planning },
        repository,
      ] = await Promise.all([
        config.resolve("github"),
        readManifestRepository(root),
      ]);

      return {
        contract,
        repositories,
        repository,
        owners,
        labels,
        planning,
      };
    },
    async loadCodeFiles() {
      const {
        loadCodeFiles,
      } = await import("#tools/metalbrain/operations/loadCodeFiles.ts");

      return loadCodeFiles(config);
    },
    async loadContributions() {
      const {
        loadContributions,
      } = await import("#tools/metalbrain/operations/loadContributions.ts");

      return loadContributions(config);
    },
    async loadRuntimes() {
      const contributions = await config.context.registry.contributions(
        "agents.runtimes",
        config,
      );

      return contributions.map(({ entry }) => entry);
    },
    host: createHostFunctions(() => Promise.resolve(config)),
  };
}

/**
 * What metalbrain needs of `config`'s project, built once per loaded config.
 */
export const createProjectSource = cache(buildSource);
