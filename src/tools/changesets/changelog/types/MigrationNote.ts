/**
 * What a consumer does after upgrading past a change: prose, steps, or prose
 * introducing steps.
 */
export interface MigrationNote {
  readonly text: string;
  readonly steps: readonly string[];
}
