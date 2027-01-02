import "#bin/engrenage/actions/init.ts";

import { existsSync } from "node:fs";

import { expect, test, vi } from "vitest";

import { filter, find, join } from "@auaust/toolkit/array";
import { toPromise } from "@auaust/toolkit/async";
import { split, startsWith } from "@auaust/toolkit/string";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { runSync, settleChanges } from "#project/sync";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createSetupProject } from "#tests/helpers/createSetupProject.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
import { readTestPnpmVersions } from "#tests/helpers/readTestPnpmVersions.ts";
import { useInitProgram } from "#tests/helpers/useInitProgram.ts";

import * as prompts from "#workflows/init/operations/createPrompter.ts";

vi.mock(import("#tools/pnpm/operations/resolveLatestPnpm.ts"), () => {
  return {
    resolveLatestPnpm: () => toPromise(readTestPnpmVersions().latest),
  };
});

const { run, printed } = useInitProgram();

test("sets up no agent file without metalbrain, then ranks an empty library's operations role as invoking effectful", async () => {
  const project = createSetupProject({
    "package.json": '{\n  "name": "@scope/library",\n  "type": "module"\n}\n',
  });

  vi.spyOn(prompts, "createPrompter").mockReturnValue({
    ...prompts.createPrompter({ yes: true }),
    multiselect: (message, values, initial = []) => {
      return toPromise(
        message === "Which coding agents do you use?"
          ? filter(values, (value) => value === "claude")
          : [...initial],
      );
    },
  });

  await run("init", "--yes");

  for (const file of ["AGENTS.md", ".claude", ".ai"]) {
    expect(existsSync(project.resolve(file))).toBe(false);
  }

  hostMetalbrain(project);

  loadConfig.refresh(project.root);

  const config = await loadConfig(project.root, {
    reporter: createTestReporter(),
  });

  await settleChanges(config, {
    check: false,
    failures: await runSync(config, { names: ["agents"] }),
  });

  const row = find(
    split(project.read(".claude/rules/project-map.md"), "\n"),
    (line) => {
      return startsWith(line, "| `operations`");
    },
  );

  expect(row).toContain("| evaluation confined, invocation effectful |");
});

test("does not generate agent setup without selected agents", async () => {
  const project = createSetupProject({
    "package.json": '{"name":"project","type":"module"}',
    "engrenage.config.ts": "export default {};\n",
  });

  await run("init", "--yes");

  expect(project.read("engrenage.config.ts")).toBe("export default {};\n");

  for (const file of [
    "AGENTS.md",
    "CLAUDE.md",
    ".claude/settings.json",
    ".ai/backlog/index.yml",
    ".ai/scratchpad.md",
    ".claude/rules/backlog.md",
  ]) {
    expect(existsSync(project.resolve(file))).toBe(false);
  }

  expect(printed()).toContainEqual(
    expect.stringContaining("Add agents.preferred: []"),
  );
});

test("sets up the backlog guidance without installing coding rules", async () => {
  const input = 'export default { agents: { preferred: ["claude"] } };\n';

  const project = hostMetalbrain(
    createSetupProject({
      "package.json": '{"name":"project","type":"module"}',
      "engrenage.config.ts": input,
    }),
  );

  await run("init", "--yes");

  expect(project.read("engrenage.config.ts")).toBe(input);

  expect(project.read(".ai/backlog/index.yml")).toContain("{}");

  expect(project.read(".claude/skills/curation/SKILL.md")).toContain(
    "# Curation",
  );

  expect(project.read(".ai/scratchpad.md")).toMatch(
    /^# Scratchpad\n\n<!-- scratchpad-placeholder -->\n\n\S/u,
  );

  expect(existsSync(project.resolve(".claude/rules/code-style.md"))).toBe(
    false,
  );
});

test("uses an interactive selection for this init without rewriting an existing config", async () => {
  const project = hostMetalbrain(
    createSetupProject({
      "package.json": '{"name":"project","type":"module"}',
      "engrenage.config.ts": "export default {};\n",
    }),
  );

  const prompter = prompts.createPrompter({
    yes: true,
  });

  vi.spyOn(prompts, "createPrompter").mockReturnValue({
    ...prompter,
    multiselect(_message, values) {
      return toPromise([...values]);
    },
  });

  await run("init", "--yes");

  expect(project.read("engrenage.config.ts")).toBe("export default {};\n");

  expect(project.read("CLAUDE.md")).toBe("@AGENTS.md\n");

  expect(project.read(".claude/settings.json")).toContain(
    "metalbrain hook claude PreToolUse guardToolUse",
  );

  expect(printed()).toContainEqual(
    expect.stringContaining('Add agents.preferred: ["claude"]'),
  );
});

test("declining backlog setup leaves no backlog instructions or files", async () => {
  const project = hostMetalbrain(
    createSetupProject({
      "package.json": '{"name":"project","type":"module"}',
      "engrenage.config.ts": 'export default { agents: { preferred: ["claude"] } };\n',
    }),
  );

  const confirm = vi.fn((message: string) => {
    return toPromise(!startsWith(message, "Set up the shared backlog"));
  });

  vi.spyOn(prompts, "createPrompter").mockReturnValue({
    ...prompts.createPrompter({ yes: true }),
    confirm,
  });

  await run("init");

  expect(confirm).toHaveBeenCalledWith(
    expect.stringContaining("Set up the shared backlog"),
    true,
  );

  expect(existsSync(project.resolve(".ai/backlog/index.yml"))).toBe(false);

  expect(existsSync(project.resolve(".claude/rules/backlog.md"))).toBe(false);

  expect(existsSync(project.resolve(".ai/scratchpad.md"))).toBe(false);

  expect(existsSync(project.resolve(".claude/skills/curation"))).toBe(false);

  expect(project.read("AGENTS.md")).not.toContain("## Backlog");

  expect(join(printed(), "\n")).not.toContain(
    "Instruction fragments reference",
  );
});

test("adds a scratchpad to an existing backlog setup", async () => {
  const project = hostMetalbrain(
    createSetupProject({
      "package.json": '{"name":"project","type":"module"}',
      "engrenage.config.ts": 'export default { agents: { preferred: ["claude"] } };\n',
      "AGENTS.md": "# Agents\n\n<!-- @reference @auaust/metalbrain/sections/backlog.md -->\n<!-- @end -->\n",
      ".ai/backlog/index.yml": "{}\n",
      ".claude/rules/backlog.md": "<!-- @reference @auaust/metalbrain/rules/backlog.md -->\n<!-- @end -->\n",
    }),
  );

  await run("init", "--yes");

  expect(project.read(".ai/scratchpad.md")).toContain(
    "<!-- scratchpad-placeholder -->",
  );

  expect(project.read(".ai/backlog/index.yml")).toContain("{}");

  expect(project.read(".claude/skills/curation/SKILL.md")).toContain(
    "# Curation",
  );
});
