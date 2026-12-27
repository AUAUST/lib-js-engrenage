import { boolean } from "valibot";

import { declare } from "@auaust/nexus/options";

export const domainInternalsSchema = declare(boolean(), {
  description: "Overrides `structure.internals` for this domain.",
  optional: { value: undefined },
});
