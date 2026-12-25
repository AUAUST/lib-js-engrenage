import { expect, test } from "vitest";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { checkInstalledAgents } from "#tests/helpers/checkInstalledAgents.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { createProjectSource } from "#tools/metalbrain/adapters/createProjectSource.ts";

test("requires none of Claude's files of a contributed runtime stating no settings check", async () => {
  const project = createTemporaryProject({
    "package.json": '{"type":"module"}',
    "engrenage.config.ts": 'export default { agents: { preferred: ["fixture"] }, extensions: [{ name: "fixture", contributes: { "agents.runtimes": [{ name: "fixture" }] } }] };',
    "AGENTS.md": "Instructions",
  });

  const messages = (
    await checkInstalledAgents(
      createProjectSource(await loadConfig(project.root)),
    )
  ).map(({ message }) => message);

  expect(messages).toContain("AGENTS.md: present");

  expect(
    messages.filter((message) => /CLAUDE\.md|\.claude\//u.test(message)),
  ).toEqual([]);
});
