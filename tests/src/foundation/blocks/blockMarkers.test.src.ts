import { describe, expect, test } from "vitest";

import { join, map } from "@auaust/toolkit/array";

import { formatBlockMarker } from "#foundation/blocks/utils/formatBlockMarker.ts";
import { listBlockMarkers } from "#foundation/blocks/utils/listBlockMarkers.ts";
import type { BlockSyntax } from "#foundation/blocks";

const markdownBlocks: BlockSyntax = {
  open: "<!-- ",
  close: " -->",
  padding: "\n\n",
};

describe("block markers", () => {
  test("formats a marker with its arguments", () => {
    expect(formatBlockMarker(markdownBlocks, "reference", ["a"])).toBe(
      "<!-- @reference a -->",
    );
  });

  test("lists each marker of two blocks with its line", () => {
    const content = join(
      [
        "# Title",
        "<!-- @reference a -->",
        "<!-- @end -->",
        "<!-- @reference b -->",
        "text",
        "<!-- @end -->",
      ],
      "\n",
    );

    expect(
      map(
        listBlockMarkers(content, markdownBlocks),
        ({ directive, args, line }) => {
          return {
            directive,
            args,
            line,
          };
        },
      ),
    ).toEqual([
      {
        directive: "reference",
        args: ["a"],
        line: 2,
      },
      {
        directive: "end",
        args: [],
        line: 3,
      },
      {
        directive: "reference",
        args: ["b"],
        line: 4,
      },
      {
        directive: "end",
        args: [],
        line: 6,
      },
    ]);
  });

  test("lists the marker lines of a content with CRLF line endings", () => {
    const content = join(
      ["<!-- @reference a -->", "<!-- @end -->", ""],
      "\r\n",
    );

    expect(
      map(listBlockMarkers(content, markdownBlocks), ({ directive, line }) => {
        return { directive, line };
      }),
    ).toEqual([
      {
        directive: "reference",
        line: 1,
      },
      {
        directive: "end",
        line: 2,
      },
    ]);
  });
});
