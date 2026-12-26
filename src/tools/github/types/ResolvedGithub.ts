import type { WorkflowSetName } from "#tools/github/types/WorkflowSetName.ts";

/**
 * The resolved `github` config section. `workflowsConfigured` tells whether
 * `github.workflows` was set rather than defaulted, and `repositories` maps short
 * names to `owner/repo`, resolved once on first call.
 */
export interface ResolvedGithub {
  readonly workflows: WorkflowSetName | false;
  readonly testShards: number;
  readonly lintJob: boolean;
  readonly workflowsConfigured: boolean;
  repositories(): Promise<ReadonlyMap<string, string>>;
}
