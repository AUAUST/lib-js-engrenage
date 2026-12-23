import type { Resolver } from "#foundation/options/apis";
import type { Declaration } from "#foundation/options/ports/Declaration.ts";
import type { SectionResolve } from "#foundation/options/types";

/**
 * The value of a config key, computed from the input it reads and other sections;
 * `Config` is the resolver it needs, which the host collecting it must satisfy.
 *
 * @stable
 */
export interface Section<Output = unknown, Config = Resolver<unknown, object>> {
  /**
   * The declaration validating the section's input; `undefined` when the
   * section reads no input.
   */
  readonly declaration: Declaration<unknown, unknown, never> | undefined;
  /**
   * Whether the resolver recomputes the section on each read instead of caching
   * it; a cached section reading a live one recomputes when that value changes.
   */
  readonly live: boolean;
  /**
   * Computes the section's value.
   */
  readonly resolve: SectionResolve<Output, Config>;
}
