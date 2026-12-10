import { afterEach, beforeEach, vi } from "vitest";

import { command, program } from "#nexus/cli";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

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
