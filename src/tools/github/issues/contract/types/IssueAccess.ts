import type { GithubAccess } from "#tools/github/issues/api/index.ts";
import type { ContractNames } from "#tools/github/issues/contract/types/ContractNames.ts";

export interface IssueAccess extends GithubAccess {
  readonly contractNames: ContractNames;
}
