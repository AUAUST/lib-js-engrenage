import { expect, test } from "vitest";

import { renderAgentLimits } from "#metalbrain/runtimes/utils/renderAgentLimits.ts";

test("renders one row per agent with its limits", () => {
  expect(
    renderAgentLimits([
      {
        name: "worker",
        effort: "low",
        efforts: { involved: "medium", complex: "medium" },
      },
      {
        name: "consultant",
        effort: "medium",
        ceiling: 100_000,
      },
      {
        name: "helper",
      },
    ]),
  ).toBe(
    [
      "| Agent | Default effort | Effort by complexity | Fresh up to |",
      "| --- | --- | --- | --- |",
      "| `worker` | low | `involved`: medium, `complex`: medium | no limit |",
      "| `consultant` | medium | none | 100k context |",
      "| `helper` | inherited | none | no limit |",
    ].join("\n"),
  );
});

test("reports that no agent skill is installed", () => {
  expect(renderAgentLimits([])).toBe("No agent skills are installed.");
});
