import { afterEach, expect, test, vi } from "vitest";

import { createAgents } from "#bin/metalbrain/agents";
import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { runDefinition } from "#tests/helpers/runDefinition.ts";
import { commandHost } from "#tools/metalbrain";

const agents = createAgents(commandHost);

afterEach(() => {
  vi.restoreAllMocks();
  process.exitCode = undefined;
});

test("logs a configured finding without --verbose", async () => {
  mockCwd(
    createTemporaryProject({
      "package.json": "{}",
      "engrenage.config.ts": 'export default { agents: { preferred: ["claude"] } };',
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
