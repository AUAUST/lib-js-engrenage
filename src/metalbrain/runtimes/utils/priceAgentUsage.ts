import { findModelFact, priceTokens } from "#metalbrain/runtimes/hooks";
import type {
  AgentModelUsage,
  AgentPrice,
  ModelFacts,
} from "#metalbrain/runtimes/types";

/**
 * The dollar cost of `entries` at their recorded tiers, listing each model whose
 * tier the facts lack instead of pricing it.
 */
export function priceAgentUsage(
  facts: ModelFacts,
  entries: readonly AgentModelUsage[],
): AgentPrice {
  return entries.reduce<AgentPrice>(
    ({ cost, unpriced }, { model, tier, tokens }) => {
      const prices = findModelFact(facts, model)?.tiers.find(({ name }) => {
        return name === tier;
      })?.prices;

      return prices === undefined
        ? {
            cost,
            unpriced: unpriced.includes(model)
              ? unpriced
              : [...unpriced, model],
          }
        : { cost: cost + priceTokens(prices, tokens), unpriced };
    },
    { cost: 0, unpriced: [] },
  );
}
