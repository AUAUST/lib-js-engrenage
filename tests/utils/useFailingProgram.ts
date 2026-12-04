import { afterEach, beforeEach, vi } from "vitest";

import { command, program } from "#nexus/cli/index.ts";
import { createTemporaryProject } from "#tests/utils/createTemporaryProject.ts";
import { createTestReporter } from "#tests/utils/createTestReporter.ts";
import { mockCwd } from "#tests/utils/mockCwd.ts";

const failing = command({
  name: "failing",
  action() {
    return Promise.resolve(() => {
      throw new Error("outer", { cause: new Error("inner") });
    });
  },
});

export function useFailingProgram() {
  let reporter = createTestReporter();

  beforeEach(() => {
    reporter = createTestReporter();

    mockCwd(createTemporaryProject({ "package.json": "{}" }).root);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();

    process.exitCode = undefined;
  });

  function getReporter() {
    return reporter;
  }

  function createProgram() {
    return program({
      root: command({ name: "program", subcommands: [failing] }),
      scenarios: reporter.scenarios,
    });
  }

  function printed() {
    return reporter.messages.map(({ text }) => text).join("\n");
  }

  return {
    getReporter,
    createProgram,
    printed,
  };
}
