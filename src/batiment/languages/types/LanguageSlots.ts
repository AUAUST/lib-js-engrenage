import type { FieldEntry, LanguageEntry } from "#batiment/languages/ports";

/**
 * The slots of batiment's language registry, by name, each with the entry
 * its contributions take.
 */
export interface LanguageSlots {
  readonly languages: LanguageEntry;
  readonly fields: FieldEntry;
}
