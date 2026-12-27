import type { GenericSchema, InferInput, InferOutput } from "valibot";

import { freeze } from "@auaust/toolkit/object";
import type { Default, Description } from "@auaust/nexus/options";

import { replaced } from "#foundation/options/constants";
import { createOptionSchema } from "#foundation/options/utils/createOptionSchema.ts";
import { resolveDefault } from "#foundation/options/utils/resolveDefault.ts";
import { validate } from "#foundation/options/utils/validate.ts";
import type { Declaration } from "#foundation/options/ports";
import type { DefaultValue, LayerMerge } from "#foundation/options/types";

type Unless<Flag, Value> = [Flag] extends [never] ? never : Value;

/**
 * Declares an option whose input `base` validates and `adjust` turns
 * into its value.
 *
 * @throws {Error} At resolve, when `schema` fails.
 * @stable
 */
export function declare<
  Base extends GenericSchema,
  Resolved,
  const Fallback,
  const Disabled = never,
  Context = unknown,
>(
  base: Base,
  options: {
    /**
     * Describes the option in its schema, above the default's explanation.
     */
    description?: Description;
    /**
     * How the option's layers combine; `replace` by default.
     */
    merge?: LayerMerge;
    /**
     * Narrows the input against the resolve context, at resolve.
     */
    schema?(context: Context): GenericSchema<InferInput<Base>>;
    /**
     * The value of a missing input, and the default `fallback` returns
     * to `adjust`.
     */
    optional: Default<Fallback, Context>;
    /**
     * Lets a `false` input disable the option.
     */
    disable?: {
      /**
       * The option's value when disabled.
       */
      readonly value: Disabled;
    };
    /**
     * Turns the validated input into the option's value.
     */
    adjust(
      input: InferOutput<Base>,
      fallback: () => DefaultValue<Fallback, InferOutput<Base>>,
      context: Context,
      path: string,
    ): Resolved;
  },
): Declaration<
  InferInput<Base> | undefined | Unless<NoInfer<Disabled>, false>,
  | NoInfer<Resolved>
  | DefaultValue<NoInfer<Fallback>, NoInfer<Resolved>>
  | NoInfer<Disabled>,
  NoInfer<Context>
>;
/**
 * Declares an option whose value is its input as `base` validates it.
 *
 * @throws {Error} At resolve, when the input is missing without `optional`,
 * or `schema` fails.
 * @stable
 */
export function declare<
  Base extends GenericSchema,
  const Fallback = never,
  const Disabled = never,
  Context = unknown,
>(
  base: Base,
  options?: {
    /**
     * Describes the option in its schema, above the default's explanation.
     */
    description?: Description;
    /**
     * How the option's layers combine; `replace` by default.
     */
    merge?: LayerMerge;
    /**
     * Narrows the input against the resolve context, at resolve.
     */
    schema?(context: Context): GenericSchema<InferInput<Base>>;
    /**
     * The value of a missing input; without it, the input is required.
     */
    optional?: Default<Fallback, Context>;
    /**
     * Lets a `false` input disable the option.
     */
    disable?: {
      /**
       * The option's value when disabled.
       */
      readonly value: Disabled;
    };
  },
): Declaration<
  | InferInput<Base>
  | Unless<NoInfer<Fallback>, undefined>
  | Unless<NoInfer<Disabled>, false>,
  | InferOutput<Base>
  | DefaultValue<NoInfer<Fallback>, InferOutput<Base>>
  | NoInfer<Disabled>,
  NoInfer<Context>
>;
export function declare(
  base: GenericSchema,
  options: {
    description?: Description;
    merge?: LayerMerge;
    schema?(context: unknown): GenericSchema;
    optional?: Default<unknown, unknown>;
    disable?: { readonly value: unknown };
    adjust?(
      input: unknown,
      fallback: () => unknown,
      context: unknown,
      path: string,
    ): unknown;
  } = {},
): Declaration<unknown, unknown, unknown> {
  const { schema: narrow, optional, disable, adjust } = options;

  function create(core: GenericSchema) {
    return createOptionSchema(core, {
      description: options.description,
      fallback: optional,
      optional: optional !== undefined,
      disabled: disable !== undefined,
    });
  }

  function resolve(input: unknown, context: unknown, path: string): unknown {
    const value = narrow === undefined
      ? input
      : validate(create(narrow(context)), input, path);

    if (disable !== undefined && value === false) {
      return disable.value;
    }

    if (value === undefined) {
      if (optional === undefined) {
        throw new Error(`${path} is required`);
      }

      return resolveDefault(optional, context);
    }

    if (adjust === undefined) {
      return value;
    }

    return adjust(
      value,
      () => {
        if (optional === undefined) {
          throw new Error(`${path} has no default`);
        }

        return resolveDefault(optional, context);
      },
      context,
      path,
    );
  }

  const { merge = replaced } = options;

  return freeze({
    schema: create(base),
    merge,
    resolve,
  });
}
