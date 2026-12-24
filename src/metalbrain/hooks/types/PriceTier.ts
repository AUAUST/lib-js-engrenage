import type { Prices } from "#metalbrain/hooks/types/Prices.ts";
import type { TierCondition } from "#metalbrain/hooks/types/TierCondition.ts";

export interface PriceTier {
  readonly name: string;
  readonly condition: TierCondition;
  readonly prices: Prices;
}
