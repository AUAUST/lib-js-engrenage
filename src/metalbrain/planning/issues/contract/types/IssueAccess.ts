import type { GithubAccess } from "#metalbrain/planning/issues/api";
import type { ContractNames } from "#metalbrain/planning/issues/contract/types/ContractNames.ts";

export interface IssueAccess extends GithubAccess {
  readonly contractNames: ContractNames;
}
