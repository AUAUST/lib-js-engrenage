import { string } from "valibot";

import { declare } from "@auaust/nexus/options";

export const debtSchema = declare(string(), {
  description: "Why the member does not fit what the project is for, such as the earlier decision it stands on.",
  optional: { value: undefined },
});
