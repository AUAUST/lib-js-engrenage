import { describe, expect, test } from "vitest";

import { readComments } from "#project/languages";

describe("readComments", () => {
  test("reads line and block comments with the line and column of their opening delimiter", () => {
    const content = 'const a = 1; // trailing\n/* block\n spans */ const b = "// quoted";\n  // indented';

    expect(
      readComments(content, {
        name: "typescript",
        lineComment: "//",
        blockComment: ["/*", "*/"],
      }),
    ).toEqual([
      {
        line: 1,
        column: 14,
        text: " trailing",
      },
      {
        line: 2,
        column: 1,
        text: " block\n spans ",
      },
      {
        line: 4,
        column: 3,
        text: " indented",
      },
    ]);
  });

  test("reads an unclosed block comment to the end of the content", () => {
    expect(
      readComments("{% comment %} open", {
        name: "liquid",
        blockComment: ["{% comment %}", "{% endcomment %}"],
      }),
    ).toEqual([
      {
        line: 1,
        column: 1,
        text: " open",
      },
    ]);
  });
});
