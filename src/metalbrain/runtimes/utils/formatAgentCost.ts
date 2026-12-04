import type { AgentPrice } from "#metalbrain/runtimes/types/AgentPrice.ts";

/**
 * Dollars to the cent, or `?` when a model went unpriced, as a partial sum
 * would understate the cost.
 */
export function formatAgentCost({ cost, unpriced }: AgentPrice): string {
  return unpriced.length > 0 ? "?" : `$${cost.toFixed(2)}`;
}
