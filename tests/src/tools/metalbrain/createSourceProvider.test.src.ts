import { join } from "node:path";

import { expect, test } from "vitest";

import { createCommandHost, createConfigProvider } from "#metalbrain/commands";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { createSourceProvider } from "#tools/metalbrain";

test("a project named by its directory runs on its own config, whichever that is", async () => {
  const own = createTemporaryProject({
    ".git/HEAD": "",
    ".config/metalbrain.mjs": "export default { outputLimit: 11 };",
  });

  const hosted = createTemporaryProject({
    "package.json": '{"type":"module"}',
    "engrenage.config.ts": "export default { agents: { outputLimit: 12 } };",
  });

  const host = createCommandHost(
    createConfigProvider({
      loadFallback: () => Promise.resolve(createSourceProvider()),
      getReporter: createTestReporter,
    }),
    createTestReporter,
  );

  const ownProject = await host.loadProject(join(own.root, ".ai"));

  const hostedProject = await host.loadProject(hosted.root);

  expect(await ownProject.loadOutputLimit()).toBe(11);
  expect(await hostedProject.loadOutputLimit()).toBe(12);
});
