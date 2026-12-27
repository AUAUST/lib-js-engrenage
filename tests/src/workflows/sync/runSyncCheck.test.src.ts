import { afterEach, describe, expect, test, vi } from "vitest";

import { map } from "@auaust/toolkit/array";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { runSync } from "#project/sync";
import { settleChanges } from "#project/sync/operations/settleChanges.ts";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { createWorkspaceProject } from "#tests/helpers/createWorkspaceProject.ts";
import { readTestPnpmVersions } from "#tests/helpers/readTestPnpmVersions.ts";
import { runSyncCheck } from "#workflows/sync/operations/runSyncCheck.ts";

afterEach(() => {
  vi.restoreAllMocks();
});

function loadProject({ root }: ReturnType<typeof createTemporaryProject>) {
  return loadConfig(root, { reporter: createTestReporter() });
}

describe("runSyncCheck", () => {
  test("passes with a pnpm warning without writing to the console", async () => {
    const stderr = vi
      .spyOn(process.stderr, "write")
      .mockImplementation(() => true);

    const stdout = vi
      .spyOn(process.stdout, "write")
      .mockImplementation(() => true);

    const project = createTemporaryProject({
      "package.json": JSON.stringify({
        type: "module",
        devEngines: {
          packageManager: {
            name: "pnpm",
            version: `^${readTestPnpmVersions().previousMajor}`,
            onFail: "download",
          },
        },
      }),
      "engrenage.config.ts": "export default {};",
    });

    const config = await loadProject(project);

    await settleChanges(config, {
      check: false,
      failures: await runSync(config),
    });

    const { ok, output, warnings } = await runSyncCheck(config);

    expect(ok).toBe(true);
    expect(output).toBe("");
    expect(warnings).toContain("package.json: ");
    expect(warnings).toContain("engrenage pnpm upgrade");
    expect(stderr).not.toHaveBeenCalled();
    expect(stdout).not.toHaveBeenCalled();
  });

  test("fails on a blocking structure diagnostic before syncing", async () => {
    const project = createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
      "src/entry.ts": "",
      "src/feature/index.ts": "",
      "src/feature/.domain.json": '{ "purpose": "From the metafile." }',
      "engrenage.config.ts": 'export default { src: { structure: { domains: { feature: { purpose: "From the config." } } } } };',
    });

    const config = await loadProject(project);

    const { ok, output } = await runSyncCheck(config);

    expect(ok).toBe(false);
    expect(output).toContain("src:feature sets purpose in both the config");
  });

  test("fails on a blocking structure diagnostic of a workspace", async () => {
    const project = createWorkspaceProject({
      "theme/src/feature/index.ts": "",
      "theme/src/feature/.domain.json": "{ invalid",
    });

    const config = await loadProject(project);

    const { ok, output } = await runSyncCheck(config);

    expect(ok).toBe(false);
    expect(output).toContain("theme/src/feature/.domain.json is ignored");
  });

  test("syncs past an unclassified directory", async () => {
    const project = createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
      "src/entry.ts": "",
      "src/mystery/a.ts": "",
      "engrenage.config.ts": "export default {};",
    });

    const config = await loadProject(project);

    const structure = await config.resolve("structure");

    expect(map(structure.src?.diagnostics, ({ code }) => code)).toContain(
      "unclassified",
    );

    await settleChanges(config, {
      check: false,
      failures: await runSync(config),
    });

    const { ok, output } = await runSyncCheck(config);

    expect(output).toBe("");
    expect(ok).toBe(true);
  });
});
