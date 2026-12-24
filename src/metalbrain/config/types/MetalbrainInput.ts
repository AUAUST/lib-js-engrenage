import type { MaybeAsyncFn } from "@auaust/toolkit/types";

import type { InputOf } from "#foundation/options";
import type { metalbrainSchema } from "#metalbrain/config/config/schemas/metalbrainSchema.ts";
import type { HostFunctions } from "#metalbrain/config/ports";

type Input = Omit<NonNullable<InputOf<typeof metalbrainSchema>>, "host">;

/**
 * What a project states in `.config/metalbrain.ts`, a function computing the
 * value of its key, but in `host`, once an option under it is needed.
 */
export type MetalbrainInput = {
  readonly [Name in keyof Input]: Input[Name] | MaybeAsyncFn<Input[Name]>;
} & {
  /**
   * The answers only the program hosting metalbrain can give.
   */
  readonly host?: HostFunctions;
};
