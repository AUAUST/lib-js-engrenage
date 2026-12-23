import type { ValueOrigin } from "#foundation/options/types/ValueOrigin.ts";

/**
 * One layer's value of an option, `undefined` when it sets none, with its source.
 */
export interface SourcedValue {
  readonly value: unknown;
  readonly origin: ValueOrigin;
}
