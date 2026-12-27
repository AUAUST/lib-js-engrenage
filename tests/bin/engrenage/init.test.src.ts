import "#bin/engrenage/actions/init.ts";

import { existsSync, readdirSync } from "node:fs";

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { parse } from "yaml";

import { fakeExecutables } from "@auaust/extendo/testing";
import { scratchpadPlaceholder } from "@auaust/metalbrain/backlog/constants";
import { filter, find, join, map, sort } from "@auaust/toolkit/array";
import { toPromise } from "@auaust/toolkit/async";
import { keys } from "@auaust/toolkit/object";
import { split, startsWith } from "@auaust/toolkit/string";
import type {
  ExecutableAnswer,
  ExecutableCall,
} from "@auaust/extendo/executables";

import { findCurrentMonth } from "#project/baseline";
import { loadConfig } from "#project/config/services/loadConfig.ts";
import { reportStructure } from "#project/structure/operations/reportStructure.ts";
import { runSync, settleChanges } from "#project/sync";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
import { linkPackage } from "#tests/helpers/linkPackage.ts";
import { linkSourcePackage } from "#tests/helpers/linkSourcePackage.ts";
import { readTestPnpmVersions } from "#tests/helpers/readTestPnpmVersions.ts";
import { runDefinition } from "#tests/helpers/runDefinition.ts";
import type { Prompter } from "#project/steps";

import * as prompts from "#workflows/init/operations/createPrompter.ts";

import engrenage from "#bin/engrenage";
import manifest from "#package.json" with { type: "json" };

vi.mock(import("#tools/pnpm/operations/resolveLatestPnpm.ts"), () => {
  return {
    resolveLatestPnpm: () => toPromise(readTestPnpmVersions().latest),
  };
});

const visibilityQuestion = "Who can install the package?";

function answerSelect(question: string, answer: string): Prompter["select"] {
  return (message, values, initial) => {
    const chosen = find(values, (value) => value === answer);

    return toPromise(
      message === question && chosen !== undefined ? chosen : initial,
    );
  };
}

function linkPackages({
  resolve,
}: Pick<ReturnType<typeof createTemporaryProject>, "resolve">) {
  linkSourcePackage(resolve("node_modules/@auaust/engrenage"));

  linkPackage("@changesets/cli", resolve("node_modules/@changesets/cli"));
}

function listActions(calls: readonly (readonly [ExecutableCall])[]) {
  return filter(
    map(calls, ([call]) => call),
    ({ command, args }) => {
      return `${command} ${join(args, " ")}` !== "git remote get-url origin";
    },
  );
}

function createProject(files: Record<string, string>) {
  const project = createTemporaryProject(files);

  linkPackages(project);

  mockCwd(project.root);

  return project;
}

let messages: Awaited<
  ReturnType<typeof runDefinition>
>["messages"][number][] = [];

const respond = vi.fn<(call: ExecutableCall) => ExecutableAnswer>();

async function run(...args: string[]) {
  const reporter = await fakeExecutables(respond, () => {
    return runDefinition(engrenage, ...args);
  });

  messages.push(...reporter.messages);
}

function printed(level?: (typeof messages)[number]["level"]) {
  return map(
    filter(messages, (message) => {
      return level === undefined || message.level === level;
    }),
    ({ text }) => text,
  );
}

beforeEach(() => {
  messages = [];

  respond.mockReturnValue({});
});

afterEach(() => {
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

describe("engrenage init", () => {
  test("exits successfully without changes when the setup review is declined", async () => {
    const packageJson = '{"name":"project","type":"module"}';
    const config = "export default { agents: { preferred: [] } };\n";

    const project = createProject({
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

      const project = createProject({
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
      createProject({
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
      const project = createProject({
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
    const project = createProject({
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
      createProject({
        "engrenage.config.ts": 'export default { agents: { preferred: ["claude"] } };\n',
        "package.json": '{\n  "name": "project",\n  "type": "module"\n}\n',
        ".changeset/config.json": "{}\n",
      }),
    );

    await run("init", "--yes");

    const completed = project.read("package.json");
    const scratchpad = project.read(".ai/scratchpad.md");

    messages = [];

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

          linkPackages(project);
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

      messages = [];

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

  test("writes the public visibility and no license grant of a scoped library answering public", async () => {
    const project = createProject({
      "package.json": '{\n  "name": "@scope/library",\n  "type": "module"\n}\n',
    });

    const prompter = {
      ...prompts.createPrompter({ yes: true }),
      select: answerSelect(visibilityQuestion, "public"),
    };

    const select = vi.spyOn(prompter, "select");

    vi.spyOn(prompts, "createPrompter").mockReturnValue(prompter);

    await run("init", "--yes");

    expect(select).toHaveBeenCalledWith(
      visibilityQuestion,
      ["public", "private"],
      "private",
    );

    expect(project.read(".config/engrenage.ts")).toContain(
      'visibility: "public"',
    );

    expect(JSON.parse(project.read("package.json"))).toMatchObject({
      name: "@scope/library",
      license: "UNLICENSED",
      publishConfig: {
        access: "public",
      },
    });
  });

  test.each([
    {
      state: "without a config",
      files: {},
      wayOut: '`"publishConfig": { "access": "public" }` in package.json',
    },
    {
      state: "whose config states no visibility",
      files: {
        "engrenage.config.ts": 'export default { preset: "library" };\n',
      },
      wayOut: '`visibility: "public"` in engrenage.config.ts',
    },
  ])(
    "fails on an unscoped library $state, naming the ways out and changing no file",
    async ({ files, wayOut }) => {
      const packageJson = '{\n  "name": "library",\n  "type": "module"\n}\n';

      const project = createProject({ "package.json": packageJson, ...files });

      const before = sort(readdirSync(project.root));

      const failure = await run("init", "--yes").catch(String);

      expect(failure).toContain("The package library is unscoped");
      expect(failure).toContain("scope its `name` in package.json");
      expect(failure).toContain(wayOut);

      expect(sort(readdirSync(project.root))).toEqual(before);
      expect(project.read("package.json")).toBe(packageJson);
    },
  );

  test("leaves an empty directory empty when its name cannot be private", async () => {
    const project = createTemporaryProject({});

    mockCwd(project.root);

    await expect(run("init", "--yes")).rejects.toThrow("is unscoped");

    expect(readdirSync(project.root)).toEqual([]);
  });

  test("sets up an unscoped library whose manifest states it public", async () => {
    const project = createProject({
      "package.json": JSON.stringify({
        name: "library",
        type: "module",
        publishConfig: { access: "public" },
      }),
    });

    await run("init", "--yes");

    expect(process.exitCode ?? 0).toBe(0);

    expect(project.read(".config/engrenage.ts")).toContain(
      'visibility: "public"',
    );
  });

  test("asks no visibility of an other project", async () => {
    const project = createProject({
      "package.json": '{\n  "name": "project",\n  "type": "module"\n}\n',
    });

    const prompter = {
      ...prompts.createPrompter({ yes: true }),
      select: answerSelect("What kind of project is this?", "other"),
    };

    const select = vi.spyOn(prompter, "select");

    vi.spyOn(prompts, "createPrompter").mockReturnValue(prompter);

    await run("init", "--yes");

    expect(select).not.toHaveBeenCalledWith(
      visibilityQuestion,
      expect.anything(),
      expect.anything(),
    );

    expect(project.read(".config/engrenage.ts")).not.toContain("visibility");

    expect(JSON.parse(project.read("package.json"))).toMatchObject({
      private: true,
      license: "UNLICENSED",
    });
  });
});

test("defaults an app's build tool to vite and its source host to the browser", async () => {
  const project = createProject({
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
  const project = createProject({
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
  const project = createProject({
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

test("sets up no agent file without metalbrain, then ranks an empty library's operations role as invoking effectful", async () => {
  const project = createProject({
    "package.json": '{\n  "name": "@scope/library",\n  "type": "module"\n}\n',
  });

  vi.spyOn(prompts, "createPrompter").mockReturnValue({
    ...prompts.createPrompter({ yes: true }),
    multiselect: (message, values, initial = []) => {
      return toPromise(
        message === "Which coding agents do you use?"
          ? filter(values, (value) => value === "claude")
          : [...initial],
      );
    },
  });

  await run("init", "--yes");

  for (const file of ["AGENTS.md", ".claude", ".ai"]) {
    expect(existsSync(project.resolve(file))).toBe(false);
  }

  hostMetalbrain(project);

  loadConfig.refresh(project.root);

  const config = await loadConfig(project.root, {
    reporter: createTestReporter(),
  });

  await settleChanges(config, {
    check: false,
    failures: await runSync(config, { names: ["agents"] }),
  });

  const row = find(
    split(project.read(".claude/rules/project-map.md"), "\n"),
    (line) => {
      return startsWith(line, "| `operations`");
    },
  );

  expect(row).toContain("| evaluation confined, invocation effectful |");
});

test.each([".config/engrenage.ts", ".config/engrenage.config.ts"])(
  "says nothing of the place of a config held as %s",
  async (file) => {
    createProject({
      [file]: "export default { agents: { preferred: [] } };\n",
      "package.json": '{\n  "name": "project",\n  "type": "module"\n}\n',
    });

    await run("init", "--yes");

    expect(join(printed(), "\n")).not.toContain("is accepted where it is");
  },
);

test("does not generate agent setup without selected agents", async () => {
  const project = createProject({
    "package.json": '{"name":"project","type":"module"}',
    "engrenage.config.ts": "export default {};\n",
  });

  await run("init", "--yes");

  expect(project.read("engrenage.config.ts")).toBe("export default {};\n");

  for (const file of [
    "AGENTS.md",
    "CLAUDE.md",
    ".claude/settings.json",
    ".ai/backlog/index.yml",
    ".ai/scratchpad.md",
    ".claude/rules/backlog.md",
  ]) {
    expect(existsSync(project.resolve(file))).toBe(false);
  }

  expect(printed()).toContainEqual(
    expect.stringContaining("Add agents.preferred: []"),
  );
});

test("sets up the backlog guidance without installing coding rules", async () => {
  const input = 'export default { agents: { preferred: ["claude"] } };\n';

  const project = hostMetalbrain(
    createProject({
      "package.json": '{"name":"project","type":"module"}',
      "engrenage.config.ts": input,
    }),
  );

  await run("init", "--yes");

  expect(project.read("engrenage.config.ts")).toBe(input);

  expect(project.read(".ai/backlog/index.yml")).toContain("{}");

  expect(project.read(".claude/skills/curation/SKILL.md")).toContain(
    "# Curation",
  );

  expect(project.read(".ai/scratchpad.md")).toBe(
    `# Scratchpad\n\n<!-- scratchpad-placeholder -->\n\n${scratchpadPlaceholder}\n`,
  );

  expect(existsSync(project.resolve(".claude/rules/code-style.md"))).toBe(
    false,
  );
});

test("uses an interactive selection for this init without rewriting an existing config", async () => {
  const project = hostMetalbrain(
    createProject({
      "package.json": '{"name":"project","type":"module"}',
      "engrenage.config.ts": "export default {};\n",
    }),
  );

  const prompter = prompts.createPrompter({
    yes: true,
  });

  vi.spyOn(prompts, "createPrompter").mockReturnValue({
    ...prompter,
    multiselect(_message, values) {
      return toPromise([...values]);
    },
  });

  await run("init", "--yes");

  expect(project.read("engrenage.config.ts")).toBe("export default {};\n");

  expect(project.read("CLAUDE.md")).toBe("@AGENTS.md\n");

  expect(project.read(".claude/settings.json")).toContain(
    "metalbrain hook claude PreToolUse guardToolUse",
  );

  expect(printed()).toContainEqual(
    expect.stringContaining('Add agents.preferred: ["claude"]'),
  );
});

test("declining backlog setup leaves no backlog instructions or files", async () => {
  const project = hostMetalbrain(
    createProject({
      "package.json": '{"name":"project","type":"module"}',
      "engrenage.config.ts": 'export default { agents: { preferred: ["claude"] } };\n',
    }),
  );

  const confirm = vi.fn((message: string) => {
    return toPromise(!startsWith(message, "Set up the shared backlog"));
  });

  vi.spyOn(prompts, "createPrompter").mockReturnValue({
    ...prompts.createPrompter({ yes: true }),
    confirm,
  });

  await run("init");

  expect(confirm).toHaveBeenCalledWith(
    expect.stringContaining("Set up the shared backlog"),
    true,
  );

  expect(existsSync(project.resolve(".ai/backlog/index.yml"))).toBe(false);

  expect(existsSync(project.resolve(".claude/rules/backlog.md"))).toBe(false);

  expect(existsSync(project.resolve(".ai/scratchpad.md"))).toBe(false);

  expect(existsSync(project.resolve(".claude/skills/curation"))).toBe(false);

  expect(project.read("AGENTS.md")).not.toContain("## Backlog");

  expect(join(printed(), "\n")).not.toContain(
    "Instruction fragments reference",
  );
});

test("adds a scratchpad to an existing backlog setup", async () => {
  const project = hostMetalbrain(
    createProject({
      "package.json": '{"name":"project","type":"module"}',
      "engrenage.config.ts": 'export default { agents: { preferred: ["claude"] } };\n',
      "AGENTS.md": "# Agents\n\n<!-- @reference @auaust/metalbrain/sections/backlog.md -->\n<!-- @end -->\n",
      ".ai/backlog/index.yml": "{}\n",
      ".claude/rules/backlog.md": "<!-- @reference @auaust/metalbrain/rules/backlog.md -->\n<!-- @end -->\n",
    }),
  );

  await run("init", "--yes");

  expect(project.read(".ai/scratchpad.md")).toContain(
    "<!-- scratchpad-placeholder -->",
  );

  expect(project.read(".ai/backlog/index.yml")).toContain("{}");

  expect(project.read(".claude/skills/curation/SKILL.md")).toContain(
    "# Curation",
  );
});
