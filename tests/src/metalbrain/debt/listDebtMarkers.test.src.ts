import { describe, expect, test } from "vitest";

import { listDebtMarkers } from "#metalbrain/debt";

describe("listDebtMarkers", () => {
  test("lists the markers opening comments, sorted by file and line, ignoring malformed ones", async () => {
    const markers = await listDebtMarkers(async () => {
      return [
        {
          file: "src/b.ts",
          line: 4,
          column: 1,
          text: " @debt later line",
        },
        {
          file: "src/b.ts",
          line: 1,
          column: 3,
          text: "*\n * @debt first line\n * second line\n ",
        },
        {
          file: "src/a.py",
          line: 2,
          column: 1,
          text: " @debt python marker",
        },
        {
          file: "src/a.py",
          line: 3,
          column: 1,
          text: " @debt",
        },
        {
          file: "src/a.py",
          line: 4,
          column: 1,
          text: " @debt: malformed",
        },
        {
          file: "src/a.py",
          line: 5,
          column: 1,
          text: " see @debt below",
        },
      ];
    });

    expect(markers).toEqual([
      {
        file: "src/a.py",
        line: 2,
        column: 1,
        statement: "python marker",
      },
      {
        file: "src/b.ts",
        line: 1,
        column: 3,
        statement: "first line second line",
      },
      {
        file: "src/b.ts",
        line: 4,
        column: 1,
        statement: "later line",
      },
    ]);
  });
});
