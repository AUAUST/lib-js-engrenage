import { freeze } from "@auaust/toolkit/object";

import type { Resolver } from "#foundation/options/apis/Resolver.ts";
import type { Declaration } from "#foundation/options/ports/Declaration.ts";
import type { Section } from "#foundation/options/ports/Section.ts";

// @debt `Config` takes the section's `config` annotation unchecked against the resolver `createResolver` passes, so no-unnecessary-type-parameters reports its single use; typing `config` as `Resolver` instead makes annotations that read `ConfigSections` circular, and the sound fix is sections typed by the resolver they receive
/**
 * Declares a section computed from the input `declaration` validates.
 *
 * @stable
 */
export function declareSection<
  Input,
  Output,
  Config extends Resolver<unknown, object> = Resolver,
>(options: {
  /**
   * Validates the input the section reads.
   */
  declaration: Declaration<Input, unknown, unknown>;
  /**
   * Recomputes the value on each read instead of caching it.
   */
  live?: boolean;
  /**
   * Computes the value from the validated input, reading other sections
   * through `config`.
   */
  resolve(input: Input, config: Config): Output | Promise<Output>;
}): Section<Output>;
/**
 * Declares a section reading no input.
 *
 * @stable
 */
export function declareSection<
  Output,
  Config extends Resolver<unknown, object> = Resolver,
>(options: {
  /**
   * Recomputes the value on each read instead of caching it.
   */
  live?: boolean;
  /**
   * Computes the value, reading other sections through `config`.
   */
  resolve(input: undefined, config: Config): Output | Promise<Output>;
}): Section<Output>;
export function declareSection({
  declaration,
  live = false,
  resolve,
}: {
  declaration?: Declaration<unknown, unknown, unknown>;
  live?: boolean;
  resolve(input: unknown, config: Resolver): unknown;
}): Section {
  return freeze({
    declaration,
    live,
    resolve,
  });
}
