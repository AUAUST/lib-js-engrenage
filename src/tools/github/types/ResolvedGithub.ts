import type { ContractNames } from "#tools/github/issues/contract/index.ts";
import type { Label } from "#tools/github/types/Label.ts";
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
  readonly workflowsConfigured: boolean;
  readonly contract: ContractNames;
  readonly labels: Readonly<Record<string, Label>>;
  repositories(): Promise<ReadonlyMap<string, string>>;
}
