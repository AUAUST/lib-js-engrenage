import { describe, expect, test } from "vitest";

import { join, map } from "@auaust/toolkit/array";
import { entries } from "@auaust/toolkit/object";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createGateRepository } from "#tests/helpers/createGateRepository.ts";
import { measuredTimeout } from "#tests/helpers/measuredTimeout.ts";
import { checkReadStatements } from "#workflows/gate/operations/checkReadStatements.ts";
import { listFileReaders } from "#workflows/gate/operations/listFileReaders.ts";
import { runGate } from "#workflows/gate/operations/runGate.ts";

async function loadStatements(
  statements: Readonly<
    Record<
      string,
      { glob: string; readBy: string[]; formatted?: false; linted?: false }
    >
  >,
) {
  const { project } = await createGateRepository();

  const files = map(entries(statements), ([name, { glob, ...flags }]) => {
    return `${JSON.stringify(name)}: { ...${JSON.stringify(flags)}, locate: () => ({ globs: [${JSON.stringify(glob)}] }) }`;
  });

  project.write(
    "engrenage.config.ts",
    `export default {
  git: { local: { files: ["local.md", "generated.txt"] } },
  agents: { gate: { commands: ["echo run"] } },
  generators: { text: { command: "true", inputs: ["input.txt"], outputs: ["generated.txt"] } },
  extensions: [{ name: "fixture", owns: { files: { ${join(files, ", ")} } } }],
};
`,
  );

  loadConfig.refresh(project.root);

  return { project, config: await loadConfig(project.root) };
}

describe("readBy", { timeout: measuredTimeout({ secondsAlone: 4 }) }, () => {
  test("adds statements up, leaving every step to unstated files and inactive readers", async () => {
    const { project, config } = await loadStatements({
      docs: {
        glob: "docs/**",
        readBy: ["prettier"],
      },
      guides: {
        glob: "docs/guides/**",
        readBy: ["echo run"],
      },
      unread: {
        glob: "unread/**",
        readBy: [],
        formatted: false,
      },
      python: {
        glob: "python/**",
        readBy: ["pytest"],
      },
    });

    project.write("local.md", "# Local\n");

    const readers = await listFileReaders(config, [
      "docs/a.md",
      "docs/guides/a.md",
      "unread/a.md",
      "python/a.md",
      "src/index.ts",
      "local.md",
    ]);

    expect(readers).toEqual(
      new Map([
        ["docs/a.md", new Set(["prettier"])],
        ["docs/guides/a.md", new Set(["prettier", "echo run"])],
        ["unread/a.md", new Set()],
        ["local.md", new Set()],
      ]),
    );
  });

  test("leaves every step to a generated file Git ignores", async () => {
    const { project, config } = await loadStatements({});

    project.write(".gitignore", "node_modules\ngenerated.txt\n");
    project.write("generated.txt", "text\n");

    expect(await listFileReaders(config, ["generated.txt"])).toEqual(new Map());
  });

  test.for(["worktree", "all"] as const)(
    "fails the %s gate over an unknown step",
    async (mode) => {
      const { config } = await loadStatements({
        docs: { glob: "docs/**", readBy: ["prettier", "pretier"] },
      });

      await expect(runGate(config, { mode })).rejects.toThrow(
        'File resource "docs" of fixture, located at docs/**, is stated as read by no gate step: pretier',
      );
    },
  );

  const unread = {
    readBy: [],
    formatted: false,
    linted: false,
  } as const;

  function conflicting(readBy: string[] = []) {
    return {
      input: {
        ...unread,
        glob: "input.txt",
        readBy,
      },
      output: {
        ...unread,
        glob: "generated.txt",
        readBy,
      },
      code: {
        ...unread,
        glob: "src/*.ts",
        readBy,
      },
      text: {
        glob: "docs/*.md",
        readBy,
      },
      quiet: {
        ...unread,
        glob: "quiet/**",
        readBy,
      },
    };
  }

  const reported = [
    `generators (generator "text") takes these files of "input" of fixture:\ninput.txt\n`,
    `generators (generator "text") takes these files of "output" of fixture:\ngenerated.txt\n`,
    `prettier (formatting) takes these files of "text" of fixture:\ndocs/a.md\n`,
    `typecheck (environment "src") takes these files of "code" of fixture:\nsrc/index.ts\n`,
    `batiment map --check (environment "src") takes these files of "code" of fixture:\nsrc/index.ts\n`,
  ];

  function writeStated(project: { write(file: string, text: string): void }) {
    project.write("input.txt", "text\n");
    project.write("generated.txt", "text\n");
    project.write("docs/a.md", "# A\n");
    project.write("docs/ignored.md", "# Ignored\n");
    project.write("quiet/a.md", "# Quiet\n");
    project.write(".prettierignore", "/docs/ignored.md\n");
  }

  test("reports each step taking a stated file, and gives it every step", async () => {
    const { project, config } = await loadStatements(conflicting());

    writeStated(project);

    const [entry, ...others] = await checkReadStatements(config);

    expect(others).toEqual([]);

    for (const report of reported) {
      expect(`${entry?.output}\n`).toContain(report);
    }

    expect(entry?.output).not.toMatch(/ignored\.md|quiet/u);

    expect(
      await listFileReaders(config, [
        "input.txt",
        "src/index.ts",
        "docs/a.md",
        "quiet/a.md",
      ]),
    ).toEqual(new Map([["quiet/a.md", new Set()]]));
  });

  test("reports no step the statement names", async () => {
    const { project, config } = await loadStatements(
      conflicting([
        "generators",
        "prettier",
        "typecheck",
        "batiment map --check",
      ]),
    );

    writeStated(project);

    expect(await checkReadStatements(config)).toEqual([]);
  });

  test("warns in the worktree gate and fails the full one", async () => {
    const { project, config } = await loadStatements({
      text: { glob: "docs/*.md", readBy: [] },
    });

    project.write("docs/a.md", "# A\n");

    const conflict = {
      step: "read statements",
      output: expect.stringContaining("docs/a.md") as string,
    };

    const worktree = await runGate(config, { mode: "worktree" });

    expect(worktree.warnings).toContainEqual(conflict);
    expect(worktree.failures).not.toContainEqual(conflict);

    const all = await runGate(config, { mode: "all" });

    expect(all.failures).toContainEqual(conflict);
  });

  test("reports linting and tests taking stated files, but no linting of a resource stated as not linted", async () => {
    const { project } = await createGateRepository(
      [],
      ["prettier", "typescript", "eslint", "vitest"],
    );

    project.write(
      "engrenage.config.ts",
      `export default {
  workspaces: { globs: { app: { name: "@scope/app", tests: { suffix: ".spec" } } } },
  extensions: [{ name: "fixture", owns: { files: {
    linted: { readBy: [], formatted: false, locate: () => ({ file: "reference/a.js" }) },
    tested: { readBy: [], formatted: false, linted: false, locate: () => ({ globs: ["src/*.test.ts", "reference/*.test.*", "app/tests/*"] }) },
  } } }],
};
`,
    );

    project.write("app/package.json", '{ "name": "@scope/app" }\n');
    project.write("app/.workspace.json", "{}\n");
    project.write("app/tests/a.spec.ts", "export {};\n");
    project.write("app/tests/b.test.ts", "export {};\n");
    project.write("reference/a.js", "export {};\n");
    project.write("src/index.test.ts", "export {};\n");
    project.write("reference/b.test.dist.mjs", "export {};\n");
    project.write("reference/c.test.css", "a {}\n");

    loadConfig.refresh(project.root);

    const [entry] = await checkReadStatements(await loadConfig(project.root));

    expect(`${entry?.output}\n`).toContain(
      `eslint (linting) takes these files of "linted" of fixture:\nreference/a.js\n`,
    );

    expect(`${entry?.output}\n`).toContain(
      `vitest (tests) takes these files of "tested" of fixture:\napp/tests/a.spec.ts\nreference/b.test.dist.mjs\nsrc/index.test.ts\n`,
    );

    expect(entry?.output).not.toContain(
      'eslint (linting) takes these files of "tested"',
    );
  });

  test("finds no fault in engrenage's own statements", async () => {
    const { project } = await createGateRepository(
      [],
      ["prettier", "typescript", "eslint", "vitest", "@auaust/metalbrain"],
    );

    project.write(".ai/friction.yml", "[]\n");

    const config = await loadConfig(project.root);

    const resources = await config.resolve("resources");

    expect(resources.list({ readBy: true })).not.toEqual([]);
    expect(await checkReadStatements(config)).toEqual([]);
  });
});
