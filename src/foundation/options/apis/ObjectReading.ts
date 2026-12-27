import type { OptionReading } from "#foundation/options/apis/OptionReading.ts";
import type { DeclarationEntries, ReadingOf } from "#foundation/options/types";

/**
 * An object option as its sources set it, each entry readable apart.
 */
export interface ObjectReading<
  Entries extends DeclarationEntries,
  Input,
  Output,
  Context,
> extends OptionReading<Input, Output, Context> {
  /**
   * The entry `key` as the sources of the whole set it, resolving with a context
   * of its own; no default or assertion of the options above it applies.
   *
   * @throws When the object declares no such entry.
   */
  entry<Key extends keyof Entries & string>(
    key: Key,
  ): ReadingOf<Entries[Key], undefined>;
}
