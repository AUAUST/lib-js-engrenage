import type { OutputOf } from "#foundation/options";
import type { contractNamesSchema } from "#tools/github/config/schemas/contractNamesSchema.ts";

/**
 * The resolved options planning acts on.
 */
export interface PlanningOptions {
  /**
   * The GitHub names the issue contract's meanings map to.
   */
  readonly contract: OutputOf<typeof contractNamesSchema>;
  /**
   * The registered repositories, as `owner/repo` by short name.
   */
  repositories(): Promise<ReadonlyMap<string, string>>;
}
