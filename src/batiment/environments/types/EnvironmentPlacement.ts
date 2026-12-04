import type { Directory } from "#types";

export interface EnvironmentPlacement {
  /**
   * Names the registered environment placed on `dir`.
   */
  readonly environment: string;
  readonly dir: Directory;
}
