import { parseTOML } from "confbox/toml";
import { parse } from "valibot";

import { tomlTableSchema } from "#foundation/toml/config/schemas/tomlTableSchema.ts";
import type { TomlTable } from "#foundation/toml/types";

/**
 * The table the TOML document `text` holds.
 *
 * @throws When `text` is not valid TOML.
 */
export function parseToml(text: string): TomlTable {
  return parse(tomlTableSchema, parseTOML(text));
}
