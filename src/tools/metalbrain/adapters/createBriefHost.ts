import type { BriefHost } from "#metalbrain/planning";
import type { LoadedConfig } from "#project/config";
import type { Directory } from "#types";

/**
 * What checking a brief sent to the checkout at `root` reads, by the
 * options of `config`.
 */
export function createBriefHost(
  config: LoadedConfig,
  root: Directory,
): BriefHost {
  return {
    async loadReferences() {
      const {
        createReferenceContext,
      } = await import("#tools/metalbrain/operations/createReferenceContext.ts");

      return createReferenceContext(root, () => config);
    },
    async loadPlanning() {
      const {
        loadPlanningHost,
      } = await import("#tools/metalbrain/operations/loadPlanningHost.ts");

      return loadPlanningHost(config);
    },
    async loadCheckouts() {
      const {
        loadIssueCheckouts,
      } = await import("#tools/metalbrain/operations/loadIssueCheckouts.ts");

      return loadIssueCheckouts(config, root);
    },
  };
}
