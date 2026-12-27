import { existsSync } from "node:fs";

import { describe, expect, test } from "vitest";

import { every, filter, map as toolkitMap } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { startsWith } from "@auaust/toolkit/string";

import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { stubUv } from "#tests/doubles/stubUv.ts";
import { createPythonProject } from "#tests/helpers/createPythonProject.ts";
import { measuredTimeout } from "#tests/helpers/measuredTimeout.ts";
import { useEngrenageProgram } from "#tests/helpers/useEngrenageProgram.ts";
import { fixWithRuff } from "#tools/ruff/operations/fixWithRuff.ts";
import { listStageSteps } from "#workflows/gate/operations/listStageSteps.ts";

const { run, printed } = useEngrenageProgram();

const missingRuff = "ruff is not a dependency of the Python project in";

function createProject(python: boolean) {
  return createPythonProject({
    python,
    dirs: ["fonts"],
    tool: "ruff",
    settings: 'ruff: { "line-length": 100, lint: { "extend-select": ["E501"], "per-file-ignores": { "conftest.py": ["S101"] } } }',
    files: {
      "fonts/build.py": "import sys\n",
    },
  });
}

describe("ruff", { timeout: measuredTimeout({ secondsAlone: 3.2 }) }, () => {
  test("syncs ruff.toml with the contributed per-file ignores, ignores Ruff's caches and sets up its commands and editor", async () => {
    const { project, git } = await createProject(true);

    expect(project.read("fonts/ruff.toml")).toContain(
      'line-length = 100\n\n[lint]\nselect = [ "ALL" ]\nignore = [ "COM812", "CPY001", "D203", "D213" ]\nextend-select = [ "E501" ]\n',
    );

    expect(project.read("fonts/ruff.toml")).toContain(
      '[lint.per-file-ignores]\n"test_*.py" = [ "D100", "D101", "D102", "D103", "D104", "D105", "D106", "D107", "INP001", "PLR2004", "S101" ]\n"*_test.py" = [ "D100", "D101", "D102", "D103", "D104", "D105", "D106", "D107", "INP001", "PLR2004", "S101" ]\n"conftest.py" = [ "S101" ]\n',
    );

    project.write("fonts/.ruff_cache/0.15.4/1", "");

    expect(git("ls-files", "--others", "--exclude-standard")).not.toContain(
      ".ruff_cache",
    );

    const map = project.read(".claude/rules/project-map/python.md");

    expect(map).toContain(
      "| `python` | formatting | `pnpm engrenage ruff format` |",
    );

    expect(map).toContain(
      "| `python` | linting | `pnpm engrenage ruff check` |",
    );

    expect(JSON.parse(project.read(".vscode/settings.json"))).toMatchObject({
      "[python]": { "editor.defaultFormatter": "charliermarsh.ruff" },
    });

    expect(project.read(".vscode/extensions.json")).toContain(
      "charliermarsh.ruff",
    );
  });

  test("writes no ruff.toml without an environment selecting python", async () => {
    const { project } = await createProject(false);

    expect(existsSync(project.resolve("fonts/ruff.toml"))).toBe(false);
    expect(project.read(".vscode/extensions.json")).not.toContain("ruff");
  });

  test("fails the command and the gate step when the Python project lacks Ruff", async () => {
    const { project, config } = await createProject(true);

    stubUv(project.resolve("fake-bin"), "exit 0\n");

    mockCwd(project.resolve("fonts"));

    await run("ruff", "check");

    expect(printed()).toContain(missingRuff);
    expect(printed()).toContain("pnpm engrenage uv add --dev ruff");

    await expect(
      fixWithRuff(config, { files: ["fonts/build.py"], removed: [] }),
    ).rejects.toThrow(missingRuff);
  });

  test("fails agents' gate alone on two Python modules importing each other, naming both", async () => {
    const { project, config } = await createProject(true);

    stubUv(
      project.resolve("fake-bin"),
      `case "$*" in
  tree*) echo "ruff v0.17.8" ;;
  *"analyze graph"*) echo '{ "build.py": ["glyphs.py"], "glyphs.py": ["build.py"], "main.py": ["build.py"] }' ;;
esac
`,
    );

    async function runChecks(audience: "agents" | "everyone", file: string) {
      const { fixes, checks } = await listStageSteps(config, audience);

      const steps = filter([...fixes, ...checks], ({ name }) => {
        return startsWith(name, "ruff");
      });

      return awaitAll(
        toolkitMap(steps, ({ run: runStep }) => {
          return runStep({ files: [file], removed: [] });
        }),
      );
    }

    const failures = filter(
      await runChecks("agents", "fonts/build.py"),
      ({ ok }) => !ok,
    );

    expect(failures).toHaveLength(1);

    expect(failures[0]?.output).toContain(
      "fonts/build.py -> fonts/glyphs.py -> fonts/build.py",
    );

    for (const results of [
      await runChecks("everyone", "fonts/build.py"),
      await runChecks("agents", "src/index.ts"),
    ]) {
      expect(every(results, ({ ok }) => ok)).toBe(true);
    }
  });
});
