import { afterEach, expect, test, vi } from "vitest";

import { createAgents } from "#bin/metalbrain/agents";
import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { createOwnHosts } from "#tests/helpers/createOwnHosts.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { readDefinitionData } from "#tests/helpers/readDefinitionData.ts";

const { commandHost } = createOwnHosts();

const agents = createAgents(commandHost);

afterEach(() => {
  vi.restoreAllMocks();
});

test("reports the loads of the reader asked for, a path's rules only when named", async () => {
  const project = createTemporaryProject({
    "package.json": '{"type":"module"}',
    ".config/metalbrain.mjs": 'export default { preferred: ["claude"] };',
    "AGENTS.md": "Two words.\n",
    ".claude/rules/code.md": "---\npaths: [src/**]\n---\n\nCode.\n",
    ".claude/agents/legal.md": "---\nname: legal\n---\n\nAdvise.\n",
  });

  mockCwd(project.root);

  function listSources(...args: string[]) {
    return readDefinitionData(agents, "load", ...args);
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
