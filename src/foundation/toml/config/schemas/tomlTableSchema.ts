import {
  array,
  boolean,
  date,
  lazy,
  number,
  record,
  string,
  union,
  type GenericSchema,
} from "valibot";

import type { TomlTable, TomlValue } from "#foundation/toml/types";

const tomlValueSchema: GenericSchema<TomlValue> = lazy(() => {
  return union([
    string(),
    number(),
    boolean(),
    date(),
    array(tomlValueSchema),
    tomlTableSchema,
  ]);
});

/**
 * A table of values TOML can hold.
 */
export const tomlTableSchema: GenericSchema<TomlTable> = record(
  string(),
  tomlValueSchema,
);
