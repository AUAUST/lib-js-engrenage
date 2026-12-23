import { afterEach, expect, test, vi } from "vitest";

import { fakeExecutables } from "@auaust/extendo/testing";

import { resolveBinary } from "#foundation/processes";
import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { runDefinition } from "#tests/helpers/runDefinition.ts";
import { defineToolCommand } from "#workflows/cli";

vi.mock("#foundation/processes", async (importOriginal) => {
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

test("ends by the signal that killed the tool", async () => {
  const project = createTemporaryProject({ "package.json": "{}" });

  mockCwd(project.root);
  vi.mocked(resolveBinary).mockResolvedValue(project.resolve("tool.mjs"));

  const kill = vi.spyOn(process, "kill").mockReturnValue(true);

  await fakeExecutables(
    () => {
      return { signal: "SIGTERM" };
    },
    () => {
      return runDefinition(
        defineToolCommand({ name: "eslint", packageName: "eslint" }),
      );
    },
  );

  expect(kill).toHaveBeenCalledExactlyOnceWith(process.pid, "SIGTERM");
});
