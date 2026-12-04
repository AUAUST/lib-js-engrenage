import type { Directory } from "#types/Directory.ts";

/**
 * An environment whose modules another environment may import, named in the
 * scope registering it.
 */
export interface ImportableEnvironment {
  /**
   * The directory of the scope registering the environment, `.` for the root.
   */
  readonly scope: Directory;
  readonly environment: string;
}
