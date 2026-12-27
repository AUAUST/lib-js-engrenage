import { toMerged } from "@auaust/toolkit/merger";
import { freeze } from "@auaust/toolkit/object";

import { declareSection, validate } from "#foundation/options";
import { tomlTableSchema, type TomlTable } from "#foundation/toml";
import { ruffSchema } from "#tools/ruff/config/schemas/ruffSchema.ts";
import { ruffDefaults } from "#tools/ruff/constants";

export const ruffSection = declareSection({
  declaration: ruffSchema,
  resolve(_input, _config, reading): TomlTable {
    const settings = validate(
      tomlTableSchema,
      reading.resolve(undefined),
      "ruff",
    );

    return freeze(toMerged(ruffDefaults, settings));
  },
});
