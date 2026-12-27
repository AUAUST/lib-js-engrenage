import type { Finding, RegisteredEntry } from "@auaust/nexus/extensions";

import type {
  FieldEntry,
  LanguageEntry,
  LanguageExtension,
} from "#batiment/languages/ports";
import type { File } from "#types";

/**
 * The languages and member fields collected from a list of language extensions.
 */
export interface LanguageRegistry {
  /**
   * Every registered language, in registration order.
   */
  readonly languages: readonly LanguageEntry[];
  /**
   * Every contributed member field with its extension, in registration order.
   */
  readonly fields: readonly RegisteredEntry<LanguageExtension, FieldEntry>[];
  /**
   * What the user may have to act on in the collected extensions.
   */
  readonly findings: readonly Finding[];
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
