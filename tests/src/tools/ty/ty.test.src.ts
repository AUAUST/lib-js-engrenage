import { existsSync } from "node:fs";

import { afterEach, describe, expect, test } from "vitest";

import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { stubUv } from "#tests/doubles/stubUv.ts";
import { createPythonProject } from "#tests/helpers/createPythonProject.ts";
import { measuredTimeout } from "#tests/helpers/measuredTimeout.ts";
import { useEngrenageProgram } from "#tests/helpers/useEngrenageProgram.ts";
import { checkWithTy } from "#tools/ty/operations/checkWithTy.ts";

const { run } = useEngrenageProgram();

function createProject(python: boolean) {
  return createPythonProject({
    python,
    dirs: ["fonts", "scripts"],
    tool: "ty",
    settings: 'ty: { rules: { "unresolved-import": "warn" }, src: { exclude: ["build"] } }',
    files: {
      "fonts/build.py": "import sys\n",
      "scripts/broken.py": "x: int = 'a'\n",
    },
  });
}

/**
 * A uv whose projects depend on ty, logging each directory it runs ty in and its
 * arguments, and failing in a directory holding `broken.py`.
 */
function stubTyUv(bin: string, log: string) {
  stubUv(
    bin,
    `case "$1" in
  tree) echo ty ;;
  run)
    echo "$(basename "$(pwd)") $*" >> "${log}"
    if [ -f broken.py ]; then echo "error[invalid-assignment]"; exit 1; fi ;;
esac
`,
  );
}

afterEach(() => {
  process.exitCode = undefined;
});

describe("ty", { timeout: measuredTimeout({ secondsAlone: 3.2 }) }, () => {
  test("syncs ty.toml and sets up its command and editor", async () => {
    const { project } = await createProject(true);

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
    const { project } = await createProject(false);

    expect(existsSync(project.resolve("fonts/ty.toml"))).toBe(false);

    expect(project.read(".vscode/extensions.json")).not.toContain(
      "astral-sh.ty",
    );
  });

  test("type-checks in whole each directory holding a changed Python file, or every directory", async () => {
    const { project, config } = await createProject(true);

    const log = project.resolve("uv-log");

    stubTyUv(project.resolve("fake-bin"), log);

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
