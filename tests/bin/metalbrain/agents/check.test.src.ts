import { afterEach, expect, test, vi } from "vitest";

import { createAgents } from "#bin/metalbrain/agents";
import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { createOwnHosts } from "#tests/helpers/createOwnHosts.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { runDefinition } from "#tests/helpers/runDefinition.ts";

const { commandHost } = createOwnHosts();

const agents = createAgents(commandHost);

afterEach(() => {
  vi.restoreAllMocks();
  process.exitCode = undefined;
});

test("logs a configured finding without --verbose", async () => {
  mockCwd(
    createTemporaryProject({
      "package.json": "{}",
      ".config/metalbrain.mjs": 'export default { preferred: ["claude"] };',
      "AGENTS.md": "",
    }).root,
  );

  const { messages } = await runDefinition(agents, "check");

  expect(messages).toContainEqual({
    level: "log",
    text: "claude · configured · AGENTS.md: present",
    data: undefined,
  });
});
