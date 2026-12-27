import { record, string, unknown } from "valibot";

import { declare } from "@auaust/nexus/options";

export const pytestSchema = declare(record(string(), unknown()), {
  merge: {
    kind: "tree",
  },
  description: [
    "pytest settings sync writes into the `[pytest]` table of `pytest.toml` in each directory of a `foreign` environment selecting `python`, as that table takes them, with native TOML types.",
    "Tables merge key by key over engrenage's defaults, which turn on `strict`; any other value replaces the default's.",
  ],
  optional: {
    value: {},
  },
});
