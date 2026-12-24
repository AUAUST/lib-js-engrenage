import { createBriefHost } from "#metalbrain/commands/adapters/createBriefHost.ts";
import { createCitationPolicy } from "#metalbrain/commands/adapters/createCitationPolicy.ts";
import { loadInstructionRegistry } from "#metalbrain/commands/operations/loadInstructionRegistry.ts";
import type { ClaudeProject } from "#metalbrain/claude";
import type { ProjectSource } from "#metalbrain/commands/ports";

/**
 * What the Claude Code hook checks read of `source`'s project.
 */
export function createClaudeProject(source: ProjectSource): ClaudeProject {
  const { root } = source;

  return {
    ...createBriefHost(source, root),
    root,
    async loadOutputLimit() {
      const { outputLimit } = await source.loadAgents();

      return outputLimit;
    },
    loadCitations() {
      return Promise.resolve(createCitationPolicy(source));
    },
    async loadInstructions() {
      return loadInstructionRegistry(source);
    },
    async lintEdit(file) {
      return source.host.lintEdit?.(file);
    },
  };
}
