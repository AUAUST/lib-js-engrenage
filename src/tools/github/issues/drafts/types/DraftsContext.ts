import type { GithubSnapshot } from "#tools/github/issues/api/index.ts";
import type { ContractNames } from "#tools/github/issues/contract/index.ts";
import type { StemContext } from "#tools/github/issues/reads/index.ts";

export interface DraftsContext extends StemContext {
  readonly snapshot: GithubSnapshot;
  readonly contractNames: ContractNames;
}
