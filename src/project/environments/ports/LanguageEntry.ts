import type { EntryShape } from "#foundation/extensions/index.ts";
import type { LanguageConfigurer } from "#project/environments/ports/LanguageConfigurer.ts";

/**
 * A language the project's source files may be written in, contributed to
 * the `languages` slot.
 */
export interface LanguageEntry extends EntryShape {
  /**
   * Names the language; ESLint's files and the import aliases target the one
   * named `typescript`, and fail when it is absent.
   */
  readonly name: string;
  /**
   * The file extensions, dot included, at least one; aliases target the first.
   */
  readonly extensions: readonly string[];
  /**
   * Whether the language's files are modules: workspace entries and code globs
   * and the import cycle check include them.
   */
  readonly modules?: boolean;
  /**
   * The suffix of the language's declaration files, which aliases and the import
   * cycle check leave out.
   */
  readonly declarations?: string;
  /**
   * Loads the function giving the extensions an environment's selection options
   * add to `extensions`; unset, the language takes no options.
   */
  configure?(): Promise<LanguageConfigurer>;
}

declare global {
  namespace Engrenage {
    interface Slots {
      languages: LanguageEntry;
    }
  }
}
