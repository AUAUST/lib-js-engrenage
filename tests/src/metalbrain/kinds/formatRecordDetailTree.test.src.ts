import { afterEach, describe, expect, test, vi } from "vitest";

import { renderDenseEntry } from "@auaust/extendo/reports";
import { defaultScenarios } from "@auaust/extendo/scenarios";

import { backlog } from "#metalbrain/backlog/constants";
import { formatRecordDetailTree } from "#metalbrain/kinds";

const tree = formatRecordDetailTree([
  {
    kind: backlog,
    group: "tools",
    created: "2026-11-22T00:00:00Z",
    taps: [
      {
        id: "BL-3fa9c1",
        at: "2026-11-30T09:00:00Z",
      },
      {
        id: "BL-3fa9c1",
        at: "2026-12-03T08:00:00Z",
        note: "met again",
      },
    ],
    entry: {
      id: "BL-3fa9c1",
      title: "A claim",
      sites: ["a.ts:5", "a.ts:6-8", "b.ts", "a.ts:9"],
      why: "a `cast`",
    },
  },
]);

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

describe("formatRecordDetailTree", () => {
  test("prints content fields, then the joined sites and one dated line over the tap notes, for a person", async () => {
    vi.stubEnv("NO_COLOR", "1");
    vi.stubEnv("FORCE_COLOR", undefined);
    vi.stubEnv("TZ", "UTC");

    vi.useFakeTimers({
      toFake: ["Date"],
      now: Date.parse("2026-12-03T10:30:00Z"),
    });

    const stdout = vi
      .spyOn(process.stdout, "write")
      .mockImplementation(() => true);

    const printer = await defaultScenarios.human?.();

    printer?.print(tree, "log");

    expect(stdout.mock.calls.map(([chunk]) => String(chunk)).join("")).toBe(
      [
        "",
        "  backlog ",
        "  │",
        "  └ tools ",
        "    │",
        "    └ BL-3fa9c1  A claim",
        "        why    a cast",
        "        sites  a.ts:5, 6-8",
        "               b.ts",
        "               a.ts:9",
        "        added  11 days ago · 22 Nov 2026 · tapped 2× · last 2 hours ago · 3 Dec 2026, 08:00",
        "               met again",
        "",
      ].join("\n"),
    );
  });

  test("prints every field, `created` and each tap as a child node for agents", () => {
    expect(renderDenseEntry(tree)).toEqual([
      "backlog:",
      "└ tools:",
      "  BL-3fa9c1 A claim",
      "  ├ sites:",
      "  │ a.ts:5",
      "  │ a.ts:6-8",
      "  │ b.ts",
      "  │ a.ts:9",
      "  ├ why: a `cast`",
      "  ├ created: 2026-11-22T00:00:00Z",
      "  └ taps:",
      "    2026-11-30T09:00:00Z",
      "    2026-12-03T08:00:00Z met again",
    ]);
  });
});
