import { afterEach, describe, expect, test, vi } from "vitest";

import { join, map } from "@auaust/toolkit/array";
import { split, trim } from "@auaust/toolkit/string";

import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { runDefinition } from "#tests/helpers/runDefinition.ts";

import engrenage from "#bin/engrenage";

function createProject() {
  const project = createTemporaryProject({
    "package.json": '{"name":"project","type":"module"}',
    "engrenage.config.ts": "export default {};\n",
    "node_modules/eslint/package.json": JSON.stringify({
      name: "eslint",
      bin: { eslint: "./bin.mjs" },
    }),
    "node_modules/eslint/bin.mjs": join(
      [
        'import { appendFileSync } from "node:fs";',
        'appendFileSync(new URL("./runs.jsonl", import.meta.url), `${JSON.stringify(process.argv.slice(2))}\\n`);',
        "",
      ],
      "\n",
    ),
  });

  mockCwd(project.root);

  return project;
}

function readRecordedRuns(
  project: ReturnType<typeof createProject>,
): unknown[] {
  return map(
    split(trim(project.read("node_modules/eslint/runs.jsonl")), "\n"),
    (line) => {
      return JSON.parse(line);
    },
  );
}

const flagArguments = ["--flag", "unstable_native_nodejs_ts_config"];

describe("engrenage eslint", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("runs without a cache, passing an operand matching no file as given", async () => {
    const project = createProject();

    await runDefinition(engrenage, "eslint", "src");

    expect(readRecordedRuns(project)).toEqual([
      [...flagArguments, "--no-warn-ignored", "--", "src"],
    ]);
  });

  test.each(["--debug", "--silent"])(
    "passes %s to each run, the tooling environment's files apart from those outside every environment",
    async (flag) => {
      const project = createProject();

      await runDefinition(engrenage, "eslint", flag);

      expect(readRecordedRuns(project)).toEqual([
        [
          ...flagArguments,
          flag,
          "--no-warn-ignored",
          "--",
          "engrenage.config.ts",
        ],
        [...flagArguments, flag, "--no-warn-ignored", "--", "package.json"],
      ]);
    },
  );

  test("runs once with an option spanning the whole run", async () => {
    const project = createProject();

    await runDefinition(engrenage, "eslint", "--format", "json");

    expect(readRecordedRuns(project)).toEqual([
      [...flagArguments, "--format", "json"],
    ]);
  });
});
