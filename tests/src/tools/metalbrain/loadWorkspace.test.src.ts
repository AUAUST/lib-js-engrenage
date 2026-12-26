import { expect, test } from "vitest";

import { loadWorkspace } from "@auaust/metalbrain/commands";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
import { loadSyncSource } from "#tools/metalbrain/adapters/loadSyncSource.ts";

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

  const workspace = await loadWorkspace(await loadSyncSource(config));

  expect(workspace).toEqual({
    root: config.context.root,
    filesystem: config.context.filesystem,
    stateDirectory: ".config/metalbrain",
    agents,
  });

  expect(await loadWorkspace(await loadSyncSource(config))).toBe(workspace);
});
