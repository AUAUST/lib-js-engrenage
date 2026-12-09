import { chmodSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { delimiter, join } from "node:path";

import { describe, expect, test, vi } from "vitest";

import { loadConfig } from "#project/config/operations/loadConfig.ts";
import { runSync } from "#project/sync";
import { binaryTimeout } from "#tests/utils/binaryTimeout.ts";
import { createGitRepository } from "#tests/utils/createGitRepository.ts";
import { createTestReporter } from "#tests/utils/createTestReporter.ts";
import { mockCwd } from "#tests/utils/mockCwd.ts";
import { useEngrenageProgram } from "#tests/utils/useEngrenageProgram.ts";
import { fixWithRuff } from "#tools/ruff/operations/fixWithRuff.ts";

const { run, printed } = useEngrenageProgram();

const missingRuff = "ruff is not a dependency of the Python project in";

async function createProject(languages: "[]" | '["python"]') {
  const { project, git } = await createGitRepository(
    {
      "package.json": '{ "name": "project", "type": "module" }',
      ".gitignore": "node_modules\n\n# @ignore project\n# @end\n",
      ".vscode/settings.json": "{}\n",
      ".vscode/extensions.json": "{}\n",
      "engrenage.config.ts": `export default {
  preset: "library",
  agents: { preferred: ["claude"] },
  ruff: { "line-length": 100, lint: { "extend-select": ["E501"] } },
  environments: { fonts: { preset: "foreign", languages: ${languages}, dirs: ["fonts"] } },
};\n`,
      "src/index.ts": "export const one = 1;\n",
      "fonts/build.py": "import sys\n",
    },
    [],
  );

  const config = await loadConfig(project.root, {
    reporter: createTestReporter(),
  });

  await runSync(config, {
    names: languages === "[]"
      ? ["blocks", "agents", "vscode"]
      : ["blocks", "agents", "ruff", "vscode"],
  });

  await config.context.filesystem.flush();

  return {
    project,
    git,
    config,
  };
}

/**
 * Puts on `PATH` a uv whose projects depend on nothing.
 */
function stubUvWithoutTools(bin: string) {
  mkdirSync(bin);

  writeFileSync(join(bin, "uv"), "#!/bin/sh\nexit 0\n");

  chmodSync(join(bin, "uv"), 0o755);

  vi.stubEnv("PATH", `${bin}${delimiter}${process.env["PATH"] ?? ""}`);
}

describe("ruff", { timeout: binaryTimeout }, () => {
  test("syncs ruff.toml, ignores Ruff's caches and sets up its commands and editor", async () => {
    const { project, git } = await createProject('["python"]');

    expect(project.read("fonts/ruff.toml")).toContain(
      'line-length = 100\n\n[lint]\nselect = [ "ALL" ]\nignore = [ "COM812", "D203", "D213" ]\nextend-select = [ "E501" ]\n',
    );

    project.write("fonts/.ruff_cache/0.15.4/1", "");

    expect(git("ls-files", "--others", "--exclude-standard")).not.toContain(
      ".ruff_cache",
    );

    const map = project.read(".claude/rules/project-map/fonts.md");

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
    const { project } = await createProject("[]");

    expect(existsSync(project.resolve("fonts/ruff.toml"))).toBe(false);
    expect(project.read(".vscode/extensions.json")).not.toContain("ruff");
  });

  test("fails the command and the gate step when the Python project lacks Ruff", async () => {
    const { project, config } = await createProject('["python"]');

    stubUvWithoutTools(project.resolve("fake-bin"));

    mockCwd(project.resolve("fonts"));

    await run("ruff", "check");

    expect(printed()).toContain(missingRuff);
    expect(printed()).toContain("pnpm engrenage uv add --dev ruff");

    await expect(
      fixWithRuff(config, { files: ["fonts/build.py"], removed: [] }),
    ).rejects.toThrow(missingRuff);
  });
});
