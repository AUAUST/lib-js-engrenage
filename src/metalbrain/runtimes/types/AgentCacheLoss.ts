/**
 * Calls of an agent run that lost prompt cache, and the cached tokens at stake.
 */
export interface AgentCacheLoss {
  readonly count: number;
  readonly tokens: number;
}
