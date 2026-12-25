import { join } from "node:path";

import { createBriefHost } from "#metalbrain/commands/adapters/createBriefHost.ts";
import { agentFileParts } from "#metalbrain/commands/constants";
import { statsDirectory } from "#metalbrain/hooks/constants";
import type { CommandProject, ProjectSource } from "#metalbrain/commands/ports";

/**
 * What metalbrain's commands read of `source`'s project and have done in it.
 */
export function createCommandProject(source: ProjectSource): CommandProject {
  const { root, filesystem, host } = source;

  return {
    ...createBriefHost(source, root),
    root,
    filesystem,
    async settle() {
      await source.settleWrites();
    },
    async checkWrites() {
      return source.checkWrites();
    },
    describeOption(name) {
      return source.describeOption(name);
    },
    async loadWordCaps() {
      const { wordCaps } = await source.loadAgents();

      return wordCaps;
    },
    async loadOutputLimit() {
      const { outputLimit } = await source.loadAgents();

      return outputLimit;
    },
    async loadCitations() {
      const {
        createCitationPolicy,
      } = await import("#metalbrain/commands/adapters/createCitationPolicy.ts");

      return createCitationPolicy(source);
    },
    async loadRecordOptions(kind) {
      const {
        resolveRecordWriteOptions,
      } = await import("#metalbrain/commands/operations/resolveRecordWriteOptions.ts");

      return resolveRecordWriteOptions(source, kind);
    },
    async listComments() {
      if (host.listComments === undefined) {
        throw new Error(
          "Nothing lists the comments of the project's sources: its config states no `host.listComments`",
        );
      }

      return host.listComments();
    },
    async loadCheckouts(named) {
      const {
        loadIssueCheckouts,
      } = await import("#metalbrain/commands/operations/loadIssueCheckouts.ts");

      return loadIssueCheckouts(source, root, named);
    },
    async loadLinkedCheckouts() {
      return (await host.listLinkedCheckouts?.(root)) ?? {};
    },
    async loadLabels() {
      const { labels } = await source.loadGithub();

      return labels;
    },
    async loadInstructionInputs() {
      const {
        loadInstructionInputs,
      } = await import("#metalbrain/commands/operations/loadInstructionInputs.ts");

      return loadInstructionInputs(source);
    },
    async writeAgentFiles(options) {
      const {
        writeAgentFiles,
      } = await import("#metalbrain/commands/operations/writeAgentFiles.ts");

      await writeAgentFiles(source, options);
    },
    async checkAgentFiles() {
      const {
        checkAgentFiles,
      } = await import("#metalbrain/commands/operations/checkAgentFiles.ts");

      return checkAgentFiles(source);
    },
    async renderInstructions() {
      const {
        writeInstructionFiles,
      } = await import("#metalbrain/commands/operations/writeInstructionFiles.ts");

      await writeInstructionFiles(source, agentFileParts);

      await source.settleWrites();
    },
    async hintInstructions(options) {
      const {
        hintInstructions,
      } = await import("#metalbrain/commands/operations/hintInstructions.ts");

      return hintInstructions(source, options);
    },
    async loadLoadPlans() {
      const {
        loadLoadPlans,
      } = await import("#metalbrain/commands/operations/loadLoadPlans.ts");

      return loadLoadPlans(source);
    },
    async loadRuntimes() {
      return source.loadRuntimes();
    },
    async checkAgents() {
      const {
        checkProjectAgents,
      } = await import("#metalbrain/commands/operations/checkProjectAgents.ts");

      return checkProjectAgents(source);
    },
    async dispatchAgent(client, dispatch) {
      const {
        dispatchAgent,
      } = await import("#metalbrain/commands/operations/dispatchAgent.ts");

      return dispatchAgent(source, client, dispatch);
    },
    loadStatsDirectory() {
      return Promise.resolve(join(root, statsDirectory));
    },
    async listCommits() {
      const {
        createAgentCommitLister,
      } = await import("#metalbrain/commands/adapters/createAgentCommitLister.ts");

      return createAgentCommitLister(root, source)();
    },
  };
}
