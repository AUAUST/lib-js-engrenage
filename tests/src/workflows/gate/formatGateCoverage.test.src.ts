import { expect, test } from "vitest";

import { readReportText } from "@auaust/extendo/reports";

import { formatGateCoverage } from "#workflows/gate";

test("names the steps that ran, leaving out the gate's bookkeeping", () => {
  expect(
    readReportText(
      formatGateCoverage(
        {
          scope: 2,
          reused: false,
        },
        {
          groups: [
            {
              name: "fixes",
              duration: 2,
              steps: [{ name: "prettier", duration: 2 }],
            },
            {
              name: "checks",
              duration: 3,
              steps: [
                { name: "typecheck", duration: 3 },
                { name: "prettier", duration: 1 },
              ],
            },
            {
              name: "tree",
              duration: 1,
              steps: [{ name: "identity", duration: 1 }],
            },
          ],
          duration: 6,
        },
      ),
    ),
  ).toBe("Gate passed: prettier, typecheck on 2 changed files");
});

test("states that a run without changes checked nothing", () => {
  expect(
    readReportText(
      formatGateCoverage(
        { scope: 0, reused: false },
        { groups: [], duration: 0 },
      ),
    ),
  ).toBe("Gate checked nothing: no change to check");
});
