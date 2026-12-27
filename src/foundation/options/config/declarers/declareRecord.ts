import { record, type GenericSchema } from "valibot";

import { isPlainObject } from "@auaust/toolkit";
import { entries, freeze } from "@auaust/toolkit/object";
import type { Default, Description } from "@auaust/nexus/options";

import { replaced } from "#foundation/options/constants";
import { createOptionSchema } from "#foundation/options/utils/createOptionSchema.ts";
import { resolveDefault } from "#foundation/options/utils/resolveDefault.ts";
import type { Declaration } from "#foundation/options/ports";
import type { LayerMerge, RecordDeclaration } from "#foundation/options/types";

/**
 * Declares a record option whose keys `key` validates and whose members `value`
 * resolves, each with its key appended to the error path.
 *
 * @throws {TypeError} At resolve, when the input, or its default, is no plain
 * object, a missing input without `optional` included.
 * @throws At resolve, whatever `assertResolved` throws to reject the record.
 * @stable
 */
export function declareRecord<
  Input,
  Output,
  Context,
  Fallback extends Readonly<Record<string, Input>> = never,
  Member extends Declaration<Input, Output, Context> = Declaration<
    Input,
    Output,
    Context
  >,
>(
  key: GenericSchema<string>,
  value: Declaration<Input, Output, Context> & Member,
  options?: {
    /**
     * Describes the option in its schema.
     */
    description?: Description;
    /**
     * The record a missing input resolves to.
     */
    optional?: Default<Fallback, Context>;
    /**
     * Rejects an invalid resolved record.
     */
    assertResolved?(
      output: Readonly<Record<string, Output>>,
      path: string,
    ): void;
  },
): RecordDeclaration<
  Member,
  | Readonly<Record<string, Input>>
  | ([NoInfer<Fallback>] extends [never] ? never : undefined),
  Readonly<Record<string, Output>>,
  Context
>;
export function declareRecord(
  key: GenericSchema<string>,
  value: Declaration<unknown, unknown, unknown>,
  options: {
    description?: Description;
    optional?: Default<unknown, unknown>;
    assertResolved?(
      output: Readonly<Record<string, unknown>>,
      path: string,
    ): void;
  } = {},
): RecordDeclaration<
  Declaration<unknown, unknown, unknown>,
  unknown,
  unknown,
  unknown
> {
  const { optional, assertResolved } = options;

  const schema = createOptionSchema(record(key, value.schema), {
    description: options.description,
    fallback: optional,
    optional: optional !== undefined,
    disabled: false,
  });

  function resolve(input: unknown, context: unknown, path: string): unknown {
    const source = input === undefined && optional !== undefined
      ? resolveDefault(optional, context)
      : input;

    if (!isPlainObject(source)) {
      throw new TypeError(`${path} must be an object`);
    }

    const resolved: Record<string, unknown> = {};

    for (const [name, member] of entries(source)) {
      resolved[name] = value.resolve(member, context, `${path}.${name}`);
    }

    assertResolved?.(resolved, path);

    return freeze(resolved);
  }

  const merge: LayerMerge = { kind: "record", value: value.merge ?? replaced };

  return freeze({
    member: value,
    schema,
    merge,
    resolve,
  });
}
