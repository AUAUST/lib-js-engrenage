import type { WordCaps } from "#metalbrain/facts";
import type { GithubSnapshot } from "#metalbrain/planning/issues/api";
import type { ContractNames } from "#metalbrain/planning/issues/contract";
import type { StemContext } from "#metalbrain/planning/issues/reads";

export interface DraftsContext extends StemContext {
  readonly snapshot: GithubSnapshot;
  readonly contractNames: ContractNames;
  readonly wordCaps: WordCaps;
}
