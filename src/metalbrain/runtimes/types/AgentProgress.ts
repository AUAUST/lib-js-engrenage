/**
 * The briefed issues of a run that commits attributed to it close or advance,
 * `stalled` when it passed its first thoroughness warning with none.
 */
export interface AgentProgress {
  readonly closes: readonly string[];
  readonly towards: readonly string[];
  readonly stalled: boolean;
}
