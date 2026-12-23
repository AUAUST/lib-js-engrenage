import { configs as packageJsonConfigs } from "eslint-plugin-package-json";

import { packageJsonFile } from "#constants";
import {
  dependencyFields,
  packageJsonPropertyOrder,
} from "#project/package/constants";
import { pluginName } from "#tools/eslint/constants";
import type { Config } from "#tools/eslint/types";

export function createPackageJsonRules({
  hasOrigin,
}: {
  hasOrigin: boolean;
}): Config {
  return {
    name: `${pluginName}/package-json`,
    files: [`**/${packageJsonFile}`],
    languageOptions: packageJsonConfigs.recommended.languageOptions,
    rules: {
      ...packageJsonConfigs.recommended.rules,
      ...(!hasOrigin && { "package-json/require-repository": "off" }),
      "package-json/sort-collections": [
        "error",
        [
          "bin",
          "config",
          "files",
          "imports",
          "overrides",
          "scripts",
          ...dependencyFields,
          "inlinedDependencies",
          "peerDependenciesMeta",
        ],
      ],
      "package-json/order-properties": [
        "error",
        {
          order: [...packageJsonPropertyOrder],
        },
      ],
    },
  };
}
