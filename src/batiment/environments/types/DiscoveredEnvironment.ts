import type { Directory, File } from "#types";

/**
 * An `.environment.json` placing the registered `environment` on `dir`.
 */
export interface DiscoveredEnvironment {
  readonly dir: Directory;
  readonly file: File;
  readonly environment: string;
}
