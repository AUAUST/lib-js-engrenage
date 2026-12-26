import { expect, test, vi } from "vitest";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { runSync } from "#project/sync";
import { workflowTimeout } from "#tests/constants.ts";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { fillBlocks } from "#tests/helpers/fillBlocks.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
import { linkSourcePackage } from "#tests/helpers/linkSourcePackage.ts";

// @debt fixed budget for cold module loading and whole-project work under machine load (BL-c2ca61)
vi.setConfig({ testTimeout: workflowTimeout });

const compass = "Acme ships widgets.";

async function sync(options: string) {
  const project = hostMetalbrain(
    createTemporaryProject({
      "package.json": '{"type":"module"}',
      "engrenage.config.ts": `export default { agents: { preferred: ["claude"] } };`,
      "src/index.ts": "",
      "AGENTS.md": "# AGENTS.md\n\n<!-- @reference @auaust/metalbrain/sections/compass.md -->\n<!-- @end -->\n",
    }),
    options,
  );

  linkSourcePackage(project.resolve("node_modules/@auaust/engrenage"));

  const reporter = createTestReporter();

  const loaded = await loadConfig(project.root, { reporter });

  await runSync(loaded, { names: ["agents"] });

  const hints = reporter.messages.filter(({ text }) => {
    return text.includes("compass");
  });

  return { agentsFile: await fillBlocks(loaded, "AGENTS.md"), hints };
}

test("renders the project's Compass into AGENTS.md through the compass section", async () => {
  const {
    agentsFile,
    hints,
  } = await sync(`{ compass: ${JSON.stringify(compass)} }`);

  expect(agentsFile).toContain(`\n${compass}\n`);

  expect(agentsFile).not.toContain("`compass`");

  expect(hints).toEqual([]);
});

test("asks agents to draft a missing Compass and reports it, naming the option", async () => {
  const { agentsFile, hints } = await sync("{}");

  expect(agentsFile).toContain("`compass`");

  expect(hints.map(({ level }) => level)).toEqual(["info"]);
});
