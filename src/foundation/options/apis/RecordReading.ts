import type { OptionReading } from "#foundation/options/apis/OptionReading.ts";
import type { Declaration } from "#foundation/options/ports";
import type { ReadingOf } from "#foundation/options/types";

/**
 * A record option as its sources set it, each member readable apart.
 */
export interface RecordReading<
  Member extends Declaration<unknown, unknown, never>,
  Input,
  Output,
  Context,
> extends OptionReading<Input, Output, Context> {
  /**
   * The member `key` as the sources of the whole set it, resolving with a context
   * of its own; no default or assertion of the options above it applies.
   */
  entry(key: string): ReadingOf<Member, undefined>;
}
