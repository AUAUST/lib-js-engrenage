import { afterEach, describe, expect, test, vi } from "vitest";

import { getFixture } from "#tests/utils/getFixture.ts";
import { mockCwd } from "#tests/utils/mockCwd.ts";
import { defineTsdownConfig } from "#tools/tsdown/config/defineTsdownConfig.ts";
import type { LoadedConfig } from "#project/config/types/LoadedConfig.ts";

const root = getFixture("tsdown");

afterEach(() => {
  vi.restoreAllMocks();
});

describe("defineTsdownConfig", () => {
  test("passes the resolved config to the callbacks and merges native configs last", async () => {
    mockCwd(root);

    const callback = vi.fn(async (config: LoadedConfig) => {
      return {
        bundle: [(await config.resolve("packageJson")).name],
      };
    });

    const tsdownConfig = await defineTsdownConfig(
      callback,
      {
        platform: "neutral",
      },
      async (config) => {
        return {
          exports: {
            exclude: [...(await config.resolve("tests")).dirs],
          },
        };
      },
    )(
      {},
      {
        ci: false,
        watch: {
          restart: vi.fn(),
          close: vi.fn(),
        },
      },
    );

    expect(callback).toHaveBeenCalledOnce();

    expect(tsdownConfig).toMatchObject({
      platform: "neutral",
      exports: {
        exclude: ["tests"],
      },
      deps: {
        onlyBundle: ["@fixture/tsdown"],
      },
      minify: true,
    });
  });
});
