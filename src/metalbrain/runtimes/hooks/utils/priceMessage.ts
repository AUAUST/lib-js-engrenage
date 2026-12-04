import { findModelFact } from "#metalbrain/runtimes/hooks/utils/findModelFact.ts";
import { findPriceTier } from "#metalbrain/runtimes/hooks/utils/findPriceTier.ts";
import { measureContext } from "#metalbrain/runtimes/hooks/utils/measureContext.ts";
import { priceTokens } from "#metalbrain/runtimes/hooks/utils/priceTokens.ts";
import type { MessagePrice } from "#metalbrain/runtimes/types/MessagePrice.ts";
import type { MessageTokens } from "#metalbrain/runtimes/types/MessageTokens.ts";
import type { ModelFacts } from "#metalbrain/runtimes/types/ModelFacts.ts";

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
