import type { LoadedConfig } from "#project/config";
import type { Directory } from "#types";

/**
 * A workspace, tested as a Vitest project when its tests environment is active.
 */
export interface TestedWorkspace {
  readonly dir: Directory;
  readonly config: LoadedConfig;
  readonly active: boolean;
}
