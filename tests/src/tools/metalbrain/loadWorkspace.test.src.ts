import { expect, test } from "vitest";

import { loadWorkspace } from "@auaust/metalbrain/commands";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
import { loadProjectSource } from "#tools/metalbrain/adapters/loadProjectSource.ts";

test.each([
  ["export default {};", []],
  ['export default { agents: { preferred: ["claude"] } };', ["claude"]],
])("builds one workspace per loaded config from %s", async (source, agents) => {
  const project = hostMetalbrain(
    createTemporaryProject({
      "package.json": '{"type":"module"}',
      "engrenage.config.ts": source,
    }),
  );

  const config = await loadConfig(project.root);

  const workspace = await loadWorkspace(await loadProjectSource(config));

  expect(workspace).toEqual({
    root: config.context.root,
    filesystem: config.context.filesystem,
    stateDirectory: ".config/metalbrain",
    agents,
  });

  expect(await loadWorkspace(await loadProjectSource(config))).toBe(workspace);
});
