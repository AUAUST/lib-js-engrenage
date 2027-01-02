import "#bin/engrenage/actions/init.ts";

import { existsSync, readdirSync } from "node:fs";

import { describe, expect, test, vi } from "vitest";

import { filter, join, map, sort } from "@auaust/toolkit/array";
import { toPromise } from "@auaust/toolkit/async";
import { keys } from "@auaust/toolkit/object";
import type { ExecutableCall } from "@auaust/extendo/executables";

import { createSetupProject } from "#tests/helpers/createSetupProject.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
import { readTestPnpmVersions } from "#tests/helpers/readTestPnpmVersions.ts";
import { useInitProgram } from "#tests/helpers/useInitProgram.ts";

import * as prompts from "#workflows/init/operations/createPrompter.ts";

import manifest from "#package.json" with { type: "json" };

vi.mock(import("#tools/pnpm/operations/resolveLatestPnpm.ts"), () => {
  return {
    resolveLatestPnpm: () => toPromise(readTestPnpmVersions().latest),
  };
});

function listActions(calls: readonly (readonly [ExecutableCall])[]) {
  return filter(
    map(calls, ([call]) => call),
    ({ command, args }) => {
      return `${command} ${join(args, " ")}` !== "git remote get-url origin";
    },
  );
}

const { respond, run, printed, clearMessages } = useInitProgram();

describe("engrenage init", () => {
  test("exits successfully without changes when the setup review is declined", async () => {
    const packageJson = '{"name":"project","type":"module"}';
    const config = "export default { agents: { preferred: [] } };\n";

    const project = createSetupProject({
      "package.json": packageJson,
      "engrenage.config.ts": config,
    });

    const confirm = vi.fn().mockResolvedValue(false);

    vi.spyOn(prompts, "createPrompter").mockReturnValue({
      ...prompts.createPrompter({
        yes: true,
      }),
      confirm,
    });

    await run("init");

    expect(confirm).toHaveBeenCalledExactlyOnceWith(
      expect.stringContaining("Review the missing setup"),
    );

    expect(project.read("package.json")).toBe(packageJson);
    expect(project.read("engrenage.config.ts")).toBe(config);

    expect(sort(readdirSync(project.root))).toEqual([
      "engrenage.config.ts",
      "node_modules",
      "package.json",
    ]);

    expect(respond).not.toHaveBeenCalled();
    expect(process.exitCode ?? 0).toBe(0);
  });

  test.each(["vite", "tsdown", "vitest"])(
    "reviews missing setup without implicitly creating a %s config or filling package fields",
    async (tool) => {
      const packageJson = JSON.stringify({
        name: "project",
        type: "module",
        devDependencies: {
          [tool]: "*",
        },
      });

      const config = "export default { agents: { preferred: [] } };\n";

      const project = createSetupProject({
        "package.json": packageJson,
        "engrenage.config.ts": config,
      });

      const confirm = vi
        .fn()
        .mockResolvedValue(false)
        .mockResolvedValueOnce(true);

      vi.spyOn(prompts, "createPrompter").mockReturnValue({
        ...prompts.createPrompter({
          yes: true,
        }),
        confirm,
      });

      await run("init");

      expect(confirm).toHaveBeenNthCalledWith(
        1,
        expect.stringContaining("Review the missing setup"),
      );

      expect(confirm).toHaveBeenCalledWith(`Create ${tool}.config.ts?`, true);

      expect(confirm).toHaveBeenCalledWith(
        "Fill in the missing package.json fields?",
        true,
      );

      expect(existsSync(project.resolve(`${tool}.config.ts`))).toBe(false);

      expect(JSON.parse(project.read("package.json"))).toEqual({
        ...JSON.parse(packageJson),
        private: true,
        imports: {
          "#package.json": "./package.json",
          "#tooling/*": "./tooling/*",
        },
        scripts: expect.objectContaining({
          prepare: "pnpm engrenage link --restore",
        }),
        devEngines: {
          runtime: {
            name: "node",
            version: "24",
            onFail: "error",
          },
        },
      });

      expect(project.read("engrenage.config.ts")).toBe(config);
      expect(listActions(respond.mock.calls)).toEqual([]);
      expect(process.exitCode ?? 0).toBe(0);
    },
  );

  test("fills the gaps of a configured project, installs added dependencies and syncs", async () => {
    const project = hostMetalbrain(
      createSetupProject({
        "engrenage.config.ts": 'export default { agents: { preferred: ["claude"] } };\n',
        "package.json": '{\n  "name": "project",\n  "type": "module"\n}\n',
        ".gitignore": "node_modules\n.DS_Store\n\n# Scratch\n/scratch\n",
      }),
    );

    await run("init", "--yes");

    const packageJson: unknown = JSON.parse(project.read("package.json"));

    expect(packageJson).toMatchObject({
      name: "project",
      version: "0.0.0",
      private: true,
      license: "UNLICENSED",
      author: manifest.author,
      scripts: {
        "ci": "pnpm run ci:check",
        "ci:check": "engrenage gate --all",
        "test": "engrenage vitest && engrenage typecheck",
        "typecheck": "engrenage typecheck",
        "coverage": "engrenage vitest:coverage",
        "format": "engrenage prettier",
        "lint": "engrenage eslint",
        "lint:fix": "engrenage eslint:fix",
        "lint:suppress": "engrenage eslint:suppress",
        "ready": "pnpm install --frozen-lockfile && engrenage sync && pnpm run ci",
      },
      devDependencies: {
        "@vitest/coverage-istanbul": manifest.peerDependencies[
          "@vitest/coverage-istanbul"
        ],
        "@auaust/engrenage": `^${manifest.version}`,
        "eslint": manifest.peerDependencies.eslint,
        "prettier": manifest.peerDependencies.prettier,
        "typescript": manifest.devDependencies.typescript,
        "vitest": manifest.peerDependencies.vitest,
        "@changesets/cli": manifest.peerDependencies["@changesets/cli"],
      },
    });

    expect(packageJson).not.toHaveProperty("scripts.build");
    expect(packageJson).not.toHaveProperty("scripts.ci:publish");
    expect(packageJson).not.toHaveProperty(["scripts", "lint:check"]);

    expect(JSON.parse(project.read("tsconfig.json"))).toEqual({
      extends: "@auaust/engrenage/tsconfig/base.json",
      files: [],
      references: [{ path: "./tooling/tsconfig.json" }],
      compilerOptions: { allowImportingTsExtensions: true, noEmit: true },
    });

    expect(packageJson).toHaveProperty(
      "prettier",
      "@auaust/engrenage/prettier/config",
    );

    expect(existsSync(project.resolve("prettier.config.ts"))).toBe(false);

    expect(project.read("vitest.config.ts")).toContain(
      "export default defineVitestConfig.at(import.meta.url)();",
    );

    expect(
      filter(
        map(respond.mock.calls, ([call]) => {
          return call;
        }),
        ({ command }) => {
          return command !== "git";
        },
      ),
    ).toEqual([
      {
        command: "pnpm",
        args: ["install"],
        options: { cwd: project.root, stdio: "inherit" },
      },
      {
        command: "pnpm",
        args: ["exec", "lefthook", "install"],
        options: { cwd: project.root, stdio: "inherit" },
      },
      {
        command: "claude",
        args: ["--version"],
        options: { cwd: project.root },
      },
    ]);

    expect(packageJson).toHaveProperty(
      "scripts.prepare",
      "lefthook install && pnpm engrenage link --restore",
    );

    expect(project.read(".config/lefthook.yml")).toContain("$CLAUDECODE");

    expect(JSON.parse(project.read(".changeset/config.json"))).toMatchObject({
      baseBranch: "main",
      changelog: "@auaust/engrenage/changesets/changelog",
      access: "restricted",
    });

    expect(project.read("pnpm-workspace.yaml")).toBe(
      'allowBuilds:\n  "esbuild": true\n  "lefthook": false\n  "unrs-resolver": true\nminimumReleaseAgeExclude:\n  - "@auaust/*"\nverifyDepsBeforeRun: error\n',
    );

    expect(project.read("eslint.config.ts")).toContain(
      'import { defineEslintConfig } from "@auaust/engrenage/eslint";',
    );

    expect(project.read("CLAUDE.md")).toBe("@AGENTS.md\n");

    expect(project.read("AGENTS.md")).toContain("## Precedence and conflicts");

    expect(project.read("AGENTS.md")).toContain(
      "<!-- @reference @auaust/metalbrain/sections/compass.md -->",
    );

    expect(project.read(".prettierignore")).toContain("# @ignore defaults");

    expect(JSON.parse(project.read(".vscode/settings.json"))).toMatchObject({
      "editor.formatOnSave": true,
    });

    const gitignore = project.read(".gitignore");

    expect(gitignore).toMatch(
      /^# @ignore defaults\n\n# JavaScript\nnode_modules\n/,
    );

    expect(gitignore).toMatch(/# @end\n\n# Scratch\n\/scratch\n$/);
    expect(gitignore.match(/^node_modules$/gm)).toHaveLength(1);
  });

  test.each(["Want coverage?", "Test with Vitest?"])(
    "omits the provider and coverage script when declining %s",
    async (declined) => {
      const project = createSetupProject({
        "package.json": '{"name":"project","type":"module"}',
        "engrenage.config.ts": "export default { agents: { preferred: [] } };\n",
      });

      const confirm = vi.fn((message: string) => {
        return toPromise(message !== declined);
      });

      vi.spyOn(prompts, "createPrompter").mockReturnValue({
        ...prompts.createPrompter({ yes: true }),
        confirm,
      });

      await run("init");

      const packageJson: unknown = JSON.parse(project.read("package.json"));

      expect(packageJson).not.toHaveProperty(
        "devDependencies.@vitest/coverage-istanbul",
      );

      expect(packageJson).not.toHaveProperty("scripts.coverage");

      if (declined === "Test with Vitest?") {
        expect(confirm).not.toHaveBeenCalledWith("Want coverage?", true);
      } else {
        expect(packageJson).toHaveProperty("devDependencies.vitest");
      }
    },
  );

  test("adds lefthook's install to a prepare sync already wrote, once", async () => {
    const project = createSetupProject({
      "engrenage.config.ts": "export default {};\n",
      "package.json": '{\n  "name": "project",\n  "type": "module",\n  "scripts": {\n    "prepare": "pnpm engrenage link --restore"\n  }\n}\n',
    });

    await run("init", "--yes");

    expect(JSON.parse(project.read("package.json"))).toHaveProperty(
      "scripts.prepare",
      "pnpm engrenage link --restore && lefthook install",
    );
  });

  test("leaves a complete project untouched", async () => {
    const project = hostMetalbrain(
      createSetupProject({
        "engrenage.config.ts": 'export default { agents: { preferred: ["claude"] } };\n',
        "package.json": '{\n  "name": "project",\n  "type": "module"\n}\n',
        ".changeset/config.json": "{}\n",
      }),
    );

    await run("init", "--yes");

    const completed = project.read("package.json");
    const scratchpad = project.read(".ai/scratchpad.md");

    clearMessages();

    vi.clearAllMocks();

    await run("init", "--yes");

    expect(listActions(respond.mock.calls)).toEqual([]);

    expect(printed("log")).toStrictEqual([
      expect.stringMatching(
        /^engrenage\.config\.ts is accepted .* \.config\/engrenage\.ts\./,
      ),
      "Engrenage is set up, nothing is missing.",
    ]);

    expect(printed()).toHaveLength(2);
    expect(project.read("package.json")).toBe(completed);
    expect(project.read(".ai/scratchpad.md")).toBe(scratchpad);

    expect(keys(JSON.parse(completed))).toEqual([
      "name",
      "version",
      "private",
      "license",
      "author",
      "type",
      "scripts",
      "imports",
      "devDependencies",
      "prettier",
      "devEngines",
    ]);
  });
});

test.each([".config/engrenage.ts", ".config/engrenage.config.ts"])(
  "says nothing of the place of a config held as %s",
  async (file) => {
    createSetupProject({
      [file]: "export default { agents: { preferred: [] } };\n",
      "package.json": '{\n  "name": "project",\n  "type": "module"\n}\n',
    });

    await run("init", "--yes");

    expect(join(printed(), "\n")).not.toContain("is accepted where it is");
  },
);
