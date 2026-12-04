import { join } from "node:path";
import { pathToFileURL } from "node:url";

import { ESLint } from "eslint";
import { afterEach, describe, expect, test, vi } from "vitest";

import { map } from "@auaust/toolkit/array";

import { getFixture } from "#tests/utils/getFixture.ts";
import { mockCwd } from "#tests/utils/mockCwd.ts";
import { defineEslintConfig } from "#tools/eslint/config/defineEslintConfig.ts";
import type { LoadedConfig } from "#project/config/types/LoadedConfig.ts";

const root = getFixture("eslint");

afterEach(() => {
  vi.restoreAllMocks();
});

describe("defineEslintConfig", () => {
  test("passes the resolved config to the callbacks and appends native configs", async () => {
    mockCwd(root);

    const callback = vi.fn((config: LoadedConfig) => {
      return {
        stylistic: config.context.root === root,
        structure: { domainContent: false },
      };
    });

    const eslint = new ESLint({
      cwd: root,
      overrideConfigFile: true,
      overrideConfig: await defineEslintConfig(callback, async (config) => {
        return {
          files: map((await config.resolve("src")).dirs, (directory) => {
            return `${directory}/restricted.ts`;
          }),
          rules: {
            "auaust/no-typeof-undefined": "off",
          },
        };
      }),
    });

    const [result] = await eslint.lintFiles(["src/restricted.ts"]);

    expect(callback).toHaveBeenCalledOnce();

    const ruleIds = map(result?.messages ?? [], (message) => message.ruleId);

    expect(ruleIds).toEqual(["auaust/no-runtime-typeof"]);
  });

  test("loads the project holding the root it is rooted at", async () => {
    mockCwd(getFixture("tsdown"));

    const callback = vi.fn((_config: LoadedConfig) => {
      return {};
    });

    await defineEslintConfig.at(pathToFileURL(join(root, "eslint.config.ts")))(
      callback,
    );

    expect(callback).toHaveBeenCalledOnce();
    expect(callback.mock.calls[0]?.[0].context.root).toBe(root);
  });
});
