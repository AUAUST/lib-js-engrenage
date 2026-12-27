import { existsSync } from "node:fs";

import { afterEach, describe, expect, test } from "vitest";

import { runSync } from "#project/sync";
import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { stubUv } from "#tests/doubles/stubUv.ts";
import { createPythonProject } from "#tests/helpers/createPythonProject.ts";
import { measuredTimeout } from "#tests/helpers/measuredTimeout.ts";
import { useEngrenageProgram } from "#tests/helpers/useEngrenageProgram.ts";
import { checkWithPytest } from "#tools/pytest/operations/checkWithPytest.ts";

const { run } = useEngrenageProgram();

function createProject(python: boolean) {
  return createPythonProject({
    python,
    dirs: ["fonts", "scripts"],
    tool: "pytest",
    settings: 'pytest: { addopts: ["-ra"] }',
    files: {
      "fonts/build.py": "import sys\n",
      "scripts/test_build.py": "def test_build():\n    assert False\n",
    },
  });
}

/**
 * A uv whose projects depend on pytest at `version`, logging each directory
 * it runs pytest in and its arguments; pytest fails in a directory holding
 * `test_build.py` and collects no test elsewhere.
 */
function stubPytestUv(bin: string, log: string, version = "9.2.0") {
  stubUv(
    bin,
    `case "$1" in
  tree) echo "pytest v${version}" ;;
  run)
    echo "$(basename "$(pwd)") $*" >> "${log}"
    if [ -f test_build.py ]; then echo "FAILED test_build.py::test_build"; exit 1; fi
    echo "no tests ran"; exit 5 ;;
esac
`,
  );
}

afterEach(() => {
  process.exitCode = undefined;
});

describe("pytest", { timeout: measuredTimeout({ secondsAlone: 3.1 }) }, () => {
  test("syncs pytest.toml, ignores pytest's caches and names its command", async () => {
    const { project, git } = await createProject(true);

    for (const dir of ["fonts", "scripts"]) {
      expect(project.read(`${dir}/pytest.toml`)).toContain(
        '[pytest]\nstrict = true\naddopts = [ "-ra" ]\n',
      );
    }

    project.write("scripts/.pytest_cache/v/cache/lastfailed", "{}");

    expect(git("ls-files", "--others", "--exclude-standard")).not.toContain(
      ".pytest_cache",
    );

    expect(project.read(".claude/rules/project-map/python.md")).toContain(
      "| `python` | testing | `pnpm engrenage pytest` |",
    );
  });

  test("has Ruff ignore the rules its idioms break on the test files it collects", async () => {
    const { project } = await createPythonProject({
      python: true,
      dirs: ["fonts"],
      tool: "ruff",
      settings: 'pytest: { python_files: ["check_*.py"] }',
      files: {
        "fonts/check_build.py": "def test_build():\n    assert True\n",
      },
    });

    expect(project.read("fonts/ruff.toml")).toContain(
      '[lint.per-file-ignores]\n"check_*.py" = [ "D100", "D101", "D102", "D103", "D104", "D105", "D106", "D107", "INP001", "PLR2004", "S101" ]\n"conftest.py" = [ "D100", "D101", "D102", "D103", "D104", "D105", "D106", "D107", "INP001", "PLR2004", "S101" ]\n',
    );

    expect(project.read("fonts/ruff.toml")).not.toContain("test_*.py");
  });

  test("writes no pytest.toml without an environment selecting python", async () => {
    const { project } = await createProject(false);

    expect(existsSync(project.resolve("fonts/pytest.toml"))).toBe(false);
  });

  test("runs in whole the tests of each directory holding a changed Python file, or of every directory", async () => {
    const { project, config } = await createProject(true);

    const log = project.resolve("uv-log");

    stubPytestUv(project.resolve("fake-bin"), log);

    await expect(
      checkWithPytest(config, { files: ["fonts/build.py"], removed: [] }),
    ).resolves.toMatchObject({ ok: true });

    expect(project.read("uv-log")).toBe("fonts run pytest\n");

    await expect(
      checkWithPytest(config, { files: [], removed: ["scripts/gone.py"] }),
    ).resolves.toMatchObject({
      ok: false,
      output: expect.stringContaining("In scripts:\nFAILED test_build.py"),
    });

    await expect(checkWithPytest(config)).resolves.toMatchObject({
      ok: false,
    });

    expect(project.read("uv-log")).toBe(
      "fonts run pytest\nscripts run pytest\nfonts run pytest\nscripts run pytest\n",
    );

    mockCwd(project.resolve("scripts"));

    await run("pytest", "-x");

    expect(project.read("uv-log")).toMatch(/scripts run pytest -x\n$/u);

    expect(process.exitCode).toBe(1);
  });

  test("fails on a project locking pytest below 9, which ignores pytest.toml", async () => {
    const { project, config } = await createProject(true);

    stubPytestUv(
      project.resolve("fake-bin"),
      project.resolve("uv-log"),
      "8.3.4",
    );

    await expect(checkWithPytest(config)).rejects.toThrow(
      "locks pytest 8.3.4, outside >=9",
    );

    expect(existsSync(project.resolve("uv-log"))).toBe(false);
  });

  test("fails sync on pytest options in a pyproject.toml, which pytest.toml shadows", async () => {
    const { project, config } = await createProject(true);

    project.write(
      "fonts/pyproject.toml",
      '[project]\nname = "fonts"\n\n[tool.pytest.ini_options]\naddopts = "-q"\n',
    );

    project.write(
      "scripts/pyproject.toml",
      '[tool.pytest]\nstrict = true\n\n[tool.pytest.ini_options]\naddopts = "-q"\n',
    );

    const failures = await runSync(config, {
      names: ["pytest pyproject"],
    });

    expect(failures).toHaveLength(1);

    expect(String(failures[0]?.error)).toBe(
      "Error: These tables are ignored, as the synced pytest.toml beside each takes precedence: move their settings under the `pytest` key of the engrenage config, then remove them:\n- fonts/pyproject.toml: [tool.pytest.ini_options]\n- scripts/pyproject.toml: [tool.pytest]",
    );
  });
});
