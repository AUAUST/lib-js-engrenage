import { expect, test } from "vitest";

import { readReportText } from "@auaust/extendo/reports";

import { formatGateSummary } from "#workflows/gate";

test("names the failing steps in order", () => {
  expect(
    readReportText(
      formatGateSummary([
        { step: "structure", output: "" },
        { step: "typecheck", output: "" },
      ]),
    ),
  ).toBe("Failing steps: structure, typecheck");
});
