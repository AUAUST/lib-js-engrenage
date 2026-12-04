import { environmentPresetFields } from "#batiment/environments/constants.ts";
import { declare } from "#foundation/options/index.ts";

export function declareLanguages(description: string) {
  return declare(environmentPresetFields.languages.wrapped, {
    description,
    optional: { value: undefined },
  });
}
