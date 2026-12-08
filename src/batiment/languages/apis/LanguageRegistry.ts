import type { LanguageEntry } from "#batiment/languages/ports";
import type { File } from "#types";

/**
 * The languages collected from a list of language extensions.
 */
export interface LanguageRegistry {
  /**
   * Every registered language, in registration order.
   */
  readonly languages: readonly LanguageEntry[];
  /**
   * The language named `name`, or `undefined` when none is registered.
   */
  get(name: string): LanguageEntry | undefined;
  /**
   * The language of `file`: the one whose registered extension `file` ends with
   * is the longest, or `undefined` when none matches.
   */
  languageOf(file: File): LanguageEntry | undefined;
}
