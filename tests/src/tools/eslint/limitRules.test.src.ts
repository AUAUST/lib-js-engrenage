import { describe, expect, test } from "vitest";

import { filter } from "@auaust/toolkit/array";
import { repeat, startsWith } from "@auaust/toolkit/string";

import { lintedProjectRules } from "#tests/helpers/lintedProjectRules.ts";

describe("complexity limits", () => {
  const source = `export function pick(value: number): number {
  if (value > 0) {
    return value;
  }

  return 0;
}
`;

  const rules = [
    "engrenage/cognitive-complexity",
    "engrenage/max-lines-per-function",
    "engrenage/max-lines",
  ];

  test("allow code within the default limits", async () => {
    const reported = await lintedProjectRules(source);

    for (const rule of rules) {
      expect(reported).not.toContain(rule);
    }
  });

  test("apply the figures of the limits section", async () => {
    const reported = await lintedProjectRules(source, {
      engrenageConfig: "export default { limits: { cognitiveComplexity: 0, functionLines: 2, fileLines: 2 } };\n",
    });

    expect(reported).toEqual(expect.arrayContaining(rules));
  });

  test("limit the length of test files apart, to 500 lines by default", async () => {
    async function listLengthRules(lines: number, engrenageConfig?: string) {
      const reported = await lintedProjectRules(repeat("act();\n", lines), {
        filePath: "tests/act.test.ts",
        engrenageConfig,
      });

      return filter(reported, (rule) => {
        return startsWith(rule, "engrenage/max-lines");
      });
    }

    expect(await listLengthRules(500)).toEqual([]);

    expect(await listLengthRules(501)).toEqual([
      "engrenage/max-lines-per-test-file",
    ]);

    expect(
      await listLengthRules(
        2,
        "export default { limits: { fileLines: 1, testFileLines: 2 } };\n",
      ),
    ).toEqual([]);

    expect(
      await listLengthRules(
        2,
        "export default { limits: { testFileLines: 1 } };\n",
      ),
    ).toEqual(["engrenage/max-lines-per-test-file"]);
  });

  test("report identical functions", async () => {
    const body = `{
  const doubled = value * 2;
  const shifted = doubled + 1;

  return shifted;
}`;

    const reported = await lintedProjectRules(
      `export function first(value: number): number ${body}\n\nexport function second(value: number): number ${body}\n`,
    );

    expect(reported).toContain("engrenage/no-identical-functions");
  });
});
