import { expect, test, vi } from "vitest";

import { filter, map } from "@auaust/toolkit/array";
import { includes } from "@auaust/toolkit/string";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { runSync } from "#project/sync";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { fillBlocks } from "#tests/helpers/fillBlocks.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
import { linkSourcePackage } from "#tests/helpers/linkSourcePackage.ts";
import { measuredTimeout } from "#tests/helpers/measuredTimeout.ts";

vi.setConfig({ testTimeout: measuredTimeout({ secondsAlone: 2.7 }) });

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

  const hints = filter(reporter.messages, ({ text }) => {
    return includes(text, "compass");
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

  expect(map(hints, ({ level }) => level)).toEqual(["info"]);
});
