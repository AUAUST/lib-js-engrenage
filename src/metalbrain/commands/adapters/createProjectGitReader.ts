import { gitReader, type GitReader } from "#metalbrain/planning";
import type { ProjectSource } from "#metalbrain/commands/ports";

/**
 * Metalbrain's Git reader, the repository `source` states answering for its own
 * root before the one `origin` names.
 */
export function createProjectGitReader(source: ProjectSource): GitReader {
  return {
    ...gitReader,
    async readRepository(root) {
      if (root === source.root) {
        const { repository } = await source.loadGithub();

        if (repository !== undefined) {
          return repository;
        }
      }

      return gitReader.readRepository(root);
    },
  };
}
