import { describe, expect, test } from "vitest";

import { listInstructionHints } from "#metalbrain/instructions/index.ts";

describe("listInstructionHints", () => {
  const content = [
    "Use a domain (a directory with an index), e.g. `nexus`, because it scales.",
    "",
    "Agents usually follow Writing (Precedence and conflicts › Conflicts).",
    "",
    "```md",
    "Code perhaps (a, b).",
    "```",
  ].join("\n");

  test("lists each pattern class in source order, skipping section references and code", () => {
    expect(listInstructionHints("AGENTS.md", content)).toEqual([
      {
        file: "AGENTS.md",
        line: 1,
        pattern: "parenthetical",
        text: "(a directory with an index)",
      },
      {
        file: "AGENTS.md",
        line: 1,
        pattern: "example",
        text: "e.g.",
      },
      {
        file: "AGENTS.md",
        line: 1,
        pattern: "rationale",
        text: "because",
      },
      {
        file: "AGENTS.md",
        line: 3,
        pattern: "hedge",
        text: "usually",
      },
    ]);
  });

  test("lists only the given lines", () => {
    expect(listInstructionHints("AGENTS.md", content, new Set([3]))).toEqual([
      {
        file: "AGENTS.md",
        line: 3,
        pattern: "hedge",
        text: "usually",
      },
    ]);
  });
});
