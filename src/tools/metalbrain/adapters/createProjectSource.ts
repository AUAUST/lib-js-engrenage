import { filterMap } from "@auaust/toolkit/array";
import { cache } from "@auaust/toolkit/function";

import { metalbrainFeature } from "#metalbrain/commands/constants";
import { claudePermissions } from "#tools/metalbrain/claude/constants";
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
    host: {
      async format(content, file) {
        const {
          loadInstructionFormatter,
        } = await import("#tools/metalbrain/operations/loadInstructionFormatter.ts");

        const format = await loadInstructionFormatter(config);

        return format(content, file);
      },
      async listComments() {
        const {
          createProjectCommentLister,
        } = await import("#tools/metalbrain/adapters/createProjectCommentLister.ts");

        return createProjectCommentLister(config)();
      },
      async lintEdit(file) {
        const {
          lintEditedFile,
        } = await import("#tools/metalbrain/operations/lintEditedFile.ts");

        return lintEditedFile(config, file);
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
      async listFeatures() {
        const {
          listActiveExtensions,
        } = await import("#tools/metalbrain/operations/listActiveExtensions.ts");

        const active = await listActiveExtensions(config);

        return active.map(({ name }) => name);
      },
      listDirectives() {
        const { registry } = config.context;

        return filterMap(
          [...registry.list("directives"), ...registry.list("markers")],
          ({ key, owner }) => {
            return owner.name === metalbrainFeature ? undefined : key;
          },
        );
      },
      async listFillers() {
        const { bindAgentFillers } = await import("#metalbrain/instructions");

        return bindAgentFillers(
          await config.context.registry.contributions("agents.fillers", config),
          config,
        );
      },
      async listRuleGenerators() {
        const {
          listRuleGenerators,
        } = await import("#tools/metalbrain/operations/listRuleGenerators.ts");

        return listRuleGenerators(config);
      },
      listDeniedPermissions() {
        return claudePermissions.deny;
      },
    },
  };
}

/**
 * What metalbrain needs of `config`'s project, built once per loaded config.
 */
export const createProjectSource = cache(buildSource);
