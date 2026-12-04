import { looseObject, strictObject, type StrictObjectIssue } from "valibot";

import { isPlainObject, isString, object } from "@auaust/toolkit";

import { createOptionSchema } from "#foundation/options/utils/createOptionSchema.ts";
import { resolveDefault } from "#foundation/options/utils/resolveDefault.ts";
import type { Declaration } from "#foundation/options/ports/Declaration.ts";
import type { Default } from "#foundation/options/ports/Default.ts";
import type { DeclarationEntries } from "#foundation/options/types/DeclarationEntries.ts";
import type { Description } from "#foundation/options/types/Description.ts";
import type { ObjectContext } from "#foundation/options/types/ObjectContext.ts";
import type { ObjectDeclaration } from "#foundation/options/types/ObjectDeclaration.ts";
import type { ObjectInput } from "#foundation/options/types/ObjectInput.ts";
import type { ObjectResolution } from "#foundation/options/types/ObjectResolution.ts";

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
     * Former keys, each with the key replacing it, named in its unknown-key error.
     */
    renamed?: Readonly<Record<string, keyof Entries & string>>;
    /**
     * Former keys, each with the reason it was removed, given in its
     * unknown-key error.
     */
    removed?: Readonly<Record<string, string>>;
    /**
     * Accepts unknown keys unvalidated, leaving them out of the resolved value.
     */
    loose?: Loose;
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
    renamed?: Readonly<Record<string, string>>;
    removed?: Readonly<Record<string, string>>;
    loose?: boolean;
  } = {},
): ObjectDeclaration<
  Readonly<Record<string, Declaration<unknown, unknown, unknown>>>,
  unknown,
  unknown,
  unknown
> {
  const {
    optional,
    disable,
    assert,
    renamed = {},
    removed = {},
    loose = false,
  } = options;

  function describe(issue: StrictObjectIssue): string {
    const key = issue.expected === "never" && isString(issue.input)
      ? issue.input
      : undefined;

    if (key !== undefined && object.hasOwn(renamed, key)) {
      return `Unknown key ${issue.received}, renamed "${renamed[key]}"`;
    }

    if (key !== undefined && object.hasOwn(removed, key)) {
      return `Unknown key ${issue.received}, removed: ${removed[key]}`;
    }

    return issue.message;
  }

  const shape = object.record(
    object.entries(entries).map(([key, declaration]) => {
      return [key, declaration.schema] as const;
    }),
  );

  const schema = createOptionSchema(
    loose ? looseObject(shape) : strictObject(shape, describe),
    {
      description: options.description,
      fallback: optional === true ? undefined : optional,
      optional: optional !== undefined,
      disabled: disable !== undefined,
    },
  );

  function resolve(input: unknown, context: unknown, path: string): unknown {
    if (input === undefined && optional === undefined) {
      throw new Error(`${path} is required`);
    }

    const source = input === undefined && optional !== undefined
      ? optional === true
        ? {}
        : resolveDefault(optional, context)
      : input;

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
    resolve,
  });
}
