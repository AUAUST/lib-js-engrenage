import { createBriefHost, createCitationPolicy } from "#metalbrain/commands";
import { createProjectSource } from "#tools/metalbrain/adapters/createProjectSource.ts";
import type { ClaudeProject } from "#metalbrain/claude";
import type { LoadedConfig } from "#project/config";

/**
 * What the Claude Code hook checks read of `config`'s project.
 */
export function createClaudeProject(config: LoadedConfig): ClaudeProject {
  const { root } = config.context;

  const source = createProjectSource(config);

  return {
    ...createBriefHost(source, root),
    root,
    async loadOutputLimit() {
      const { outputLimit } = await config.resolve("agents");

      return outputLimit;
    },
    async loadCitations() {
      return createCitationPolicy(source);
    },
    async loadInstructions() {
      const {
        loadInstructionRegistry,
      } = await import("#tools/metalbrain/operations/loadInstructionRegistry.ts");

      return loadInstructionRegistry(config);
    },
    async lintEdit(file) {
      const {
        lintEditedFile,
      } = await import("#tools/metalbrain/operations/lintEditedFile.ts");

      return lintEditedFile(config, file);
    },
  };
}
