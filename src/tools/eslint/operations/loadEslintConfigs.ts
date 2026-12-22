import { array, custom } from "valibot";

import { isPlainObject } from "@auaust/toolkit";
import { freeze } from "@auaust/toolkit/object";

import { eslint } from "#constants";
import { createConfigLoader } from "#foundation/config";
import { validate } from "#foundation/options";
import { loadConfig } from "#project/config";
import { createEslintConfig } from "#tools/eslint/operations/createEslintConfig.ts";
import type { Config } from "#tools/eslint/types";
import type { Directory } from "#types";

// @debt checks only that each config object is a plain object; ESLint validates the rest when it receives the array
const loadedConfigsSchema = array(
  custom<Config>(isPlainObject, "Expected an ESLint config object"),
);

const extensions = freeze([".js", ".mjs", ".cjs", ".ts", ".mts", ".cts"]);

/**
 * Loads the project's ESLint config array; without a config file where ESLint
 * looks for one, builds engrenage's default config instead.
 */
export async function loadEslintConfigs(root: Directory): Promise<Config[]> {
  const loader = createConfigLoader({
    name: eslint,
    forms: ["root"],
    extensions,
    createRootCheck: () => {
      return () => true;
    },
    missing: () => {},
  });

  const { file, input } = await loader.load(root);

  if (file === undefined) {
    return createEslintConfig(await loadConfig(root), {
      ignore: false,
    });
  }

  return validate(loadedConfigsSchema, input, file);
}
