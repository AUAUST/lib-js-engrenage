import type { Declaration } from "#foundation/options/ports";

/**
 * A record option's declaration, exposing the one its members share.
 */
export interface RecordDeclaration<
  Member extends Declaration<unknown, unknown, never>,
  Input,
  Output,
  Context,
> extends Declaration<Input, Output, Context> {
  readonly member: Member;
}
