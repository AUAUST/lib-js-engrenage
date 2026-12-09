import { chmodSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { delimiter, join } from "node:path";

import { afterEach, describe, expect, test, vi } from "vitest";

import { loadConfig } from "#project/config/operations/loadConfig.ts";
import { runSync } from "#project/sync";
import { binaryTimeout } from "#tests/utils/binaryTimeout.ts";
import { createGitRepository } from "#tests/utils/createGitRepository.ts";
import { createTestReporter } from "#tests/utils/createTestReporter.ts";
import { mockCwd } from "#tests/utils/mockCwd.ts";
import { useEngrenageProgram } from "#tests/utils/useEngrenageProgram.ts";
import { checkWithTy } from "#tools/ty/operations/checkWithTy.ts";

const { run } = useEngrenageProgram();

// @debt duplicates the Python project setup of `tests/src/tools/ruff/ruff.test.src.ts`; a shared test util would serve every Python tool's tests
async function createProject(languages: "[]" | '["python"]') {
  const { project } = await createGitRepository(
    {
      "package.json": '{ "name": "project", "type": "module" }',
      ".gitignore": "node_modules\n\n# @ignore project\n# @end\n",
      ".vscode/settings.json": "{}\n",
      ".vscode/extensions.json": "{}\n",
      "engrenage.config.ts": `export default {
  preset: "library",
  agents: { preferred: ["claude"] },
  ty: { rules: { "unresolved-import": "warn" }, src: { exclude: ["build"] } },
  environments: { python: { preset: "foreign", languages: ${languages}, dirs: ["fonts", "scripts"] } },
};\n`,
      "src/index.ts": "export const one = 1;\n",
      "fonts/build.py": "import sys\n",
      "scripts/broken.py": "x: int = 'a'\n",
    },
    [],
  );

  const config = await loadConfig(project.root, {
    reporter: createTestReporter(),
  });

  await runSync(config, {
    names: languages === "[]"
      ? ["blocks", "agents", "vscode"]
      : ["blocks", "agents", "ty", "vscode"],
  });

  await config.context.filesystem.flush();

  return {
    project,
    config,
  };
}

/**
 * Puts on `PATH` a uv whose projects depend on ty, logging each directory it
 * runs ty in and its arguments, and failing in a directory holding `broken.py`.
 */
function stubUv(bin: string, log: string) {
  mkdirSync(bin);

  writeFileSync(
    join(bin, "uv"),
    `#!/bin/sh
case "$1" in
  tree) echo ty ;;
  run)
    echo "$(basename "$(pwd)") $*" >> "${log}"
    if [ -f broken.py ]; then echo "error[invalid-assignment]"; exit 1; fi ;;
esac
`,
  );

  chmodSync(join(bin, "uv"), 0o755);

  vi.stubEnv("PATH", `${bin}${delimiter}${process.env["PATH"] ?? ""}`);
}

afterEach(() => {
  process.exitCode = undefined;

  vi.unstubAllEnvs();
});

describe("ty", { timeout: binaryTimeout }, () => {
  test("syncs ty.toml and sets up its command and editor", async () => {
    const { project } = await createProject('["python"]');

    for (const dir of ["fonts", "scripts"]) {
      expect(project.read(`${dir}/ty.toml`)).toContain(
        '[rules]\nall = "error"\nunresolved-import = "warn"\n\n[src]\nexclude = [ "build" ]\n',
      );
    }

    expect(project.read(".claude/rules/project-map/python.md")).toContain(
      "| `python` | type checking | `pnpm engrenage ty check` |",
    );

    expect(JSON.parse(project.read(".vscode/settings.json"))).toMatchObject({
      "python.analysis.typeCheckingMode": "off",
    });

    expect(project.read(".vscode/extensions.json")).toContain("astral-sh.ty");
  });

  test("writes no ty.toml without an environment selecting python", async () => {
    const { project } = await createProject("[]");

    expect(existsSync(project.resolve("fonts/ty.toml"))).toBe(false);

    expect(project.read(".vscode/extensions.json")).not.toContain(
      "astral-sh.ty",
    );
  });

  test("type-checks in whole each directory holding a changed Python file, or every directory", async () => {
    const { project, config } = await createProject('["python"]');

    const log = project.resolve("uv-log");

    stubUv(project.resolve("fake-bin"), log);

    await expect(
      checkWithTy(config, { files: ["fonts/build.py"], removed: [] }),
    ).resolves.toMatchObject({ ok: true });

    expect(project.read("uv-log")).toBe("fonts run ty check\n");

    await expect(
      checkWithTy(config, { files: [], removed: ["scripts/gone.py"] }),
    ).resolves.toMatchObject({
      ok: false,
      output: expect.stringContaining("In scripts:\nerror[invalid-assignment]"),
    });

    await expect(checkWithTy(config)).resolves.toMatchObject({ ok: false });

    expect(project.read("uv-log")).toBe(
      "fonts run ty check\nscripts run ty check\nfonts run ty check\nscripts run ty check\n",
    );

    mockCwd(project.resolve("fonts"));

    await run("ty", "check", "build.py");

    expect(project.read("uv-log")).toMatch(/fonts run ty check build\.py\n$/u);
  });
});
