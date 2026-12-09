import type { TomlTable } from "#foundation/toml/types/TomlTable.ts";

export type TomlValue =
  | string
  | number
  | boolean
  | Date
  | readonly TomlValue[]
  | TomlTable;
