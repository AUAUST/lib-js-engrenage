/**
 * A context compaction in an agent run, `before` and `after` in context tokens.
 */
export interface AgentCompaction {
  readonly at: string;
  readonly trigger: string;
  readonly before: number;
  readonly after: number;
}
