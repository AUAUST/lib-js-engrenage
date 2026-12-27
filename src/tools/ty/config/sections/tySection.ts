import { toMerged } from "@auaust/toolkit/merger";
import { freeze } from "@auaust/toolkit/object";

import { declareSection, validate } from "#foundation/options";
import { tomlTableSchema, type TomlTable } from "#foundation/toml";
import { tySchema } from "#tools/ty/config/schemas/tySchema.ts";
import { tyDefaults } from "#tools/ty/constants";

export const tySection = declareSection({
  declaration: tySchema,
  resolve(_input, _config, reading): TomlTable {
    const settings = validate(
      tomlTableSchema,
      reading.resolve(undefined),
      "ty",
    );

    return freeze(toMerged(tyDefaults, settings));
  },
});
