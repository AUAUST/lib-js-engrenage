import { describe, expect, test } from "vitest";

import { listProseLines } from "#foundation/markdown/index.ts";

describe("listProseLines", () => {
  test("lists headings, paragraphs and table cells by line, without frontmatter, code, HTML or comments", () => {
    const content = [
      "---",
      "name: skill",
      "---",
      "",
      "# Title",
      "",
      "Run `pnpm sync`, then **commit**",
      "its result.",
      "",
      "<!-- @reference x -->",
      "",
      "```sh",
      "echo prose",
      "```",
      "",
      "| Key | Value |",
      "| --- | --- |",
    ].join("\n");

    expect(listProseLines(content)).toEqual([
      { line: 5, text: "Title" },
      { line: 7, text: "Run ``, then commit" },
      { line: 8, text: "its result." },
      { line: 16, text: "Key Value" },
    ]);
  });
});
