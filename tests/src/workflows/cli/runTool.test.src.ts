import { afterEach, expect, test, vi } from "vitest";

import { resolveBinary } from "#foundation/processes/index.ts";
import { createTemporaryProject } from "#tests/utils/createTemporaryProject.ts";
import { mockCwd } from "#tests/utils/mockCwd.ts";
import { runDefinition } from "#tests/utils/runDefinition.ts";
import { defineToolCommand } from "#workflows/cli/index.ts";

vi.mock("#foundation/processes/index.ts", async (importOriginal) => {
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
