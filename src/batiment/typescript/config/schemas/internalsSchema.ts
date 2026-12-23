import { boolean } from "valibot";

import { declare } from "#foundation/options";

export const internalsSchema = declare(boolean(), {
  description: "Whether every domain exposes its index under `<subpath>/internals`, with no stability guarantee.",
  optional: { value: false },
});
