import { afterEach, expect, test, vi } from "vitest";

import { workflowTimeout } from "#tests/constants.ts";
import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { linkPackage } from "#tests/helpers/linkPackage.ts";
import { runDefinition } from "#tests/helpers/runDefinition.ts";

import engrenage from "#bin/engrenage";

const suppressed = {
  "no-debugger": {
    count: 1,
  },
};

afterEach(() => {
  vi.restoreAllMocks();

  vi.unstubAllEnvs();

  process.exitCode = undefined;
});

test(
  "prunes only the stale suppressions of the files given from a subdirectory",
  { timeout: workflowTimeout },
  async () => {
    const project = createTemporaryProject({
      "package.json": '{"name":"project","type":"module","devDependencies":{"eslint":"*"}}',
      "engrenage.config.ts": "export default {};\n",
      "eslint.config.mjs": 'export default [{ files: ["**/*.ts"], rules: { "no-debugger": "error" } }];\n',
      "eslint-suppressions.json": JSON.stringify({
        "a.ts": suppressed,
        "sub/b.ts": suppressed,
      }),
      "a.ts": "export {};\n",
      "sub/b.ts": "debugger;\n",
    });

    linkPackage("eslint", project.resolve("node_modules/eslint"));

    mockCwd(project.resolve("sub"));

    await runDefinition(engrenage, "eslint:fix", "../a.ts");

    expect(JSON.parse(project.read("eslint-suppressions.json"))).toEqual({
      "sub/b.ts": suppressed,
    });
  },
);

test(
  "fixes the files a glob and a directory given from a script's invocation directory cover, skipping a deleted path",
  { timeout: workflowTimeout },
  async () => {
    const fixable = "let value = 1;\nexport { value };\n";

    const project = createTemporaryProject({
      "package.json": '{"name":"project","type":"module","devDependencies":{"eslint":"*"}}',
      "engrenage.config.ts": "export default {};\n",
      "eslint.config.mjs": 'export default [{ files: ["**/*.ts"], rules: { "prefer-const": "error" } }];\n',
      "a.ts": fixable,
      "sub/a.ts": fixable,
      "sub/dir/b.ts": fixable,
    });

    linkPackage("eslint", project.resolve("node_modules/eslint"));

    mockCwd(project.root);

    vi.stubEnv("PNPM_SCRIPT_SRC_DIR", project.root);
    vi.stubEnv("INIT_CWD", project.resolve("sub"));

    await runDefinition(engrenage, "eslint:fix", "*.ts", "dir", "gone.ts");

    const fixed = "const value = 1;\nexport { value };\n";

    expect([
      project.read("sub/a.ts"),
      project.read("sub/dir/b.ts"),
      project.read("a.ts"),
    ]).toEqual([fixed, fixed, fixable]);

    expect(process.exitCode ?? 0).toBe(0);
  },
);
