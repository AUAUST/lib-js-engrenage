import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { delimiter, join } from "node:path";

import { describe, expect, test, vi } from "vitest";

import { fakeExecutables } from "@auaust/extendo/testing";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { runSync } from "#project/sync";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { createGitRepository } from "#tests/helpers/createGitRepository.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
import { measuredTimeout } from "#tests/helpers/measuredTimeout.ts";
import { useEngrenageProgram } from "#tests/helpers/useEngrenageProgram.ts";

const { run } = useEngrenageProgram();

async function createProject(languages: string) {
  const { project, git } = await createGitRepository(
    {
      "package.json": '{ "name": "project", "type": "module" }',
      ".gitignore": "node_modules\n\n# @ignore project\n# @end\n",
      "engrenage.config.ts": `export default {
  preset: "library",
  agents: { preferred: ["claude"] },
  environments: { fonts: { preset: "foreign", languages: ${languages}, dirs: ["fonts"] } },
};\n`,
      "src/index.ts": "export const one = 1;\n",
      "fonts/build.py": "import sys\n",
    },
    [],
  );

  hostMetalbrain(project);

  const config = await loadConfig(project.root, {
    reporter: createTestReporter(),
  });

  await runSync(config, { names: ["blocks", "agents"] });

  await config.context.filesystem.flush();

  return { project, git };
}

describe("uv", { timeout: measuredTimeout({ secondsAlone: 3.3 }) }, () => {
  test("ignores a python foreign namespace's bytecode caches and maps its uv command", async () => {
    const { project, git } = await createProject('["python"]');

    project.write("fonts/__pycache__/build.cpython-312.pyc", "");
    project.write("fonts/.venv/lib/site.py", "");

    expect(git("ls-files", "--others", "--exclude-standard")).not.toMatch(
      /__pycache__|\.venv/u,
    );

    const map = project.read(".claude/rules/project-map/fonts.md");

    expect(map).toContain(
      "run from the directory `pnpm engrenage` is invoked in: from `fonts`.",
    );

    expect(map).toContain(
      "| `python` | running the project | `pnpm engrenage uv` |",
    );
  });

  test("maps no command and ignores nothing for a foreign namespace declaring no language", async () => {
    const { project } = await createProject("[]");

    const map = project.read(".claude/rules/project-map/fonts.md");

    expect(map).toContain("declaring no language");
    expect(map).not.toContain("pnpm engrenage");
    expect(project.read(".gitignore")).not.toMatch(/__pycache__|\.venv/u);
  });

  test("runs uv with its arguments as given", async () => {
    const { project } = await createProject('["python"]');

    const bin = project.resolve("fake-bin");

    mkdirSync(bin);

    writeFileSync(
      join(bin, "uv"),
      `#!/bin/sh\necho "$@" > "${project.resolve("uv-args")}"\nexit 3\n`,
    );

    chmodSync(join(bin, "uv"), 0o755);

    vi.stubEnv("PATH", `${bin}${delimiter}${process.env["PATH"] ?? ""}`);

    mockCwd(project.root);

    await run("uv", "run", "--project", "fonts", "build.py");

    expect(project.read("uv-args")).toBe("run --project fonts build.py\n");
    expect(process.exitCode).toBe(3);

    process.exitCode = undefined;

    vi.unstubAllEnvs();
  });

  test("fails when a signal kills uv", async () => {
    const { project } = await createProject('["python"]');

    mockCwd(project.root);

    await fakeExecutables(
      () => {
        return { signal: "SIGKILL" };
      },
      () => run("uv", "sync"),
    );

    expect(process.exitCode).toBe(1);

    process.exitCode = undefined;
  });
});
