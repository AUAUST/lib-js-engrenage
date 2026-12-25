import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { bindMetalbrain } from "#tests/helpers/bindMetalbrain.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { runDefinition } from "#tests/helpers/runDefinition.ts";

const metalbrain = bindMetalbrain();

const comments = [
  {
    file: "scripts/probe.py",
    line: 1,
    column: 1,
    text: " @debt probe marker",
  },
  {
    file: "src/malformed.ts",
    line: 1,
    column: 1,
    text: " @debt",
  },
  {
    file: "src/malformed.ts",
    line: 2,
    column: 1,
    text: " @Debt: malformed",
  },
  {
    file: "src/marked.ts",
    line: 1,
    column: 1,
    text: " @debt first marker in a source file",
  },
];

beforeEach(() => {
  mockCwd(
    createTemporaryProject({
      ".config/metalbrain.mjs": `export default { host: { listComments: () => (${JSON.stringify(comments)}) } };`,
    }).root,
  );
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("metalbrain debt", () => {
  test("prints one line per marker the project's comments hold, ignoring malformed ones", async () => {
    const { messages } = await runDefinition(metalbrain, "debt");

    expect(messages).toStrictEqual([
      {
        level: "log",
        text: "scripts/probe.py:1  probe marker",
        data: undefined,
      },
      {
        level: "log",
        text: "src/marked.ts:1  first marker in a source file",
        data: undefined,
      },
    ]);

    expect(process.exitCode).toBeUndefined();
  });

  test("states the markers as data", async () => {
    const { entries } = await runDefinition(metalbrain, "debt");

    expect(entries).toMatchObject([
      {
        kind: "data",
        value: [
          {
            file: "scripts/probe.py",
            line: 1,
            column: 1,
            statement: "probe marker",
          },
          {
            file: "src/marked.ts",
            line: 1,
            column: 1,
            statement: "first marker in a source file",
          },
        ],
      },
    ]);
  });
});
