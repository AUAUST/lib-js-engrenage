import { string } from "valibot";

import { declare } from "@auaust/nexus/options";

export const domainSpecifierSchema = declare(string(), {
  description: "Public specifier of the domain, overriding the one derived from its path.",
  optional: { value: undefined },
});
