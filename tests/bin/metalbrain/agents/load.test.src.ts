import { afterEach, expect, test, vi } from "vitest";

import { createAgents } from "#bin/metalbrain/agents";
import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { createEngrenageHosts } from "#tests/helpers/createEngrenageHosts.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { runDefinition } from "#tests/helpers/runDefinition.ts";

const { commandHost } = createEngrenageHosts();

const agents = createAgents(commandHost);

afterEach(() => {
  vi.restoreAllMocks();
});

test("reports the loads of the reader asked for, a path's rules only when named", async () => {
  const project = createTemporaryProject({
    "package.json": '{"type":"module"}',
    "engrenage.config.ts": 'export default { agents: { preferred: ["claude"] } };',
    "AGENTS.md": "Two words.\n",
    ".claude/rules/code.md": "---\npaths: [src/**]\n---\n\nCode.\n",
    ".claude/agents/legal.md": "---\nname: legal\n---\n\nAdvise.\n",
  });

  mockCwd(project.root);

  async function listSources(...args: string[]) {
    const { entries } = await runDefinition(agents, "load", ...args);

    return entries.flatMap((entry) => {
      return entry.kind === "data" ? [entry.value] : [];
    })[0];
  }

  expect(await listSources()).toMatchObject({
    claude: [{ source: "AGENTS.md", words: 2 }],
  });

  expect(
    await listSources("--agent", "legal", "--path", "src/index.ts"),
  ).toMatchObject({
    claude: [
      { source: "AGENTS.md" },
      { source: ".claude/agents/legal.md" },
      { source: ".claude/rules/code.md" },
    ],
  });
});
