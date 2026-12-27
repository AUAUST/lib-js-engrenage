import type { OptionPath } from "@auaust/nexus/options";

import type { ValueOrigin } from "#foundation/options/types";

/**
 * Resolves config sections by key over one input object, each section reading
 * the input it names and other sections.
 */
export interface Resolver<
  Context = unknown,
  Sections extends object = Readonly<Record<string, unknown>>,
> {
  /**
   * The context the resolver was created with, shared with every section
   * it resolves.
   */
  readonly context: Context;
  /**
   * The value the section of `key` resolves, computed once and reused until
   * a live section it read changes or `forget` drops it; a live section
   * recomputes on each read.
   *
   * @throws When `key` is unknown or refused, keys depend on each other in a
   * cycle, the input is invalid, or the section throws.
   */
  resolve<Key extends keyof Sections & string>(
    key: Key,
  ): Promise<Sections[Key]>;
  /**
   * The validated input of the section of `key`, with the input defaults applied;
   * `undefined` when the section reads no input.
   *
   * @throws When `key` is unknown or its input is invalid.
   */
  input(key: string): Promise<unknown>;
  /**
   * The highest source setting the value at `path`, one of its ancestors or a
   * value under it, `path` opening with the section's input name; with `item`,
   * the source placing it in the list at `path`.
   *
   * @throws When `key` is unknown, its input is invalid, or `path` is not
   * under its input name.
   */
  origin(key: string, path: OptionPath, item?: string): Promise<ValueOrigin>;
}
