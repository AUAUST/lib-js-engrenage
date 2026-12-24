import { findModelFact } from "#metalbrain/hooks/utils/findModelFact.ts";
import { findPriceTier } from "#metalbrain/hooks/utils/findPriceTier.ts";
import { measureContext } from "#metalbrain/hooks/utils/measureContext.ts";
import { priceTokens } from "#metalbrain/hooks/utils/priceTokens.ts";
import type {
  MessagePrice,
  MessageTokens,
  ModelFacts,
} from "#metalbrain/hooks/types";

/**
 * Prices one assistant message: its tier as `findPriceTier` picks it, and its
 * dollar cost; nothing when no tier prices its model, speed and context.
 */
export function priceMessage(
  facts: ModelFacts,
  message: {
    readonly model: string;
    readonly speed?: string | undefined;
    readonly tokens: MessageTokens;
  },
): MessagePrice | undefined {
  const { model, speed, tokens } = message;

  const fact = findModelFact(facts, model);

  const tier = fact === undefined
    ? undefined
    : findPriceTier(fact, { speed, context: measureContext(tokens) });

  return tier === undefined
    ? undefined
    : { tier: tier.name, cost: priceTokens(tier.prices, tokens) };
}
