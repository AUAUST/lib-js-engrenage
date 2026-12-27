import { describe, expect, test } from "vitest";

import { map } from "@auaust/toolkit/array";

import { listBlocks } from "#foundation/markdown";

describe("listBlocks", () => {
  test("lists top-level blocks with heading names, list items and table body rows, nested lists inside their item", () => {
    const content = "Lead.\n\n### Order `a`\n\n- x\n  1. y\n- w\n\n```\n- z\n```\n\n| a |\n| - |\n| b |\n\n> q";

    expect(
      map(listBlocks(content), (block) => {
        if (block.kind === "heading") {
          return [block.kind, block.depth, block.name];
        }

        const text = content.slice(block.start, block.end);

        return "items" in block
          ? [
              block.kind,
              text,
              map(block.items, ({ start, end, items }) => {
                return [
                  content.slice(start, end),
                  map(items, (item) => content.slice(item.start, item.end)),
                ];
              }),
            ]
          : [block.kind, text];
      }),
    ).toEqual([
      ["paragraph", "Lead."],
      ["heading", 3, "Order `a`"],
      [
        "list",
        "- x\n  1. y\n- w",
        [
          ["- x\n  1. y", ["1. y"]],
          ["- w", []],
        ],
      ],
      ["code", "```\n- z\n```"],
      ["table", "| a |\n| - |\n| b |", [["| b |", []]]],
      ["other", "> q"],
    ]);
  });
});
