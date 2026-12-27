import { toMerged } from "@auaust/toolkit/merger";
import { freeze } from "@auaust/toolkit/object";

import { declareSection, validate } from "#foundation/options";
import { tomlTableSchema, type TomlTable } from "#foundation/toml";
import { pytestSchema } from "#tools/pytest/config/schemas/pytestSchema.ts";
import { pytestDefaults } from "#tools/pytest/constants";

export const pytestSection = declareSection({
  declaration: pytestSchema,
  resolve(_input, _config, reading): TomlTable {
    const settings = validate(
      tomlTableSchema,
      reading.resolve(undefined),
      "pytest",
    );

    return freeze(toMerged(pytestDefaults, settings));
  },
});
