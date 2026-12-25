import { spawnSync } from "node:child_process";
import { join } from "node:path";

import { expect, test } from "vitest";

import { binaryTimeout } from "#tests/helpers/binaryTimeout.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { getExecutable } from "#tests/helpers/getExecutable.ts";
import { runExecutable } from "#tests/helpers/runExecutable.ts";
import { loadMetalbrain } from "#tools/metalbrain/package";

const declaration = '{"devDependencies":{"@auaust/metalbrain":"1.0.0"}}';

const installed = {
  "node_modules/@auaust/metalbrain/package.json": '{"name":"@auaust/metalbrain","type":"module","bin":{"metalbrain":"./bin/program.js"}}',
  "node_modules/@auaust/metalbrain/bin/program.js": `
    import { readFileSync } from "node:fs";

    console.log(JSON.stringify({ args: process.argv.slice(2), input: readFileSync(0, "utf-8") }));
    process.exitCode = 3;
  `,
};

test(
  "a project declaring metalbrain's package runs its program, from any directory",
  () => {
    const project = createTemporaryProject({
      ".git/HEAD": "",
      "package.json": declaration,
      "packages/site/package.json": "{}",
      "node_modules/other/package.json": declaration,
      ...installed,
    });

    for (const directory of [".", "packages/site", "node_modules/other"]) {
      const { status, stdout, stderr } = runExecutable(
        join(project.root, directory),
        ["metalbrain", "hook", "claude", "PreToolUse", "--flag=a b"],
        { tool_name: "Bash" },
      );

      expect(status, stderr).toBe(3);

      expect(JSON.parse(stdout)).toEqual({
        args: ["hook", "claude", "PreToolUse", "--flag=a b"],
        input: '{"tool_name":"Bash"}',
      });
    }
  },
  binaryTimeout * 3,
);

const repository = {
  name: "@auaust/metalbrain",
  type: "module",
  bin: { metalbrain: "./bin/metalbrain/executable.ts" },
  exports: { "./kinds/constants": "./own.js" },
};

const repositorySource = {
  ".git/HEAD": "",
  "bin/metalbrain/executable.ts": 'console.log("own source");',
  "own.js": 'export const origin = "own source";',
};

test(
  "the package's own repository runs the release it declares, not its source",
  async () => {
    const project = createTemporaryProject({
      ...repositorySource,
      ...installed,
      "package.json": JSON.stringify({
        ...repository,
        devDependencies: { "@auaust/metalbrain": "^1.0.0" },
      }),
      "node_modules/@auaust/metalbrain/package.json": JSON.stringify({
        ...repository,
        bin: { metalbrain: "./bin/program.js" },
        exports: { "./kinds/constants": "./release.js" },
      }),
      "node_modules/@auaust/metalbrain/release.js": 'export const origin = "release";',
    });

    const {
      stdout,
      stderr,
    } = runExecutable(project.root, ["metalbrain", "sync"], {});

    expect(JSON.parse(stdout), stderr).toMatchObject({ args: ["sync"] });

    expect(await loadMetalbrain(project.root, "kinds/constants")).toMatchObject(
      { origin: "release" },
    );
  },
  binaryTimeout,
);

test(
  "the package's own repository runs engrenage's copy while it declares none",
  () => {
    const project = createTemporaryProject({
      ...repositorySource,
      "package.json": JSON.stringify(repository),
    });

    const {
      status,
      stdout,
    } = runExecutable(project.root, ["metalbrain", "backlog", "add", "--help"]);

    expect(status).toBe(0);
    expect(stdout).toContain("Usage: metalbrain");
  },
  binaryTimeout,
);

test(
  "a run handed over loads no module of engrenage's copy",
  () => {
    const project = createTemporaryProject({
      ".git/HEAD": "",
      "package.json": declaration,
      ...installed,
      "trace.mjs": 'import { registerHooks } from "node:module";\nregisterHooks({ load(url, context, next) { process.stderr.write(`loaded ${url}\\n`); return next(url, context); } });\n',
    });

    const { stderr } = spawnSync(
      process.execPath,
      [
        "--import",
        project.resolve("trace.mjs"),
        getExecutable("metalbrain"),
        "sync",
      ],
      { cwd: project.root, encoding: "utf-8" },
    );

    expect(stderr).toContain("/bin/metalbrain/executable.ts");
    expect(stderr).toContain("@auaust/metalbrain/bin/program.js");
    expect(stderr).not.toContain("/src/metalbrain/");
    expect(stderr).not.toContain("/bin/metalbrain/index.ts");
  },
  binaryTimeout,
);

test(
  "a project whose dependency alone declares the package runs engrenage's copy",
  () => {
    const project = createTemporaryProject({
      ".git/HEAD": "",
      "package.json": '{"description":"@auaust/metalbrain"}',
      "node_modules/other/package.json": declaration,
      ...installed,
    });

    const { status, stdout } = runExecutable(
      project.resolve("node_modules/other"),
      ["metalbrain", "backlog", "add", "--help"],
    );

    expect(status).toBe(0);
    expect(stdout).toContain("Usage: metalbrain");
  },
  binaryTimeout,
);

test(
  "a package declared but not installed fails, naming the fix",
  () => {
    const project = createTemporaryProject({
      ".git/HEAD": "",
      "package.json": declaration,
    });

    const {
      status,
      output,
    } = runExecutable(project.root, ["metalbrain", "backlog", "list"]);

    expect(status).toBe(1);

    expect(output).toContain(
      "declares @auaust/metalbrain, which is not installed: run `pnpm install`",
    );
  },
  binaryTimeout,
);
