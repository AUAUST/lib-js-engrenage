import type { ClaudeHost } from "#metalbrain/claude";
import type { SourceProvider } from "#metalbrain/commands/ports";

/**
 * Metalbrain's answers to its Claude Code hook checks, in the projects `provider`
 * finds, each loading its code when called.
 */
export function createClaudeHost(provider: SourceProvider): ClaudeHost {
  return {
    async loadGuards(directory) {
      return provider.loadGuards(directory);
    },
    async loadReferences(root) {
      const [{ gitReader }, { createReferenceContext }] = await Promise.all([
        import("#metalbrain/planning"),
        import("#metalbrain/commands/operations/createReferenceContext.ts"),
      ]);

      return createReferenceContext(
        {
          async readRepository(directory) {
            return (
              (await provider.readRepository(directory)) ??
              (await gitReader.readRepository(directory))
            );
          },
        },
        root,
        async () => {
          const source = await provider.load(root);

          return source.loadGithub();
        },
      );
    },
    async loadProject(directory) {
      const [source, { createClaudeProject }] = await Promise.all([
        provider.load(directory),
        import("#metalbrain/commands/adapters/createClaudeProject.ts"),
      ]);

      return createClaudeProject(source);
    },
  };
}
