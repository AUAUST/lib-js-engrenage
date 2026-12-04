import type { EnvironmentInstance } from "#batiment/environments";

/**
 * An environment instance `engrenage typecheck` skips, with why.
 */
export interface SkippedInstance {
  readonly instance: EnvironmentInstance;
  readonly reason: string;
}
