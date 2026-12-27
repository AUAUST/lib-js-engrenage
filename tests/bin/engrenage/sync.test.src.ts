import { execSync } from "node:child_process";
import { existsSync } from "node:fs";

import { afterEach, describe, expect, test, vi } from "vitest";

import { filter, first, join, last, map, some } from "@auaust/toolkit/array";
import { startsWith } from "@auaust/toolkit/string";

import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
import { linkSourcePackage } from "#tests/helpers/linkSourcePackage.ts";
import { measuredTimeout } from "#tests/helpers/measuredTimeout.ts";
import { runDefinition } from "#tests/helpers/runDefinition.ts";

import engrenage from "#bin/engrenage";

const emptyBlock = join(
  ["<!-- @reference ./.claude/shared.md -->", "<!-- @end -->", ""],
  "\n",
);

function createProject() {
  const project = hostMetalbrain(
    createTemporaryProject({
      "engrenage.config.ts": 'export default { environments: { src: { execution: { syntax: "2026-10" } } }, agents: { preferred: ["claude"] } };\n',
      "package.json": JSON.stringify({
        type: "module",
        devDependencies: {
          prettier: "*",
        },
      }),
      ".vscode/settings.json": "{}\n",
      ".claude/shared.md": "## Shared section\n",
      "AGENTS.md": emptyBlock,
    }),
  );

  mockCwd(project.root);

  return project;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe(
  "engrenage sync",
  { timeout: measuredTimeout({ secondsAlone: 2.5 }) },
  () => {
    test("syncs every target so a later check passes", async () => {
      const project = createProject();

      await runDefinition(engrenage, "sync");

      expect(project.read("AGENTS.md")).toContain("## Shared section");

      expect(project.read(".vscode/settings.json")).toContain(
        '"editor.formatOnSave": true',
      );

      const { messages } = await runDefinition(engrenage, "sync", "--check");

      expect(process.exitCode).toBeUndefined();

      expect(first(messages)).toStrictEqual({
        level: "info",
        text: "Checking synced files...",
        data: undefined,
      });

      expect(last(messages)?.text).toBe("All good!");
    });

    test("reports the agent findings of a check to the run's reporter", async () => {
      createProject();

      await runDefinition(engrenage, "sync");

      const { messages } = await runDefinition(engrenage, "sync", "--check");

      const findings = filter(messages, ({ text }) => {
        return startsWith(text, "claude · ");
      });

      expect(findings).not.toEqual([]);

      expect(some(findings, ({ level }) => level === "log")).toBe(false);
    });

    test("checks only the selected targets and the fill targets without writing", async () => {
      const project = createProject();

      const {
        messages,
      } = await runDefinition(engrenage, "sync", "vscode", "--check");

      expect(process.exitCode).toBe(1);

      expect(map(messages, ({ text }) => text)).toEqual([
        "Checking synced files...",
        "outdated: .vscode/settings.json",
        "outdated: AGENTS.md",
      ]);

      expect(project.read("AGENTS.md")).toBe(emptyBlock);
    });

    test("fails while a state file sits in the former directory, passing once moved", async () => {
      const project = createProject();

      await runDefinition(engrenage, "sync");

      const agents = project.read("AGENTS.md");
      const record = project.read(".config/engrenage/sync.json");

      execSync("mv .config/engrenage .engrenage", {
        cwd: project.root,
        stdio: "pipe",
      });

      project.write("AGENTS.md", emptyBlock);

      for (const args of [["sync"], ["sync", "--check"]]) {
        await expect(runDefinition(engrenage, ...args)).rejects.toThrow(
          "- .engrenage/sync.json to .config/engrenage/sync.json",
        );
      }

      expect(project.read("AGENTS.md")).toBe(emptyBlock);
      expect(project.read(".engrenage/sync.json")).toBe(record);
      expect(existsSync(project.resolve(".config/engrenage"))).toBe(false);

      project.write("AGENTS.md", agents);

      execSync(
        join(
          [
            "mkdir -p .config/engrenage .config/metalbrain",
            "find .engrenage -name github.json -exec mv {} .config/metalbrain/ ';'",
            "find .engrenage -name word-caps.json -exec mv {} .config/metalbrain/ ';'",
            "find .engrenage -name '*.json' -exec mv {} .config/engrenage/ ';'",
            "rm -r .engrenage",
          ],
          "\n",
        ),
        { cwd: project.root, stdio: "pipe" },
      );

      const { messages } = await runDefinition(engrenage, "sync", "--check");

      expect(last(messages)?.text).toBe("All good!");
    });

    test("stops before writing on a blocking structure diagnostic of a workspace", async () => {
      const project = createProject();

      project.write(
        "engrenage.config.ts",
        'export default { agents: { preferred: ["claude"] }, workspaces: { globs: { theme: { name: "{dir}" } } } };\n',
      );

      project.write("theme/.workspace.json", "{}");
      project.write("theme/package.json", '{ "name": "theme" }');
      project.write("theme/src/feature/index.ts", "");
      project.write("theme/src/feature/.domain.json", "{ invalid");

      const { messages } = await runDefinition(engrenage, "sync");

      expect(process.exitCode).toBe(1);

      expect(messages).toMatchObject([
        {
          level: "error",
          text: expect.stringContaining(
            "theme/src/feature/.domain.json is ignored",
          ),
        },
      ]);

      expect(project.read("AGENTS.md")).toBe(emptyBlock);
    });

    test("creates a missing VS Code file only when its flag is passed", async () => {
      const project = hostMetalbrain(
        createTemporaryProject({
          "engrenage.config.ts": 'export default { environments: { src: { execution: { syntax: "2026-10" } } }, agents: { preferred: ["claude"] } };\n',
          "package.json": '{ "type": "module", "devDependencies": { "prettier": "*" } }',
        }),
      );

      mockCwd(project.root);

      await runDefinition(engrenage, "sync", "vscode");

      expect(existsSync(project.resolve(".vscode/settings.json"))).toBe(false);

      await runDefinition(engrenage, "sync", "vscode", "--vscode-settings");

      expect(JSON.parse(project.read(".vscode/settings.json"))).toMatchObject({
        "editor.formatOnSave": true,
      });

      expect(existsSync(project.resolve(".vscode/extensions.json"))).toBe(
        false,
      );
    });

    test("writes the output directory of a tsconfig created in the same pass", async () => {
      const project = hostMetalbrain(
        createTemporaryProject({
          "engrenage.config.ts": 'export default { preset: "library", environments: { src: { execution: { syntax: "2026-10" } } }, agents: { preferred: [] } };\n',
          "package.json": JSON.stringify({
            name: "@scope/library",
            type: "module",
            devDependencies: { prettier: "*" },
          }),
          ".gitignore": "# @ignore project\n# @end\n",
          ".prettierignore": "# @ignore project\n# @end\n",
        }),
      );

      linkSourcePackage(project.resolve("node_modules/@auaust/engrenage"));

      mockCwd(project.root);

      await runDefinition(engrenage, "sync");

      expect(existsSync(project.resolve("tsconfig.json"))).toBe(true);
      expect(project.read(".gitignore")).toContain("/dist");
      expect(project.read(".prettierignore")).toContain("/dist");
    });
  },
);
