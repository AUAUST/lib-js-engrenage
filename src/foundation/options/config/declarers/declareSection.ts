import { freeze } from "@auaust/toolkit/object";

import type { Resolver } from "#foundation/options/apis";
import type { Declaration, Section } from "#foundation/options/ports";

/**
 * Declares a section computed from the input `declaration` validates.
 *
 * @stable
 */
export function declareSection<
  Input,
  Output,
  Config extends Resolver<unknown, object> = Resolver<unknown, object>,
>(options: {
  /**
   * Validates the input the section reads.
   */
  declaration: Declaration<Input, unknown, never>;
  /**
   * Recomputes the value on each read instead of caching it.
   */
  live?: boolean;
  /**
   * Computes the value from the validated input, reading other sections
   * through `config`.
   */
  resolve(input: Input, config: Config): Output | Promise<Output>;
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
  resolve(input: unknown, config: never): unknown;
}): Section<unknown, never> {
  return freeze({
    declaration,
    live,
    resolve,
  });
}
