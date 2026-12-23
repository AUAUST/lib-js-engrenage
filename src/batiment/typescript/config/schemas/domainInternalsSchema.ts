import { boolean } from "valibot";

import { declare } from "#foundation/options";

export const domainInternalsSchema = declare(boolean(), {
  description: "Overrides `structure.internals` for this domain.",
  optional: { value: undefined },
});
