import { unset } from "@auaust/nexus/options";

import { environmentPresetFields } from "#batiment/environments/constants";
import { declare } from "#foundation/options";

export function declareLanguages(explain = "its kind's `languages`") {
  return declare(environmentPresetFields.languages.wrapped, {
    description: "Registered languages the environment holds, each a name or a selection with options, `{ name, options }`.",
    optional: unset(explain),
  });
}
