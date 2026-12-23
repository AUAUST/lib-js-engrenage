import { string } from "valibot";

import { declare } from "#foundation/options";
import { standardDocTier } from "#project/docs/constants";

export const roleDocsSchema = declare(string(), {
  description: "The doc tier of its modules, a name of `docs.budgets`: the budget their docs keep to.",
  optional: { value: standardDocTier },
});
