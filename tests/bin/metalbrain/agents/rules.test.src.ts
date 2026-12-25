import { existsSync } from "node:fs";

import { multiselect } from "@clack/prompts";
import { afterEach, describe, expect, onTestFinished, test, vi } from "vitest";

import { defineProperty, ownDescriptor } from "@auaust/toolkit/object";

import { createRules } from "#bin/metalbrain/agents/rules";
import { workflowTimeout } from "#tests/constants.ts";
import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { createOwnHosts } from "#tests/helpers/createOwnHosts.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { runDefinition } from "#tests/helpers/runDefinition.ts";

const { commandHost } = createOwnHosts();

const rules = createRules(commandHost);

vi.mock(import("@clack/prompts"), async (original) => {
  return {
    ...(await original()),
    multiselect: vi.fn(),
  };
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

function createProject(files: Record<string, string> = {}) {
  const project = createTemporaryProject({
    "package.json": '{"type":"module"}',
    ".config/metalbrain.mjs": 'export default { preferred: ["claude"] };',
    "AGENTS.md": "# Project instructions\n",
    ...files,
  });

  mockCwd(project.root);

  return project;
}

describe("agents rules", () => {
  test(
    "installs by name and preserves existing files",
    { timeout: workflowTimeout },
    async () => {
      const project = createProject();

      await runDefinition(rules, "add", "tests");

      const installed = project.read(".claude/rules/tests.md");

      expect(installed).toContain(
        "@reference @auaust/engrenage/metalbrain/rules/tests.md",
      );

      expect(installed).toContain('"**/*.test.*"');
      expect(installed).not.toContain("category:");

      expect(project.read("AGENTS.md")).toBe("# Project instructions\n");

      project.write(".claude/rules/tests.md", `${installed}\nProject note.\n`);

      await runDefinition(rules, "add", "tests");

      expect(project.read(".claude/rules/tests.md")).toBe(
        `${installed}\nProject note.\n`,
      );

      await expect(runDefinition(rules, "add", "unknown")).rejects.toThrow(
        "Unknown agent rule",
      );

      expect(existsSync(project.resolve(".claude/rules/unknown.md"))).toBe(
        false,
      );

      await expect(
        runDefinition(rules, "add", "no-attribution"),
      ).rejects.toThrow("`attribution`");
    },
  );

  test("offers only missing rules, including non-default choices, and detects renamed references", async () => {
    const project = createProject({
      ".claude/rules/renamed.md": "<!-- @reference @auaust/engrenage/metalbrain/rules/tests.md -->\n<!-- @end -->\n",
      ".claude/rules/changesets.md": "Project-owned rule\n",
    });

    const descriptor = ownDescriptor(process.stdin, "isTTY");

    defineProperty(process.stdin, "isTTY", {
      configurable: true,
      value: true,
    });

    onTestFinished(() => {
      if (descriptor === undefined) {
        Reflect.deleteProperty(process.stdin, "isTTY");
      } else {
        defineProperty(process.stdin, "isTTY", descriptor);
      }
    });

    vi.mocked(multiselect).mockResolvedValue(["backlog"]);

    await runDefinition(rules);

    expect(multiselect).toHaveBeenCalledWith(
      expect.objectContaining({
        initialValues: ["git", "word-caps", "issues", "agent-records", "debt"],
        options: [
          expect.objectContaining({
            value: "git",
          }),
          expect.objectContaining({
            value: "word-caps",
          }),
          expect.objectContaining({
            value: "issues",
          }),
          expect.objectContaining({
            value: "backlog",
          }),
          expect.objectContaining({
            value: "agent-records",
          }),
          expect.objectContaining({
            value: "debt",
          }),
        ],
      }),
    );

    expect(project.read(".claude/rules/backlog.md")).toContain("# Backlog");

    expect(existsSync(project.resolve(".claude/rules/tests.md"))).toBe(false);

    expect(project.read(".claude/rules/changesets.md")).toBe(
      "Project-owned rule\n",
    );
  });
});
