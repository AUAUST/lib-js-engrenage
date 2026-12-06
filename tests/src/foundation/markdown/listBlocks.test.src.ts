import { describe, expect, test } from "vitest";

import { listBlocks } from "#foundation/markdown";

describe("listBlocks", () => {
  test("lists top-level blocks with heading names, nested lists inside their list", () => {
    const content = "Lead.\n\n### Order `a`\n\n- x\n  1. y\n\n```\n- z\n```\n\n| a |\n| - |\n\n> q";

    expect(
      listBlocks(content).map((block) => {
        return block.kind === "heading"
          ? [block.kind, block.depth, block.name]
          : [block.kind, content.slice(block.start, block.end)];
      }),
    ).toEqual([
      ["paragraph", "Lead."],
      ["heading", 3, "Order `a`"],
      ["list", "- x\n  1. y"],
      ["code", "```\n- z\n```"],
      ["table", "| a |\n| - |"],
      ["other", "> q"],
    ]);
  });
});
