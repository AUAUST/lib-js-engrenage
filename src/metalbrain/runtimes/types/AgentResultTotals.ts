/**
 * An agent run's tool results of one command family: how many, and their
 * characters together.
 */
export interface AgentResultTotals {
  readonly count: number;
  readonly chars: number;
}
