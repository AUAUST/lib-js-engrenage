import type { Resolver } from "#foundation/options/apis/Resolver.ts";
import type { Declaration } from "#foundation/options/ports/Declaration.ts";
import type { ValueOrigin } from "#foundation/options/types/ValueOrigin.ts";

/**
 * Reads named inputs out of one input object, each with its default layers
 * applied, for the sections of a resolver.
 */
export interface InputReader<Context = unknown> {
  /**
   * The input `name`, with its default layers applied and validated against
   * `declaration`; cached per declaration once valid.
   *
   * @throws When the input is invalid.
   */
  read(
    name: string,
    declaration: Declaration<unknown, unknown, unknown>,
    reader: Resolver<Context>,
  ): Promise<unknown>;
  /**
   * The source of the value at `path`, dotted under `name`, as `Resolver.origin`
   * states it.
   *
   * @throws When the input is invalid, or `path` is not under `name`.
   */
  origin(
    name: string,
    path: string,
    declaration: Declaration<unknown, unknown, unknown>,
    reader: Resolver<Context>,
  ): Promise<ValueOrigin>;
}
