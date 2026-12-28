import { ESLint } from "eslint";
import { afterEach, expect, test, vi } from "vitest";

import { createLiveProject } from "#tests/helpers/createLiveProject.ts";
import { defineEslintConfig } from "#tools/eslint/config/defineEslintConfig";
import type { LoadedConfig } from "#project/config/types";

afterEach(() => {
  vi.unstubAllGlobals();
});

test.each([{ flags: [] }, { flags: ["unstable_native_nodejs_ts_config"] }])(
  "lints with the edited config in one process, flags $flags",
  async ({ flags }) => {
    const loaded = new Set<LoadedConfig>();

    vi.stubGlobal("defineLiveConfig", defineEslintConfig);
    vi.stubGlobal("loadedConfigs", loaded);

    const { resolve, initial, edits } = createLiveProject((reader) => {
      return {
        "app/eslint.config.ts": `const read = ${reader};

let builds = 0;

export default defineLiveConfig.at(import.meta.url)({}, async (config) => {
  loadedConfigs.add(config);
  builds += 1;

  return { settings: { live: await read(config), builds } };
});
`,
      };
    });

    async function readSettings(): Promise<unknown> {
      const eslint = new ESLint({ cwd: resolve("app"), flags });

      const { settings } = await eslint.calculateConfigForFile("src/index.ts");

      return settings;
    }

    expect(await readSettings()).toMatchObject({ live: initial, builds: 1 });
    expect(await readSettings()).toMatchObject({ live: initial, builds: 1 });
    expect(loaded.size).toBe(1);

    for (const { apply, expected } of edits) {
      apply();

      expect(await readSettings()).toMatchObject({ live: expected });
    }

    expect(loaded.size).toBe(4);
  },
);
