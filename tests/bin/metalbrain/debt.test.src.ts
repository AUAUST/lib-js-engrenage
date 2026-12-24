import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { binaryTimeout } from "#tests/helpers/binaryTimeout.ts";
import { bindMetalbrain } from "#tests/helpers/bindMetalbrain.ts";
import { getFixture } from "#tests/helpers/getFixture.ts";
import { runDefinition } from "#tests/helpers/runDefinition.ts";

const metalbrain = bindMetalbrain();

beforeEach(() => {
  mockCwd(getFixture("debt"));
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("metalbrain debt", { timeout: binaryTimeout }, () => {
  test("prints one line per marker of every language, ignoring malformed markers", async () => {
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
