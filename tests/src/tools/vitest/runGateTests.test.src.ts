import { describe, expect, test, vi } from "vitest";

import { map } from "@auaust/toolkit/array";
import { max } from "@auaust/toolkit/math";

import { packages } from "#constants";
import { loadConfig } from "#project/config/services/loadConfig.ts";
import { runGateBinary } from "#project/gate";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { runGateTests } from "#tools/vitest/operations/runGateTests.ts";

vi.mock(import("#project/gate"), { spy: true });

function createProject(mirror: boolean) {
  return createTemporaryProject({
    "package.json": '{ "name": "project", "type": "module" }',
    "engrenage.config.ts": `export default { tests: { mirror: ${mirror} } };\n`,
    "src/entry.ts": "",
    "src/tools/lefthook/index.ts": "",
    "src/tools/lefthook/setup/syncLefthookConfig.ts": "",
    "src/tools/eslint/index.ts": "",
    "tests/src/tools/lefthook/syncLefthookConfig.test.ts": "",
    "tests/src/tools/eslint/eslint.test.ts": "",
  });
}

describe("runGateTests", () => {
  test("runs only the tests under the changed domain's mirror directory", async () => {
    const project = createProject(true);

    vi.mocked(runGateBinary).mockResolvedValue({
      ok: true,
      output: "",
    });

    const result = await runGateTests(await loadConfig(project.root), {
      files: ["src/tools/lefthook/setup/syncLefthookConfig.ts"],
      removed: [],
    });

    expect(result).toEqual({ ok: true, output: "" });

    expect(vi.mocked(runGateBinary).mock.calls).toEqual([
      [
        project.root,
        packages.vitest,
        [
          "run",
          "--passWithNoTests",
          "tests/src/tools/lefthook/",
          "--configLoader",
          "native",
        ],
      ],
    ]);
  });

  test("runs the mirror of a qualified directory's domain, not that of its same-named peers", async () => {
    const project = createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
      "engrenage.config.ts": 'export default { src: { dirs: ["src", "admin", "storefront"] }, tests: { mirror: true } };\n',
      "src/entry.ts": "",
      "admin/.namespace.json": '{ "qualified": true }',
      "admin/ui/index.ts": "",
      "storefront/.namespace.json": '{ "qualified": true }',
      "storefront/ui/index.ts": "",
      "storefront/ui/utils/format.ts": "",
      "tests/admin/ui/ui.test.ts": "",
      "tests/storefront/ui/ui.test.ts": "",
    });

    vi.mocked(runGateBinary).mockResolvedValue({
      ok: true,
      output: "",
    });

    await runGateTests(await loadConfig(project.root), {
      files: ["storefront/ui/utils/format.ts"],
      removed: [],
    });

    expect(vi.mocked(runGateBinary).mock.calls).toEqual([
      [
        project.root,
        packages.vitest,
        [
          "run",
          "--passWithNoTests",
          "tests/storefront/ui/",
          "--configLoader",
          "native",
        ],
      ],
    ]);
  });

  test("runs the mirrored and the related tests one after the other", async () => {
    const project = createProject(true);

    let running = 0;
    let concurrent = 0;

    vi.mocked(runGateBinary).mockImplementation(async () => {
      running += 1;
      concurrent = max(concurrent, running);

      await new Promise(setImmediate);

      running -= 1;

      return { ok: true, output: "" };
    });

    await runGateTests(await loadConfig(project.root), {
      files: ["src/tools/lefthook/setup/syncLefthookConfig.ts", "package.json"],
      removed: [],
    });

    expect(
      map(vi.mocked(runGateBinary).mock.calls, ([, , [command]]) => command),
    ).toEqual(["run", "related"]);

    expect(concurrent).toBe(1);
  });

  test("passes the changed files to vitest related when tests are not mirrored", async () => {
    const project = createProject(false);

    vi.mocked(runGateBinary).mockResolvedValue({
      ok: true,
      output: "",
    });

    await runGateTests(await loadConfig(project.root), {
      files: ["src/tools/lefthook/setup/syncLefthookConfig.ts"],
      removed: [],
    });

    expect(vi.mocked(runGateBinary).mock.calls).toEqual([
      [
        project.root,
        packages.vitest,
        [
          "related",
          "--run",
          "--passWithNoTests",
          "src/tools/lefthook/setup/syncLefthookConfig.ts",
          "--configLoader",
          "native",
        ],
      ],
    ]);
  });
});
