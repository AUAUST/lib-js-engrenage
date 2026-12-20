import type { WordCaps } from "#metalbrain/facts";
import type { GithubSnapshot } from "#tools/github/issues/api";
import type { ContractNames } from "#tools/github/issues/contract";
import type { StemContext } from "#tools/github/issues/reads";

export interface DraftsContext extends StemContext {
  readonly snapshot: GithubSnapshot;
  readonly contractNames: ContractNames;
  readonly wordCaps: WordCaps;
}
