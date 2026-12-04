import { freeze } from "@auaust/toolkit/object";

import { toOptionKey } from "#nexus/cli/utils/toOptionKey.ts";
import type { OptionDeclaration } from "#nexus/cli/types/OptionDeclaration.ts";

interface BooleanOptionInput {
  readonly name: string;
  readonly type: "boolean";
  readonly description?: string;
  readonly short?: string;
  readonly default?: boolean;
  readonly conflicts?: readonly string[];
}

interface StringOptionInput {
  readonly name: string;
  readonly type: "string";
  readonly description?: string;
  readonly short?: string;
  readonly placeholder?: string;
  readonly default?: unknown;
  readonly required?: boolean;
  /**
   * Whether each repeat of the option adds its items to its value.
   */
  readonly multiple?: boolean;
  /**
   * Splits each value given into trimmed items, dropping empty ones.
   */
  readonly separator?: string;
  /**
   * The only items the option accepts.
   */
  readonly choices?: readonly string[];
  readonly conflicts?: readonly string[];
  /**
   * Maps each item given, after the `choices` check.
   */
  parse?(item: string): unknown;
}

type OptionInput = BooleanOptionInput | StringOptionInput;

type OptionField = keyof BooleanOptionInput | keyof StringOptionInput;

type StringItem<Input> = Input extends {
  parse(...parameters: never): infer Parsed;
}
  ? Parsed
  : Input extends { readonly choices: readonly (infer Choice)[] }
    ? Choice
    : string;

type StringValue<Input> = Input extends
  { readonly multiple: true } | { readonly separator: string }
  ? StringItem<Input>[]
  : StringItem<Input>;

type Presence<Input> = Input extends
  { readonly default: NonNullable<unknown> } | { readonly required: true }
  ? never
  : undefined;

type OptionValue<Input> =
  | (Input extends { readonly type: "boolean" }
      ? Input extends { readonly default: boolean }
        ? boolean
        : true
      : StringValue<Input>)
  | Presence<Input>;

/**
 * Declares an option: a boolean flag, `true` when given, or a string option,
 * listing items when `multiple` or given a `separator`; `undefined` when not
 * given, unless it has a `default` or is `required`. Its value is keyed by its
 * name in camelCase, as `OptionKey` states.
 *
 * @pure
 */
export function option<const Input extends OptionInput>(
  input: Input & Readonly<Record<Exclude<keyof Input, OptionField>, never>>,
): OptionDeclaration<Input["name"], OptionValue<Input>>;
export function option(input: OptionInput): OptionDeclaration {
  const required = input.type === "string" && input.required === true;

  const multiple = input.type === "string" && input.multiple === true;

  const separator = input.type === "string" ? input.separator : undefined;

  return freeze({
    name: input.name,
    key: toOptionKey(input.name),
    type: input.type,
    ...(input.description !== undefined && {
      description: input.description,
    }),
    ...(input.short !== undefined && { short: input.short }),
    ...(input.type === "string" &&
      input.placeholder !== undefined && {
        placeholder: input.placeholder,
      }),
    ...(input.default !== undefined && { default: input.default }),
    required,
    multiple,
    ...(separator !== undefined && { separator }),
    list: multiple || separator !== undefined,
    ...(input.type === "string" &&
      input.choices !== undefined && {
        choices: freeze([...input.choices]),
      }),
    conflicts: freeze([...(input.conflicts ?? [])]),
    ...(input.type === "string" &&
      input.parse !== undefined && { parse: input.parse }),
  });
}
