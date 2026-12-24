import { afterEach, expect, test, vi } from "vitest";

import { createClaudeChecks } from "#metalbrain/claude/checks";
import { createClaudeHost, createCommandHost } from "#metalbrain/commands";
import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { withClaudeVersion } from "#tests/helpers/withClaudeVersion.ts";
import { createProjectSource } from "#tools/metalbrain/adapters/createProjectSource.ts";

afterEach(() => {
  vi.restoreAllMocks();
});

async function createBareProvider() {
  const project = createTemporaryProject({
    "package.json": '{"type":"module"}',
    "AGENTS.md": "Instructions\n",
    "src/a.ts": "// @debt a flaw\n",
    "engrenage.config.ts": 'export default { agents: { preferred: ["claude"], outputLimit: 10 }, github: { planning: false } };',
  });

  const {
    renderInstructions,
    ...source
  } = createProjectSource(await loadConfig(project.root));

  const bare = {
    ...source,
    host: {},
  };

  return {
    root: source.root,
    provider: {
      load: () => Promise.resolve(bare),
      loadGuards: () => Promise.resolve({}),
      readRepository: () => Promise.resolve("acme/app"),
    },
  };
}

test("answers every command without any host function, but listing comments and rendering instructions", async () => {
  const { root, provider } = await createBareProvider();

  const host = createCommandHost(provider, createTestReporter);

  const project = await host.loadProject();

  await expect(project.listComments()).rejects.toThrow("`host.listComments`");

  await expect(project.renderInstructions()).rejects.toThrow(
    "`renderInstructions`",
  );

  expect(await host.loadWordCaps()).toEqual(await project.loadWordCaps());
  expect(await project.loadOutputLimit()).toBe(10);
  expect(await project.loadLinkedCheckouts()).toEqual({});
  expect(await project.loadCheckouts()).toEqual([]);
  expect(await project.listCommits()).toEqual([]);
  expect(await project.hintInstructions({})).toEqual([]);
  expect((await project.loadLoadPlans()).has("claude")).toBe(true);

  expect((await project.loadRuntimes()).map(({ name }) => name)).toEqual([
    "claude",
  ]);

  expect(await project.loadStatsDirectory()).toMatch(root);

  expect(await withClaudeVersion(() => project.checkAgents())).toContainEqual(
    expect.objectContaining({ message: "AGENTS.md: present" }),
  );
});

test("runs every hook check without any host function", async () => {
  const { root, provider } = await createBareProvider();

  const checks = createClaudeChecks(createClaudeHost(provider));

  const context = { root, time: Date.now() };

  function guard(command: string) {
    return checks.guardToolUse(
      {
        cwd: root,
        tool_name: "Bash",
        tool_input: { command },
      },
      context,
    );
  }

  expect(await guard("git commit --no-verify")).toBeUndefined();
  expect(await guard("pnpm engrenage eslint:fix")).toBeUndefined();
  expect(await guard("npm install")).toMatchObject({ decision: "deny" });

  expect(
    await checks.gateStop(
      {
        session_id: "session",
        agent_id: "agent",
        cwd: root,
      },
      context,
    ),
  ).toBeUndefined();

  expect(
    await checks.lintEdit(
      {
        cwd: root,
        tool_input: { file_path: `${root}/src/a.ts` },
      },
      context,
    ),
  ).toBeUndefined();

  expect(
    await checks.limitOutput(
      {
        cwd: root,
        tool_response: { stdout: "More than ten characters" },
      },
      context,
    ),
  ).toMatchObject({ decision: "context" });
});
