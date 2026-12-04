import type { ConfigKey } from "#project/config/index.ts";
import type { ConventionSections } from "#tools/eslint/types/ConventionSections.ts";
import type { ConventionValues } from "#tools/eslint/types/ConventionValues.ts";

export interface ResolvedSections {
  has(key: ConfigKey): boolean;
  pick<Sections extends ConventionSections>(
    sections: Sections | undefined,
  ): ConventionValues<Sections>;
}
