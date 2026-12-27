import { describe, expect, test } from "vitest";

import { filter } from "@auaust/toolkit/array";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { reportStructure } from "#project/structure";
import { createWorkspaceProject } from "#tests/helpers/createWorkspaceProject.ts";

describe("listTestsRootDiagnostics", () => {
  test("names a workspace's namespaces by their IDs", async () => {
    const project = createWorkspaceProject({
      "theme/.workspace.json": JSON.stringify({
        src: { dirs: ["src", "scripts"], strictness: "loose" },
        scripts: { dirs: ["maintenance"] },
      }),
      "theme/src/core/index.ts": "",
      "theme/scripts/ui/index.ts": "",
      "theme/maintenance/feature/index.ts": "",
      "theme/tests/scripts/ui/a.test.ts": "",
    });

    const {
      diagnostics,
    } = await reportStructure(await loadConfig(project.root));

    expect(
      filter(diagnostics, ({ code }) => code === "shared-tests-root-key"),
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
