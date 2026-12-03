import { afterEach, expect, test, vi } from "vitest";

import { resolveBinary } from "#foundation/processes/index";
import { createTemporaryProject } from "#tests/utils/createTemporaryProject";
import { mockCwd } from "#tests/utils/mockCwd";
import { runDefinition } from "#tests/utils/runDefinition";
import { defineToolCommand } from "#workflows/cli/index";

vi.mock("#foundation/processes/index", async (importOriginal) => {
  return {
    ...(await importOriginal<object>()),
    resolveBinary: vi.fn(),
  };
});

afterEach(() => {
  vi.restoreAllMocks();

  process.exitCode = undefined;
});

test("loads the config with the run's reporter", async () => {
  const project = createTemporaryProject({
    "package.json": "{}",
    "tool.mjs": "",
  });

  mockCwd(project.root);
  vi.mocked(resolveBinary).mockResolvedValue(project.resolve("tool.mjs"));

  const reporter = await runDefinition(
    defineToolCommand({ name: "eslint", packageName: "eslint" }),
  );

  expect(reporter.warnings).toEqual([
    `No engrenage config found in ${project.root}, using defaults`,
  ]);
});
