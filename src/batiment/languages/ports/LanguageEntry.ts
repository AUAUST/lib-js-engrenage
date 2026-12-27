import type { EntryShape } from "@auaust/nexus/extensions";

import type { LanguageConfigurer } from "#batiment/languages/ports/LanguageConfigurer.ts";

/**
 * A language source files may be written in, contributed to the `languages` slot
 * of a language extension.
 */
export interface LanguageEntry extends EntryShape {
  /**
   * Names the language, as environments select it.
   */
  readonly name: string;
  /**
   * The file extensions, dot included, at least one; aliases target the first.
   */
  readonly extensions: readonly string[];
  /**
   * The file making the directory holding it a domain, in an environment whose
   * roles name none; unset, the language has none.
   */
  readonly indexFile?: string | undefined;
  /**
   * Whether the language's files are modules: workspace entries, code globs,
   * aliases and the import cycle check include them.
   */
  readonly modules?: boolean | undefined;
  /**
   * The suffix of the language's declaration files, which aliases and the import
   * cycle check leave out.
   */
  readonly declarations?: string | undefined;
  /**
   * Loads the function giving the extensions an environment's selection options
   * add to `extensions`; unset, the language takes no options.
   */
  configure?: (() => Promise<LanguageConfigurer>) | undefined;
}
