import { record, string, unknown } from "valibot";

import { declare } from "@auaust/nexus/options";

export const ruffSchema = declare(record(string(), unknown()), {
  merge: {
    kind: "tree",
  },
  description: [
    "Ruff settings sync writes into `ruff.toml` in each directory of a `foreign` environment selecting `python`, as `ruff.toml` takes them.",
    "Tables merge key by key over engrenage's defaults, which select every lint rule but those conflicting with Ruff's formatter and ignore under `lint.per-file-ignores` the rules active tools' conventions break on their files; any other value replaces the default's.",
  ],
  optional: {
    value: {},
  },
});
