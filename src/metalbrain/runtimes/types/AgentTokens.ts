/**
 * Tokens by kind, each priced apart, cache writes split by cache lifetime.
 */
export interface AgentTokens {
  readonly input: number;
  readonly cacheRead: number;
  readonly cacheWrite5m: number;
  readonly cacheWrite1h: number;
  readonly output: number;
}
