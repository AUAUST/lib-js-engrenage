import type { ContractNames, DeclaredLabel } from "#metalbrain/planning";
import type { WorkflowSetName } from "#tools/github/types/WorkflowSetName.ts";

/**
 * The resolved `github` config section. `workflowsConfigured` tells whether
 * `github.workflows` was set rather than defaulted, and `repositories` maps short
 * names to `owner/repo`, resolved once on first call.
 */
export interface ResolvedGithub {
  readonly workflows: WorkflowSetName | false;
  readonly testShards: number;
  readonly planning: boolean;
  readonly owners: readonly string[] | undefined;
  readonly workflowsConfigured: boolean;
  readonly contract: ContractNames;
  readonly labels: Readonly<Record<string, DeclaredLabel>>;
  repositories(): Promise<ReadonlyMap<string, string>>;
}
