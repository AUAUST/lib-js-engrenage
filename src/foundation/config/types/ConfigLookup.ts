import type { ConfigForm } from "#foundation/config/types/ConfigForm.ts";

/**
 * The files a tool's config is looked up in.
 */
export interface ConfigLookup {
  /**
   * The tool's name, which its config files are named after.
   */
  readonly name: string;
  readonly forms: readonly ConfigForm[];
  /**
   * The extensions accepted, the first found winning within one form; every
   * extension the importer reads by default.
   */
  readonly extensions?: readonly string[];
}
