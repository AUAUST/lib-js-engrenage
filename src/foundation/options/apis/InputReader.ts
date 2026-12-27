import type { OptionPath } from "@auaust/nexus/options";

import type { Declaration } from "#foundation/options/ports";
import type { ValueOrigin } from "#foundation/options/types";

/**
 * Reads named inputs out of one input object, each with its default layers
 * applied, for the sections of a resolver.
 */
export interface InputReader<Config> {
  /**
   * The input `name`, with its default layers applied and validated against
   * `declaration`; cached per declaration once valid.
   *
   * @throws When the input is invalid.
   */
  read(
    name: string,
    declaration: Declaration<unknown, unknown, never>,
    reader: Config,
  ): Promise<unknown>;
  /**
   * The source of the value at `path`, whose first key is `name`, as
   * `Resolver.origin` states it.
   *
   * @throws When the input is invalid, or `path` is not under `name`.
   */
  origin(
    name: string,
    path: OptionPath,
    declaration: Declaration<unknown, unknown, never>,
    reader: Config,
    item?: string,
  ): Promise<ValueOrigin>;
}
