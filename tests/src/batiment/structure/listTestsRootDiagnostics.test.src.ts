import { describe, expect, test } from "vitest";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { reportStructure } from "#project/structure";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

describe("listTestsRootDiagnostics", () => {
  test("names a workspace's namespaces by their IDs", async () => {
    const project = createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
      "src/index.ts": "",
      "theme/.workspace.json": JSON.stringify({
        src: { dirs: ["src", "scripts"], strictness: "loose" },
        scripts: { dirs: ["maintenance"] },
      }),
      "theme/package.json": '{ "name": "theme" }',
      "theme/src/core/index.ts": "",
      "theme/scripts/ui/index.ts": "",
      "theme/maintenance/feature/index.ts": "",
      "theme/tests/scripts/ui/a.test.ts": "",
      "engrenage.config.ts": 'export default { workspaces: { globs: { theme: { name: "{dir}" } } } };\n',
    });

    const {
      diagnostics,
    } = await reportStructure(await loadConfig(project.root));

    expect(
      diagnostics.filter(({ code }) => code === "shared-tests-root-key"),
    ).toMatchObject([
      {
        namespace: "theme/tests",
        message: expect.stringContaining(
          "names the scripts directory of the theme/src namespace and the theme/scripts namespace",
        ),
      },
    ]);
  });
});
