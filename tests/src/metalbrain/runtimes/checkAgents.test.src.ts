import { expect, test, vi } from "vitest";

import type { ExecutableAnswer } from "@auaust/extendo/executables";

import { addAgentSkills } from "#metalbrain/runtimes/operations/addAgentSkills.ts";
import { checkAgents } from "#metalbrain/runtimes/operations/checkAgents.ts";
import { loadConfig } from "#project/config/services/loadConfig.ts";
import { formatChanges } from "#project/sync";
import { workflowTimeout } from "#tests/constants.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { linkPrettier } from "#tests/helpers/linkPrettier.ts";
import { withClaudeVersion } from "#tests/helpers/withClaudeVersion.ts";
import { syncClaudeSettings } from "#tools/metalbrain/claude";
import { loadAgentInputs } from "#tools/metalbrain/operations/loadAgentInputs.ts";
import { loadInstructionFormatter } from "#tools/metalbrain/operations/loadInstructionFormatter.ts";

// @debt fixed budget for cold module loading and whole-project work under machine load (BL-adfd1d)
vi.setConfig({ testTimeout: workflowTimeout });

async function fixture(skills: readonly string[] = ["implement"]) {
  const project = createTemporaryProject({
    "package.json": '{"type":"module","repository":"github:acme/consumer","devDependencies":{"prettier":"*"}}',
    "engrenage.config.ts": 'export default { agents: { preferred: ["claude"] } };',
    "AGENTS.md": "Instructions\n",
    "CLAUDE.md": "@AGENTS.md\n",
    ".claude/settings.json": "{}\n",
  });

  linkPrettier(project.resolve("node_modules/prettier"));

  const config = await loadConfig(project.root);

  await addAgentSkills(await loadAgentInputs(config), skills);

  await syncClaudeSettings(config);

  await formatChanges(config);

  await config.context.filesystem.flush();

  return config;
}

async function check(
  config: Awaited<ReturnType<typeof fixture>>,
  answer?: ExecutableAnswer,
) {
  const inputs = await loadAgentInputs(config);

  const format = await loadInstructionFormatter(config);

  return withClaudeVersion(() => checkAgents({ ...inputs, format }), answer);
}

test("reports generated configuration without asserting runtime trust or changing files", async () => {
  const config = await fixture();

  const findings = await check(config);

  expect(findings.some(({ status }) => status === "conflicting")).toBe(false);

  expect(findings).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        status: "configured",
        message: expect.stringContaining("2.1.318"),
      }),
      expect.objectContaining({
        status: "runtime-unverified",
        message: expect.stringContaining("user/system"),
      }),
    ]),
  );

  expect(config.context.filesystem.changes()).toEqual([]);
});

test("distinguishes an unavailable client from another unverified version", async () => {
  const config = await fixture();

  expect(await check(config, { unstarted: new Error("ENOENT") })).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        status: "unsupported",
        message: expect.stringContaining("unavailable"),
      }),
    ]),
  );

  expect(await check(config, { stdout: "2.1.400 (Claude Code)" })).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        status: "runtime-unverified",
        message: expect.stringContaining("2.1.400"),
      }),
    ]),
  );
});

test("recognizes inspected Claude capabilities while leaving effective overrides unverified", async () => {
  const project = createTemporaryProject({
    "package.json": '{"type":"module","repository":"github:acme/consumer"}',
    "engrenage.config.ts": 'export default { agents: { preferred: ["claude"] } };',
    "AGENTS.md": "Instructions",
    "CLAUDE.md": "@AGENTS.md",
    ".claude/settings.json": '{"disableAllHooks":true}',
  });

  const config = await loadConfig(project.root);

  await syncClaudeSettings(config);

  const findings = await check(config, { stdout: "2.1.318 (Claude Code)" });

  expect(findings).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        status: "configured",
        message: expect.stringContaining("2.1.318"),
      }),
      expect.objectContaining({
        status: "disabled",
        message: expect.stringContaining("disableAllHooks"),
      }),
      expect.objectContaining({
        status: "runtime-unverified",
        message: expect.stringContaining("user/system"),
      }),
    ]),
  );
});

test("reports a missing installed skill when its agent file remains", async () => {
  const config = await fixture();

  await config.context.filesystem.remove(".claude/skills/implement/SKILL.md");

  expect(await check(config)).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        status: "conflicting",
        message: expect.stringContaining(".claude/skills/implement/SKILL.md"),
      }),
    ]),
  );
});

test("accepts a skill whose rendered table sync formats", async () => {
  const config = await fixture(["walking"]);

  const findings = await check(config);

  expect(findings).toContainEqual(
    expect.objectContaining({
      status: "configured",
      message: expect.stringContaining(".claude/skills/walking/SKILL.md"),
    }),
  );
});
