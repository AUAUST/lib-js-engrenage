import type { Prices } from "#metalbrain/runtimes/types/Prices.ts";
import type { TierCondition } from "#metalbrain/runtimes/types/TierCondition.ts";

export interface PriceTier {
  readonly name: string;
  readonly condition: TierCondition;
  readonly prices: Prices;
}
