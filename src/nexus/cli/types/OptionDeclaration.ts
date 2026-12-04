import type { OptionKey } from "#nexus/cli/types/OptionKey.ts";

/**
 * An option of a command, given as `--<name>` or its `short` flag, its parsed
 * value typed `Value`.
 */
export interface OptionDeclaration<
  Name extends string = string,
  Value = unknown,
> {
  /**
   * The option's long flag without its leading dashes.
   */
  readonly name: Name;
  /**
   * The key of its value among the command's option values: `OptionKey`
   * of its name.
   */
  readonly key: OptionKey<Name>;
  readonly type: "boolean" | "string";
  readonly description?: string;
  readonly short?: string;
  readonly placeholder?: string;
  readonly default?: Value;
  readonly required: boolean;
  readonly multiple: boolean;
  /**
   * The text splitting each value given into items.
   */
  readonly separator?: string;
  /**
   * Whether its value lists its items: it is `multiple` or has a separator.
   */
  readonly list: boolean;
  readonly choices?: readonly string[];
  /**
   * The names of the options it cannot be used with.
   */
  readonly conflicts: readonly string[];
  // @debt the item `parse` returns is untyped, unlike an argument's: typing it needs `Value` split into item, list and presence as `ArgumentDeclaration` does
  /**
   * Maps each item given to a string option.
   */
  parse?(item: string): unknown;
}
