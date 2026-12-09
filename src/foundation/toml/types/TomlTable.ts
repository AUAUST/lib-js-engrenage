import type { TomlValue } from "#foundation/toml/types/TomlValue.ts";

/**
 * A TOML table by key; an `undefined` value leaves its key out.
 */
export interface TomlTable {
  readonly [key: string]: TomlValue | undefined;
}
