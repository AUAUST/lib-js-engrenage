import { ESLint } from "eslint";

import { memoize } from "@auaust/toolkit/function";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createFixtureConfig } from "#tests/helpers/createFixtureConfig.ts";
import { getFixture } from "#tests/helpers/getFixture.ts";
import type { Options } from "#tools/eslint/types";

export const getFixtureLinter = memoize<
  (options?: Options, fix?: boolean) => Promise<ESLint>,
  string
>(
  async function (options?: Options, fix = false) {
    const root = getFixture("eslint");

    return new ESLint({
      cwd: root,
      fix,
      overrideConfigFile: true,
      overrideConfig: await createFixtureConfig(
        await loadConfig(root),
        options,
      ),
    });
  },
  (options, fix = false) => {
    return JSON.stringify({
      options,
      fix,
    });
  },
);
