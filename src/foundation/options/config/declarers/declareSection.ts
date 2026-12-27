import { freeze } from "@auaust/toolkit/object";

import type { Resolver } from "#foundation/options/apis";
import type { Declaration, Section } from "#foundation/options/ports";
import type { ReadingOf } from "#foundation/options/types";

/**
 * Declares a section computed from the input `declaration` validates.
 *
 * @stable
 */
export function declareSection<
  Input,
  Output,
  Config extends Resolver<unknown, object> = Resolver<unknown, object>,
  Source extends Declaration<Input, unknown, never> = Declaration<
    Input,
    unknown,
    never
  >,
>(options: {
  /**
   * Validates the input the section reads.
   */
  declaration: Declaration<Input, unknown, never> & Source;
  /**
   * Recomputes the value on each read instead of caching it.
   */
  live?: boolean;
  /**
   * Computes the value from the validated input, reading other sections through
   * `config` and resolving the option, or one of its entries, through `reading`.
   */
  resolve(
    input: Input,
    config: Config,
    reading: ReadingOf<Source>,
  ): Output | Promise<Output>;
}): Section<Output, Config>;
/**
 * Declares a section reading no input.
 *
 * @stable
 */
export function declareSection<
  Output,
  Config extends Resolver<unknown, object> = Resolver<unknown, object>,
>(options: {
  /**
   * Recomputes the value on each read instead of caching it.
   */
  live?: boolean;
  /**
   * Computes the value, reading other sections through `config`.
   */
  resolve(input: undefined, config: Config): Output | Promise<Output>;
}): Section<Output, Config>;
export function declareSection({
  declaration,
  live = false,
  resolve,
}: {
  declaration?: Declaration<unknown, unknown, never>;
  live?: boolean;
  resolve(input: unknown, config: never, reading: unknown): unknown;
}): Section<unknown, never> {
  return freeze({
    declaration,
    live,
    resolve,
  });
}
