import { describe, expect, test } from "vitest";

import { filter, flatMap, join, map } from "@auaust/toolkit/array";
import { split, startsWith } from "@auaust/toolkit/string";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { runSync } from "#project/sync";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { fillBlocks } from "#tests/helpers/fillBlocks.ts";
import { getFixture } from "#tests/helpers/getFixture.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
import { defaultIgnores } from "#tools/git/constants";

describe("ignore directive", () => {
  test("writes each preset as a titled group and keeps the lines around the blocks", async () => {
    const project = hostMetalbrain(
      createTemporaryProject({
        "engrenage.config.ts": "export default {};\n",
        "package.json": '{ "type": "module" }',
        "tsconfig.json": JSON.stringify({
          compilerOptions: {
            outDir: "dist",
          },
        }),
        ".gitignore": join(
          [
            "# @ignore env",
            "stale",
            "# @ignore project",
            "# @end",
            "",
            ".local-notes",
            "",
          ],
          "\n",
        ),
      }),
    );

    const config = await loadConfig(project.root);

    await runSync(config, { names: ["blocks"] });

    expect(await config.context.filesystem.flush()).toEqual([
      {
        file: ".gitignore",
        status: "synced",
      },
    ]);

    expect(project.read(".gitignore")).toBe(
      join(
        [
          "# @ignore env",
          "",
          "# Environment",
          ".env",
          ".env.*",
          "!.env.example",
          "",
          "# @ignore project",
          "",
          "# Output",
          "/dist",
          "",
          "# Coverage",
          "/coverage",
          "",
          "# Agent stats",
          "/.ai/stats",
          "",
          "# Linked checkouts",
          "/.config/engrenage/links.json",
          "",
          "# @end",
          "",
          ".local-notes",
          "",
        ],
        "\n",
      ),
    );

    await runSync(config, { names: ["blocks"] });

    expect(config.context.filesystem.discard()).toEqual([]);
  });

  test("ignores a custom cache directory, covering the caches inside it", async () => {
    const project = hostMetalbrain(
      createTemporaryProject({
        "engrenage.config.ts": 'export default { cache: { dir: ".cache" } };\n',
        "package.json": JSON.stringify({
          type: "module",
          devDependencies: {
            jscpd: "*",
          },
        }),
        "tsconfig.json": JSON.stringify({
          compilerOptions: {
            outDir: "dist",
          },
        }),
        ".gitignore": "# @ignore project\n# @end\n",
      }),
    );

    const config = await loadConfig(project.root);

    await runSync(config, { names: ["blocks"] });

    await config.context.filesystem.flush();

    expect(project.read(".gitignore")).toBe(
      join(
        [
          "# @ignore project",
          "",
          "# Output",
          "/dist",
          "",
          "# Cache",
          "/.cache",
          "",
          "# Coverage",
          "/coverage",
          "",
          "# Agent stats",
          "/.ai/stats",
          "",
          "# Linked checkouts",
          "/.config/engrenage/links.json",
          "",
          "# @end",
          "",
        ],
        "\n",
      ),
    );
  });

  test("ignores the uncommitted files of a listed extension after the built-ins", async () => {
    const config = await loadConfig(getFixture("projects/external"), {
      searchParents: false,
    });

    expect(await fillBlocks(config, ".gitignore")).toBe(
      join(
        [
          "# @ignore project",
          "",
          "# Coverage",
          "/coverage",
          "",
          "# Linked checkouts",
          "/.config/engrenage/links.json",
          "",
          "# External fixture",
          "/external-output",
          "",
          "# @end",
          "",
        ],
        "\n",
      ),
    );
  });

  test("expands defaults into every fixed group, in order", async () => {
    const project = hostMetalbrain(
      createTemporaryProject({
        "engrenage.config.ts": "export default {};\n",
        "package.json": '{ "type": "module" }',
        ".gitignore": "# @ignore defaults\n# @end\n",
      }),
    );

    const config = await loadConfig(project.root);

    await runSync(config, { names: ["blocks"] });

    await config.context.filesystem.flush();

    const lines = split(project.read(".gitignore"), "\n");

    const titles = filter(lines, (line) => {
      return startsWith(line, "# ") && !startsWith(line, "# @");
    });

    expect(titles).toEqual(
      map(defaultIgnores, ({ title }) => {
        return `# ${title}`;
      }),
    );
  });

  test("ignores agent worktrees by default", () => {
    expect(
      flatMap(defaultIgnores, ({ globs }) => {
        return globs;
      }),
    ).toContain(".claude/worktrees");
  });

  test("rejects an unknown preset, naming the file and the line", async () => {
    const project = createTemporaryProject({
      "engrenage.config.ts": "export default {};\n",
      "package.json": '{ "type": "module" }',
      ".gitignore": "# @ignore python\n# @end\n",
    });

    const config = await loadConfig(project.root);

    await expect(async () => {
      await runSync(config, { names: ["blocks"] });
    }).rejects.toThrow(
      '.gitignore: line 1: Unknown preset "python", expected one of: javascript, lockfiles, os, env, logs, editors, defaults, project',
    );
  });
});
