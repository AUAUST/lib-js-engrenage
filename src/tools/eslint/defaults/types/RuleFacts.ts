import type { ConfigSections } from "#project/config";
import type { File } from "#types";

/**
 * What engrenage's rules read of a scope's config.
 */
export interface RuleFacts {
  readonly docs: ConfigSections["docs"];
  readonly entities: ConfigSections["entities"];
  readonly format: ConfigSections["format"];
  readonly limits: ConfigSections["limits"];
  readonly traits: ConfigSections["traits"];
  /**
   * The tsconfig resolving the scope's imports, if any.
   */
  readonly tsconfigPath: ConfigSections["tsconfigPath"];
  /**
   * The path the scope's tsconfig has in each of its directories.
   */
  readonly tsconfigFile: File;
}
