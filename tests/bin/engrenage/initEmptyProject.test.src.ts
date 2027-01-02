import "#bin/engrenage/actions/init.ts";

import { existsSync } from "node:fs";

import { describe, expect, test, vi } from "vitest";
import { parse } from "yaml";

import { filter } from "@auaust/toolkit/array";
import { toPromise } from "@auaust/toolkit/async";

import { findCurrentMonth } from "#project/baseline";
import { loadConfig } from "#project/config/services/loadConfig.ts";
import { reportStructure } from "#project/structure/operations/reportStructure.ts";
import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { answerSelect } from "#tests/helpers/answerSelect.ts";
import { createSetupProject } from "#tests/helpers/createSetupProject.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { linkSetupPackages } from "#tests/helpers/linkSetupPackages.ts";
import { readTestPnpmVersions } from "#tests/helpers/readTestPnpmVersions.ts";
import { useInitProgram } from "#tests/helpers/useInitProgram.ts";

import * as prompts from "#workflows/init/operations/createPrompter.ts";

import manifest from "#package.json" with { type: "json" };

vi.mock(import("#tools/pnpm/operations/resolveLatestPnpm.ts"), () => {
  return {
    resolveLatestPnpm: () => toPromise(readTestPnpmVersions().latest),
  };
});

const { respond, run, printed, clearMessages } = useInitProgram();

describe("engrenage init in an empty project", () => {
  test.each([false, true])(
    "starts an uninstalled library with an existing tsconfig: %s",
    async (hasTsconfig) => {
      const project = createTemporaryProject(
        hasTsconfig
          ? {
              "tsconfig.json": JSON.stringify({
                extends: "@auaust/engrenage/tsconfig/library.json",
              }),
              ".gitignore": "node_modules\n\n# Custom output\n/custom-output\n",
              "pnpm-workspace.yaml": "# Existing workspace\nallowBuilds:\n  unrs-resolver: true\n",
            }
          : {},
      );

      mockCwd(project.root);

      respond.mockImplementation(({ command, args }) => {
        if (command === "git") {
          return { stdout: "git@github.com:owner/library.git\n" };
        }

        if (args[0] === "install") {
          expect(
            existsSync(project.resolve("node_modules/@auaust/engrenage")),
          ).toBe(false);

          expect(parse(project.read("pnpm-workspace.yaml"))).toMatchObject({
            allowBuilds: { "esbuild": true, "unrs-resolver": true },
          });

          linkSetupPackages(project);
        }

        return {};
      });

      const name = "@scope/library";

      const prompter = prompts.createPrompter({ yes: true });

      vi.spyOn(prompts, "createPrompter").mockReturnValue({
        ...prompter,
        text: (message, initial) => {
          return message === "Package name?"
            ? toPromise(name)
            : prompter.text(message, initial);
        },
      });

      await run("init", "--yes");

      expect(
        filter(respond.mock.calls, ([{ command }]) => command !== "git"),
      ).toEqual([
        [
          {
            command: "pnpm",
            args: ["install"],
            options: {
              cwd: project.root,
              stdio: "inherit",
            },
          },
        ],
        [
          {
            command: "pnpm",
            args: ["exec", "lefthook", "install"],
            options: {
              cwd: project.root,
              stdio: "inherit",
            },
          },
        ],
      ]);

      expect(parse(project.read(".config/lefthook.yml"))).toEqual({
        "pre-commit": {
          commands: {
            "engrenage-local": {
              run: "pnpm --silent --config.verify-deps-before-run=false engrenage gate --staged --defer --everyone",
            },
          },
        },
        "commit-msg": {
          commands: {
            "engrenage-local": {
              run: 'pnpm --silent --config.verify-deps-before-run=false engrenage gate --message "{1}" --everyone',
            },
          },
        },
      });

      expect(project.read(".config/engrenage.ts")).toContain(
        'preset: "library"',
      );

      expect(project.read(".config/engrenage.ts")).toContain(
        "attribution: false",
      );

      expect(JSON.parse(project.read("package.json"))).toMatchObject({
        name,
        version: "0.0.0",
        description: `The ${name} library.`,
        repository: {
          type: "git",
          url: "git+https://github.com/owner/library.git",
        },
        exports: {
          ".": "./dist/index.mjs",
        },
        sideEffects: false,
        license: "UNLICENSED",
        scripts: {
          "build": "engrenage tsdown && engrenage typecheck:dist && engrenage vitest:dist",
          "ci:build": "pnpm run build",
          "ci": "pnpm run ci:check && pnpm run ci:build",
          "ci:publish": "changeset publish",
        },
        devDependencies: {
          "@types/node": "^24.0.0",
          "tsdown": manifest.peerDependencies.tsdown,
          "tsx": manifest.peerDependencies.tsx,
          "vitest": manifest.peerDependencies.vitest,
        },
      });

      expect(JSON.parse(project.read("package.json"))).not.toHaveProperty(
        "private",
      );

      expect(JSON.parse(project.read("package.json"))).not.toHaveProperty([
        "scripts",
        "ci:test",
      ]);

      expect(project.read(".config/engrenage.ts")).toContain(
        'visibility: "private"',
      );

      expect(JSON.parse(project.read("package.json")).publishConfig).toEqual({
        access: "restricted",
      });

      expect(existsSync(project.resolve("vite.config.ts"))).toBe(false);

      expect(project.read("tsdown.config.ts")).toContain("defineTsdownConfig");

      expect(project.read("vitest.config.ts")).toContain("defineVitestConfig");

      expect(JSON.parse(project.read("tsconfig.json"))).toEqual({
        extends: "@auaust/engrenage/tsconfig/library.json",
        files: [],
        references: [
          {
            path: "./src/tsconfig.json",
          },
          {
            path: "./tests/tsconfig.json",
          },
          {
            path: "./tooling/tsconfig.json",
          },
        ],
        compilerOptions: {
          allowImportingTsExtensions: true,
          noEmit: true,
          paths: { [name]: ["./src/entry.ts"] },
        },
      });

      expect(project.read("tests/src/entry.test.ts")).toContain(
        `import * as library from "${name}";`,
      );

      expect(project.read("src/entry.ts")).toBe("export {};\n");

      expect(JSON.parse(project.read("src/tsconfig.json"))).toMatchObject({
        extends: "../tsconfig.json",
      });

      expect(existsSync(project.resolve("tests/tsconfig.dist.json"))).toBe(
        true,
      );

      clearMessages();

      await run("sync", "--check");

      expect(process.exitCode ?? 0).toBe(0);

      expect(printed("warn")).toStrictEqual([]);

      expect(
        JSON.parse(project.read("package.json")).devEngines.packageManager,
      ).toEqual({
        name: "pnpm",
        version: `^${readTestPnpmVersions().latest}`,
        onFail: "download",
      });

      expect(project.read(".github/workflows/ci.yml")).toContain(
        "pnpm run ci:check",
      );

      expect(project.read(".gitignore")).toContain("# Output\n/dist");

      expect(project.read(".prettierignore")).toContain("# Output\n/dist");

      if (hasTsconfig) {
        expect(project.read(".gitignore")).toContain(
          "# Custom output\n/custom-output",
        );
      }
    },
  );
});

test("defaults an app's build tool to vite and its source host to the browser", async () => {
  const project = createSetupProject({
    "package.json": '{\n  "name": "app",\n  "type": "module"\n}\n',
  });

  const prompter = {
    ...prompts.createPrompter({ yes: true }),
    select: answerSelect("What kind of project is this?", "app"),
  };

  const select = vi.spyOn(prompter, "select");

  vi.spyOn(prompts, "createPrompter").mockReturnValue(prompter);

  await run("init", "--yes");

  expect(select).toHaveBeenCalledWith(
    "Which build tool?",
    expect.anything(),
    "vite",
  );

  expect(project.read(".config/engrenage.ts")).toContain('preset: "app"');

  const config = await loadConfig(project.root);

  expect(await config.resolve("build.tool")).toMatchObject({ name: "vite" });

  const execution = await config.resolve("environments.execution");

  expect(execution.src?.globals).toBe("browser");
});

test("writes an empty library's config without role lists", async () => {
  const project = createSetupProject({
    "package.json": '{\n  "name": "@scope/library",\n  "type": "module"\n}\n',
  });

  await run("init", "--yes");

  expect(project.read(".config/engrenage.ts"))
    .toBe(`import { defineConfig } from "@auaust/engrenage/config";

export default defineConfig({
  preset: "library",
  visibility: "private",
  environments: { src: { execution: { syntax: "${findCurrentMonth()}" } } },
  agents: { preferred: [], attribution: false },
});
`);
});

test("leaves an empty library no file outside every role", async () => {
  const project = createSetupProject({
    "package.json": '{\n  "name": "@scope/library",\n  "type": "module"\n}\n',
  });

  await run("init", "--yes");

  expect(existsSync(project.resolve("src/tsconfig.json"))).toBe(true);

  const { diagnostics } = await reportStructure(await loadConfig(project.root));

  expect(
    filter(diagnostics, ({ code }) => {
      return (
        code === "unclassified-file" ||
        code === "mislocated-file" ||
        code === "unselected-language"
      );
    }),
  ).toEqual([]);
});
