import type { OutputOf } from "#foundation/options";
import type { declareContractNames } from "#metalbrain/planning/options";

/**
 * The resolved options planning acts on.
 */
export interface PlanningOptions {
  /**
   * The GitHub names the issue contract's meanings map to.
   */
  readonly contract: OutputOf<ReturnType<typeof declareContractNames>>;
  /**
   * The registered repositories, as `owner/repo` by short name.
   */
  repositories(): Promise<ReadonlyMap<string, string>>;
}
