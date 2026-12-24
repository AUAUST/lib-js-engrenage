/**
 * The environment variables a runtime's client sets in the processes it starts.
 */
export interface RuntimeVariables {
  /**
   * Set in the shells agents run, telling their commands an agent runs them.
   */
  readonly shell?: string;
  /**
   * Holds the current session's ID.
   */
  readonly session?: string;
  /**
   * Those a headless run drops: the ones under `prefix`, but the `kept` ones
   * a user configures.
   */
  readonly headless?: {
    readonly prefix: string;
    readonly kept: readonly string[];
  };
}
