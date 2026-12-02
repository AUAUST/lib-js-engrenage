import type { GithubSnapshot } from "#tools/github/issues/api/index";
import type { ContractNames } from "#tools/github/issues/contract/index";
import type { StemContext } from "#tools/github/issues/reads/index";

export interface DraftsContext extends StemContext {
  readonly snapshot: GithubSnapshot;
  readonly contractNames: ContractNames;
}
