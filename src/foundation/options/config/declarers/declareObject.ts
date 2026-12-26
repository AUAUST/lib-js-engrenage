import { looseObject } from "valibot";

import { isPlainObject, object } from "@auaust/toolkit";

import { closedObjectSchema } from "#foundation/options/config/schemas/closedObjectSchema.ts";
import { layered, replaced } from "#foundation/options/constants";
import { createOptionSchema } from "#foundation/options/utils/createOptionSchema.ts";
import { mergeLayers } from "#foundation/options/utils/mergeLayers.ts";
import { resolveDefault } from "#foundation/options/utils/resolveDefault.ts";
import type { Declaration, Default } from "#foundation/options/ports";
import type {
  DeclarationEntries,
  Description,
  LayerMerge,
  ObjectContext,
  ObjectDeclaration,
  ObjectInput,
  ObjectResolution,
} from "#foundation/options/types";

/**
 * Declares an object option resolving each of `entries` from its key, and
 * rejecting unknown keys unless `loose` is set.
 *
 * @throws {Error} At resolve, when the input is missing and `optional` unset.
 * @throws {TypeError} At resolve, when the input is no plain object.
 * @throws At resolve, whatever `assert` throws to reject the input.
 * @stable
 */
export function declareObject<
  const Entries extends DeclarationEntries,
  Optional = never,
  const Disabled extends object = never,
  DefaultContext = unknown,
  const Loose extends boolean = false,
>(
  entries: Entries,
  options?: {
    /**
     * Describes the option in its schema.
     */
    description?: Description;
    /**
     * Lets the input be missing: `true` resolves the entries from an empty
     * object, a default from its value.
     */
    optional?: Optional &
      (
        | true
        | Default<
            ObjectInput<Entries> | ([Disabled] extends [never] ? never : false),
            DefaultContext
          >
      );
    /**
     * Lets a `false` input disable the option; the value of any other input
     * gets `enabled: true`.
     */
    disable?: {
      /**
       * The option's value when disabled, given `enabled: false`.
       */
      readonly value: Disabled;
    };
    /**
     * Rejects an invalid input before its entries resolve.
     */
    assert?(input: ObjectInput<Entries>, path: string): void;
    /**
     * Accepts unknown keys unvalidated, leaving them out of the resolved value.
     */
    loose?: Loose;
    /**
     * Added to the message rejecting an unknown key, such as where to state it.
     */
    unknown?: string;
  },
): ObjectDeclaration<
  Entries,
  | (ObjectInput<Entries> &
      ([Loose] extends [true] ? Readonly<Record<string, unknown>> : unknown))
  | ([NoInfer<Optional>] extends [never] ? never : undefined)
  | ([NoInfer<Disabled>] extends [never] ? never : false),
  ObjectResolution<Entries, NoInfer<Disabled>>,
  ObjectContext<Entries> & NoInfer<DefaultContext>
>;
export function declareObject(
  entries: Readonly<Record<string, Declaration<unknown, unknown, unknown>>>,
  options: {
    description?: Description;
    optional?: true | Default<Record<string, unknown> | false, unknown>;
    disable?: { readonly value: object };
    assert?(input: Record<string, unknown>, path: string): void;
    loose?: boolean;
    unknown?: string;
  } = {},
): ObjectDeclaration<
  Readonly<Record<string, Declaration<unknown, unknown, unknown>>>,
  unknown,
  unknown,
  unknown
> {
  const { optional, disable, assert, loose = false, unknown } = options;

  const shape = object.record(
    object.entries(entries).map(([key, declaration]) => {
      return [key, declaration.schema] as const;
    }),
  );

  const schema = createOptionSchema(
    loose ? looseObject(shape) : closedObjectSchema(shape, unknown),
    {
      description: options.description,
      fallback: optional === true ? undefined : optional,
      optional: optional !== undefined,
      disabled: disable !== undefined,
    },
  );

  const merge: LayerMerge = {
    kind: "object",
    entries: object.mapValues(entries, (declaration) => {
      return declaration.merge ?? replaced;
    }),
    defaulted: optional !== undefined && optional !== true,
  };

  // @debt a default layered under a list adjustment warns of no excluded item it lacks, as the resolve context promises no reporter
  function applyDefault(input: unknown, context: unknown, path: string) {
    return optional === undefined ||
      optional === true ||
      !isPlainObject(input) ||
      !(layered in input)
      ? input
      : mergeLayers(merge, [input, resolveDefault(optional, context)], path, {
          warn() {},
        });
  }

  function resolve(input: unknown, context: unknown, path: string): unknown {
    if (input === undefined && optional === undefined) {
      throw new Error(`${path} is required`);
    }

    const source = input === undefined && optional !== undefined
      ? optional === true
        ? {}
        : resolveDefault(optional, context)
      : applyDefault(input, context, path);

    if (disable !== undefined && source === false) {
      return object.freeze({ ...disable.value, enabled: false });
    }

    if (!isPlainObject(source)) {
      throw new TypeError(`${path} must be an object`);
    }

    assert?.(source, path);

    const resolved: Record<string, unknown> = {};

    for (const [key, declaration] of object.entries(entries)) {
      resolved[key] = declaration.resolve(
        source[key],
        context,
        `${path}.${key}`,
      );
    }

    return object.freeze(
      disable === undefined ? resolved : { ...resolved, enabled: true },
    );
  }

  return object.freeze({
    entries,
    schema,
    merge,
    resolve,
  });
}
