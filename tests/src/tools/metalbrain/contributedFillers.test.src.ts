import { expect, test } from "vitest";

import { loadConfig } from "#project/config";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
import { syncAgents } from "#tools/metalbrain/integration";

test("fails on a contributed filler named after a built-in one, naming its extension", async () => {
  const { root } = hostMetalbrain(
    createTemporaryProject({
      "package.json": '{"type":"module"}',
      "engrenage.config.ts": `export default {
        agents: { preferred: ["claude"] },
        extensions: [{ name: "fixture", contributes: { "agents.fillers": [{ name: "skill-file", load: () => Promise.resolve({ default: () => "" }) }] } }],
      };`,
      "AGENTS.md": "Instructions\n",
    }),
  );

  await expect(syncAgents(await loadConfig(root))).rejects.toThrow(
    'Agent filler "@skill-file" is built in and cannot be contributed, by fixture',
  );
});
