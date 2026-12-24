import { existsSync } from "node:fs";

import { multiselect } from "@clack/prompts";
import { afterEach, describe, expect, onTestFinished, test, vi } from "vitest";

import { defineProperty, ownDescriptor } from "@auaust/toolkit/object";

import { createRules } from "#bin/metalbrain/agents/rules";
import { workflowTimeout } from "#tests/constants.ts";
import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { createEngrenageHosts } from "#tests/helpers/createEngrenageHosts.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { runDefinition } from "#tests/helpers/runDefinition.ts";

const { commandHost } = createEngrenageHosts();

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
    "engrenage.config.ts": 'export default { agents: { preferred: ["claude"] } };',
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

      await runDefinition(rules, "add", "code-style");

      const installed = project.read(".claude/rules/code-style.md");

      expect(installed).toContain(
        "@reference @auaust/engrenage/metalbrain/rules/code-style.md",
      );

      expect(installed).toContain('"**/*.ts"');
      expect(installed).not.toContain("category:");

      expect(project.read("AGENTS.md")).toBe("# Project instructions\n");

      project.write(
        ".claude/rules/code-style.md",
        `${installed}\nProject note.\n`,
      );

      await runDefinition(rules, "add", "code-style");

      expect(project.read(".claude/rules/code-style.md")).toBe(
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
      ).rejects.toThrow("agents.attribution");
    },
  );

  test("offers only missing rules, including non-default choices, and detects renamed references", async () => {
    const project = createProject({
      ".claude/rules/renamed.md": "<!-- @reference @auaust/engrenage/metalbrain/rules/code-style.md -->\n<!-- @end -->\n",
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

    vi.mocked(multiselect).mockResolvedValue(["prefer-toolkit"]);

    await runDefinition(rules);

    expect(multiselect).toHaveBeenCalledWith(
      expect.objectContaining({
        initialValues: [
          "git",
          "word-caps",
          "issues",
          "agent-records",
          "debt",
          "tests",
          "structure",
          "typescript",
        ],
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
          expect.objectContaining({
            value: "tests",
          }),
          expect.objectContaining({
            value: "structure",
          }),
          expect.objectContaining({
            value: "typescript",
          }),
          expect.objectContaining({
            value: "prefer-toolkit",
          }),
        ],
      }),
    );

    expect(project.read(".claude/rules/prefer-toolkit.md")).toContain(
      "# Toolkit",
    );

    expect(existsSync(project.resolve(".claude/rules/code-style.md"))).toBe(
      false,
    );

    expect(project.read(".claude/rules/changesets.md")).toBe(
      "Project-owned rule\n",
    );
  });
});
