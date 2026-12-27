import { record, string, unknown } from "valibot";

import { declare } from "@auaust/nexus/options";

export const tySchema = declare(record(string(), unknown()), {
  merge: {
    kind: "tree",
  },
  description: [
    "ty settings sync writes into `ty.toml` in each directory of a `foreign` environment selecting `python`, as `ty.toml` takes them.",
    "Tables merge key by key over engrenage's defaults, which set every rule to `error`; any other value replaces the default's.",
  ],
  optional: {
    value: {},
  },
});
