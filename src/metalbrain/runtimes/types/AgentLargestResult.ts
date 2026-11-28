/**
 * One of an agent run's largest tool results, `call` indexing the call
 * it answered.
 */
export interface AgentLargestResult {
  readonly family: string;
  readonly chars: number;
  readonly call: number;
}
