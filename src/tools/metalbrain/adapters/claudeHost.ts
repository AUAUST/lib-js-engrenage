import type { ClaudeHost } from "#metalbrain/claude";

/**
 * Engrenage's answers to metalbrain's Claude Code hook checks, each loading
 * its code when called.
 */
export const claudeHost: ClaudeHost = {
  async findGateBypass(command) {
    const { findHookBypass } = await import("#tools/git");

    return findHookBypass(command);
  },
  async loadBinaryTraps() {
    const {
      findEslintFixTrap,
    } = await import("#tools/metalbrain/adapters/findEslintFixTrap.ts");

    return [findEslintFixTrap];
  },
  async loadReferences(root) {
    const {
      createReferenceContext,
    } = await import("#tools/metalbrain/operations/createReferenceContext.ts");

    return createReferenceContext(root, async () => {
      const { loadValidatedConfig } = await import("#project/config");

      return loadValidatedConfig(root);
    });
  },
  async loadProject(directory) {
    const [
      { loadValidatedConfig },
      { createClaudeProject },
    ] = await Promise.all([
      import("#project/config"),
      import("#tools/metalbrain/adapters/createClaudeProject.ts"),
    ]);

    return createClaudeProject(await loadValidatedConfig(directory));
  },
};
