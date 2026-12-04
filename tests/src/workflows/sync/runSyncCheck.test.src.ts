import { afterEach, describe, expect, test, vi } from "vitest";

import { loadConfig } from "#project/config/operations/loadConfig.ts";
import { runSync } from "#project/sync/index.ts";
import { settleChanges } from "#project/sync/operations/settleChanges.ts";
import { createTemporaryProject } from "#tests/utils/createTemporaryProject.ts";
import { createTestReporter } from "#tests/utils/createTestReporter.ts";
import { readTestPnpmVersions } from "#tests/utils/readTestPnpmVersions.ts";
import { runSyncCheck } from "#workflows/sync/operations/runSyncCheck.ts";

afterEach(() => {
  vi.restoreAllMocks();
});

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

    const config = await loadConfig(project.root, {
      reporter: createTestReporter(),
    });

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

    const config = await loadConfig(project.root, {
      reporter: createTestReporter(),
    });

    const { ok, output } = await runSyncCheck(config);

    expect(ok).toBe(false);
    expect(output).toContain("src:feature sets purpose in both the config");
  });

  test("syncs past an unclassified directory", async () => {
    const project = createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
      "src/entry.ts": "",
      "src/mystery/a.ts": "",
      "engrenage.config.ts": "export default {};",
    });

    const config = await loadConfig(project.root, {
      reporter: createTestReporter(),
    });

    const structure = await config.resolve("structure");

    expect(structure.src?.diagnostics.map(({ code }) => code)).toContain(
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
