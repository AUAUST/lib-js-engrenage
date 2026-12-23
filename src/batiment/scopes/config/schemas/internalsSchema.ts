import { boolean } from "valibot";

import { declare } from "#foundation/options";

// @debt a package subpath is JavaScript's, declared here because the walk computes each domain's, until the language port splits it out (#1310)
export const internalsSchema = declare(boolean(), {
  description: "Whether every domain exposes its index under `<subpath>/internals`, with no stability guarantee.",
  optional: { value: false },
});
