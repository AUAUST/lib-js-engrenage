/**
 * A failure or warning a gate run reports under a step's name; the report list
 * holding it states which.
 */
export interface GateEntry {
  readonly step: string;
  readonly output: string;
}
