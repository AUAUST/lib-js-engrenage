import type { ModelFact } from "#metalbrain/runtimes/types/ModelFact.ts";
import type { PriceTier } from "#metalbrain/runtimes/types/PriceTier.ts";

const standardSpeed = "standard";

function countConditions({ condition }: PriceTier): number {
  return Object.values(condition).filter((value) => value !== undefined).length;
}

/**
 * The tier of a model whose condition a call meets, the most specific one
 * when several do.
 */
export function findPriceTier(
  fact: ModelFact,
  call: {
    /**
     * Matched against each tier's speed, `standard` when absent.
     */
    readonly speed?: string | undefined;
    /**
     * Tokens in the call's context, matched against each tier's `contextAbove`.
     */
    readonly context: number;
  },
): PriceTier | undefined {
  const { speed = standardSpeed, context } = call;

  return fact.tiers
    .filter(({ condition }) => {
      return (
        (condition.speed ?? standardSpeed) === speed &&
        (condition.contextAbove === undefined ||
          context > condition.contextAbove)
      );
    })
    .reduce<PriceTier | undefined>((chosen, candidate) => {
      return chosen === undefined ||
        countConditions(candidate) > countConditions(chosen)
        ? candidate
        : chosen;
    }, undefined);
}
