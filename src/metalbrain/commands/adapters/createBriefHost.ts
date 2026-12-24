import type { ProjectSource } from "#metalbrain/commands/ports";
import type { BriefHost } from "#metalbrain/planning";
import type { Directory } from "#types";

/**
 * What checking a brief sent to the checkout at `root` reads, by the
 * options of `source`.
 */
export function createBriefHost(
  source: ProjectSource,
  root: Directory,
): BriefHost {
  return {
    async loadReferences() {
      const [
        { createProjectGitReader },
        { createReferenceContext },
      ] = await Promise.all([
        import("#metalbrain/commands/adapters/createProjectGitReader.ts"),
        import("#metalbrain/commands/operations/createReferenceContext.ts"),
      ]);

      return createReferenceContext(
        createProjectGitReader(source),
        root,
        () => {
          return source.loadGithub();
        },
      );
    },
    async loadPlanning() {
      const {
        loadPlanningHost,
      } = await import("#metalbrain/commands/operations/loadPlanningHost.ts");

      return loadPlanningHost(source);
    },
    async loadCheckouts() {
      const {
        loadIssueCheckouts,
      } = await import("#metalbrain/commands/operations/loadIssueCheckouts.ts");

      return loadIssueCheckouts(source, root);
    },
  };
}
