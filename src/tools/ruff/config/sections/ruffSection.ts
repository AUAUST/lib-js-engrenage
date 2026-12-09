import { toMerged } from "@auaust/toolkit/merger";
import { freeze } from "@auaust/toolkit/object";

import { declareSection, validate } from "#foundation/options";
import { tomlTableSchema, type TomlTable } from "#foundation/toml";
import { ruffSchema } from "#tools/ruff/config/schemas/ruffSchema.ts";
import { ruffDefaults } from "#tools/ruff/constants";

export const ruffSection = declareSection({
  declaration: ruffSchema,
  resolve(input): TomlTable {
    const settings = validate(
      tomlTableSchema,
      ruffSchema.resolve(input, undefined, "ruff"),
      "ruff",
    );

    return freeze(toMerged(ruffDefaults, settings));
  },
});
