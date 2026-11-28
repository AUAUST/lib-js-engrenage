/**
 * An agent run's calls counted by the time since the previous call, split at the
 * 5-minute and 1-hour cache lifetimes.
 */
export interface AgentCallGaps {
  readonly under1m: number;
  readonly upTo5m: number;
  readonly upTo60m: number;
  readonly over60m: number;
}
