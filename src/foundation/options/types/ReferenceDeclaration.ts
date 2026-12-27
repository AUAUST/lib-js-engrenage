import type { Declaration } from "#foundation/options/ports";

/**
 * The declaration of an option declared elsewhere, exposing the one it refers to.
 */
export interface ReferenceDeclaration<
  Target extends Declaration<unknown, unknown, never>,
  Input,
  Output,
  Context,
> extends Declaration<Input, Output, Context> {
  target(this: void): Target;
}
