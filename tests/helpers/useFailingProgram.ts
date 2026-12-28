import { afterEach, beforeEach, vi } from "vitest";

import { command, program } from "@auaust/extendo";
import { join, map } from "@auaust/toolkit/array";

import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

const failing = command({
  name: "failing",
  description: "Fail with a cause.",
  action() {
    throw new Error("outer", { cause: new Error("inner") });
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
      root: command({
        name: "program",
        description: "Hold the failing command.",
        subcommands: [failing],
      }),
    });
  }

  function printed() {
    return join(
      map(reporter.messages, ({ text }) => text),
      "\n",
    );
  }

  return {
    getReporter,
    createProgram,
    printed,
  };
}
