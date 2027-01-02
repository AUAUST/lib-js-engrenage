import type { Maybe } from "@auaust/toolkit/types";

import { createEslintConfig as createConfig } from "#tools/eslint/operations/createEslintConfig.ts";
import type { LoadedConfig } from "#project/config/types";
import type { Config, Options } from "#tools/eslint/types";

const contractsOff: Config = {
  rules: {
    "batiment/domain-content": "off",
    "batiment/index-declarations": "off",
    "batiment/role-contracts": "off",
    "batiment/role-exports": "off",
    "batiment/readonly-constants": "off",
    "batiment/type-only-roles": "off",
  },
};

export async function createFixtureConfig(
  config: LoadedConfig,
  options?: Maybe<Options>,
) {
  return [...(await createConfig(config, options)), contractsOff];
}
