import { cache } from "@auaust/toolkit/function";

import {
  checkClaudeSettings,
  claudeFrontmatter,
  dispatchClaudeAgent,
  listClaudeFiles,
} from "#metalbrain/claude";
import { claudeRuntime } from "#metalbrain/claude/constants";
import { ownFeatures, planningFeature } from "#metalbrain/commands/constants";
import { generatePlanningSheetRules } from "#metalbrain/planning";
import { planningSheetRule } from "#metalbrain/planning/constants";
import { createHostFunctions } from "#tools/metalbrain/adapters/createHostFunctions.ts";
import { syncCommand } from "#tools/metalbrain/constants";
import { resolveMetalbrainPackage } from "#tools/metalbrain/operations/resolveMetalbrainPackage.ts";
import type { ProjectSource } from "#metalbrain/commands";
import type { AgentRuntime } from "#metalbrain/runtimes";
import type { LoadedConfig } from "#project/config";

const claudeAgentRuntime: AgentRuntime = {
  ...claudeRuntime,
  frontmatter: { load: () => Promise.resolve(claudeFrontmatter) },
  files: { load: () => Promise.resolve(listClaudeFiles) },
  settings: { load: () => Promise.resolve(checkClaudeSettings) },
  dispatcher: { load: () => Promise.resolve(dispatchClaudeAgent) },
};

function buildSource(config: LoadedConfig): ProjectSource {
  const { root, filesystem, reporter } = config.context;

  const host = createHostFunctions(() => Promise.resolve(config), {
    except: ownFeatures,
  });

  async function isPlanning() {
    const { planning } = await config.resolve("github");

    return planning;
  }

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

      return [claudeAgentRuntime, ...contributions.map(({ entry }) => entry)];
    },
    host: {
      ...host,
      async listFeatures() {
        const planning = await isPlanning();

        return [
          ...(await host.listFeatures()),
          ...ownFeatures.filter((name) => {
            return planning || name !== planningFeature;
          }),
        ];
      },
      async listRuleGenerators() {
        const generators = await host.listRuleGenerators();

        return (await isPlanning())
          ? [
              ...generators,
              {
                name: planningSheetRule,
                package: resolveMetalbrainPackage().name,
                generate: generatePlanningSheetRules,
              },
            ]
          : generators;
      },
    },
  };
}

/**
 * What metalbrain needs of `config`'s project, built once per loaded config.
 */
export const createProjectSource = cache(buildSource);
