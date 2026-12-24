import { createProjectSource } from "#tools/metalbrain/adapters/createProjectSource.ts";
import type { CommandProject } from "#metalbrain/commands";
import type { LoadedConfig } from "#project/config";

/**
 * What metalbrain's commands read of `config`'s project and have done in it.
 */
export function createCommandProject(config: LoadedConfig): CommandProject {
  const { root, filesystem } = config.context;

  const source = createProjectSource(config);

  return {
    root,
    filesystem,
    async settle() {
      const { settleChanges } = await import("#project/sync");

      return settleChanges(config, { check: false });
    },
    async loadWordCaps() {
      const { wordCaps } = await config.resolve("agents");

      return wordCaps;
    },
    async loadOutputLimit() {
      const { outputLimit } = await config.resolve("agents");

      return outputLimit;
    },
    async loadReferences() {
      const { createBriefHost } = await import("#metalbrain/commands");

      return createBriefHost(source, root).loadReferences();
    },
    async loadPlanning() {
      const { loadPlanningHost } = await import("#metalbrain/commands");

      return loadPlanningHost(source);
    },
    async loadCitations() {
      const {
        createCitationPolicy,
      } = await import("#tools/metalbrain/adapters/createCitationPolicy.ts");

      return createCitationPolicy(config);
    },
    async loadRecordOptions(kind) {
      const {
        resolveRecordWriteOptions,
      } = await import("#tools/metalbrain/operations/resolveRecordWriteOptions.ts");

      return resolveRecordWriteOptions(config, kind);
    },
    async listComments() {
      const {
        createProjectCommentLister,
      } = await import("#tools/metalbrain/adapters/createProjectCommentLister.ts");

      return createProjectCommentLister(config)();
    },
    async loadCheckouts(named) {
      const { loadIssueCheckouts } = await import("#metalbrain/commands");

      return loadIssueCheckouts(source, root, named);
    },
    async loadLinkedCheckouts() {
      const { readLinkedCheckouts } = await import("#tools/pnpm");

      return readLinkedCheckouts(root);
    },
    async loadLabels() {
      const { labels } = await config.resolve("github");

      return labels;
    },
    async loadInstructionInputs() {
      const {
        loadAgentInputs,
      } = await import("#tools/metalbrain/operations/loadAgentInputs.ts");

      return loadAgentInputs(config);
    },
    async renderInstructions() {
      const {
        renderInstructions,
      } = await import("#tools/metalbrain/operations/renderInstructions.ts");

      return renderInstructions(config);
    },
    async hintInstructions(options) {
      const {
        hintInstructions,
      } = await import("#tools/metalbrain/operations/hintInstructions.ts");

      return hintInstructions(config, options);
    },
    async loadLoadPlans() {
      const {
        loadLoadPlans,
      } = await import("#tools/metalbrain/operations/loadLoadPlans.ts");

      return loadLoadPlans(config);
    },
    async loadRuntimes() {
      const {
        getAgentRuntimes,
      } = await import("#tools/metalbrain/operations/getAgentRuntimes.ts");

      return getAgentRuntimes(config);
    },
    async checkAgents() {
      const {
        checkProjectAgents,
      } = await import("#tools/metalbrain/operations/checkProjectAgents.ts");

      return checkProjectAgents(config);
    },
    async dispatchAgent(client, dispatch) {
      const {
        dispatchAgent,
      } = await import("#tools/metalbrain/operations/dispatchAgent.ts");

      return dispatchAgent(config, client, dispatch);
    },
    async loadStatsDirectory() {
      const resources = await config.resolve("resources");

      return resources.path("agents.stats");
    },
    async listCommits() {
      const { createAgentCommitLister } = await import("#metalbrain/commands");

      return createAgentCommitLister(root, source)();
    },
  };
}
