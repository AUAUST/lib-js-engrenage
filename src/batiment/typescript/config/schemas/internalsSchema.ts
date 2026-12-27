import { boolean } from "valibot";

import { declare } from "@auaust/nexus/options";

export const internalsSchema = declare(boolean(), {
  description: "Whether every domain exposes its index under `<subpath>/internals`, with no stability guarantee.",
  optional: { value: false },
});
