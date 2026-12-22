import { expect, test } from "vitest";

import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { loadEslintConfigs } from "#tools/eslint/operations/loadEslintConfigs.ts";

test("loads the root ESLint config, and builds the default one when only .config/ holds one", async () => {
  const marker = 'export default [{ name: "marker" }];\n';

  const rooted = createTemporaryProject({
    "package.json": '{ "type": "module" }',
    "eslint.config.ts": marker,
  });

  expect(await loadEslintConfigs(rooted.root)).toEqual([{ name: "marker" }]);

  const hidden = createTemporaryProject({
    "package.json": '{ "type": "module" }',
    "engrenage.config.ts": "export default {};\n",
    ".config/eslint.config.ts": marker,
  });

  const configs = await loadEslintConfigs(hidden.root);

  expect(configs.length).toBeGreaterThan(1);
  expect(configs).not.toContainEqual({ name: "marker" });
});
