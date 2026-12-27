import { stringifyTOML } from "confbox/toml";

import { trimEnd } from "@auaust/toolkit/string";

import type { TomlTable } from "#foundation/toml/types";

/**
 * The TOML document holding `table`, each nested table under its own header,
 * ending with a newline.
 */
export function stringifyToml(table: TomlTable): string {
  return `${trimEnd(stringifyTOML(table))}\n`;
}
