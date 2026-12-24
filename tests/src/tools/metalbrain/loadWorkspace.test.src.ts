import { expect, test } from "vitest";

import { loadWorkspace } from "#metalbrain/commands";
import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { createProjectSource } from "#tools/metalbrain/adapters/createProjectSource.ts";

test.each([
  ["export default {};", []],
  ['export default { agents: { preferred: ["claude"] } };', ["claude"]],
])("builds one workspace per loaded config from %s", async (source, agents) => {
  const project = createTemporaryProject({
    "package.json": '{"type":"module"}',
    "engrenage.config.ts": source,
  });

  const config = await loadConfig(project.root);

  const workspace = await loadWorkspace(createProjectSource(config));

  expect(workspace).toEqual({
    root: config.context.root,
    filesystem: config.context.filesystem,
    stateDirectory: ".config/metalbrain",
    agents,
  });

  expect(await loadWorkspace(createProjectSource(config))).toBe(workspace);
});
