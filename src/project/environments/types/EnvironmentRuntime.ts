import type { Runtime } from "#project/baseline";

/**
 * The runtime an environment's execution resolves.
 */
export interface EnvironmentRuntime {
  readonly name: string;
  readonly runtime: Runtime;
}
