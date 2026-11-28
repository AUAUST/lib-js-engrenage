/**
 * A tool result an agent call received, `family` grouping commands of one program.
 */
export interface AgentToolResult {
  readonly name: string;
  readonly family: string;
  readonly chars: number;
}
