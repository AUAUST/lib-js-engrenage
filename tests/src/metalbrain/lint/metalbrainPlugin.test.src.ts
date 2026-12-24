import { Linter } from "eslint";
import { describe, expect, test } from "vitest";

import { metalbrainPlugin } from "#metalbrain/lint";

describe("metalbrainPlugin", () => {
  function lint(source: string) {
    const messages = new Linter().verify(source, [
      {
        plugins: { metalbrain: metalbrainPlugin },
      },
      metalbrainPlugin.configs.recommended,
    ]);

    return messages.map(({ ruleId, line }) => [ruleId, line]);
  }

  test("accepts debt markers opening their own comment", () => {
    expect(
      lint(
        "// @debt data.dirs could be empty when data is inactive\n/**\n * @debt first line\n * second line\n */\nexport {};\n",
      ),
    ).toEqual([]);
  });

  test("reports malformed debt markers", () => {
    const rule = "metalbrain/debt-markers";

    expect(
      lint(
        "// @debt\n// @Debt: nope\n// see @debt below\n// @debt: nope\nexport {};\n",
      ),
    ).toEqual([
      [rule, 1],
      [rule, 2],
      [rule, 3],
      [rule, 4],
    ]);
  });
});
