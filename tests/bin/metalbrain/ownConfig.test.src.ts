import { spawnSync } from "node:child_process";
import { join } from "node:path";

import { expect, test } from "vitest";

import { createCommandHost, createConfigProvider } from "#metalbrain/commands";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { binaryTimeout } from "#tests/helpers/binaryTimeout.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { getExecutable } from "#tests/helpers/getExecutable.ts";
import { createSourceProvider } from "#tools/metalbrain/adapters/createSourceProvider.ts";

function run(cwd: string, ...args: readonly string[]) {
  return spawnSync(process.execPath, [getExecutable("metalbrain"), ...args], {
    cwd,
    encoding: "utf-8",
  });
}

function createOwnProject(options: string) {
  return createTemporaryProject({
    ".git/HEAD": "",
    ".config/metalbrain.mjs": `export default ${options};\n`,
    ".ai/backlog/.gitkeep": "",
  });
}

function createHost() {
  return createCommandHost(
    createConfigProvider({
      loadFallback() {
        return Promise.resolve(createSourceProvider({ checkStop: () => {} }));
      },
      getReporter: createTestReporter,
    }),
    createTestReporter,
  );
}

test(
  "a command writes through the config's `format` and reports each file",
  { timeout: binaryTimeout },
  () => {
    const project = createOwnProject(
      "{ host: { format: (content, file) => `# formatted ${file}\\n${content}` } }",
    );

    const result = run(
      project.root,
      "backlog",
      "create",
      "--category",
      "tooling",
      "--purpose",
      "Tools of the project",
    );

    expect(result.status, result.stdout + result.stderr).toBe(0);
    expect(result.stdout).toContain("created: .ai/backlog/tooling.yml");
    expect(result.stderr).not.toContain("engrenage");

    expect(project.read(".ai/backlog/tooling.yml")).toMatch(
      /^# formatted \.ai\/backlog\/tooling\.yml\n/u,
    );
  },
);

test(
  "commands fail naming what the config lacks, whose help an invalid one leaves",
  { timeout: binaryTimeout },
  () => {
    const project = createOwnProject("{}");

    const debt = run(project.root, "debt");

    expect(debt.status).not.toBe(0);
    expect(debt.stdout + debt.stderr).toContain("`host.listComments`");

    const hints = run(project.root, "agents", "hints");

    expect(hints.status).not.toBe(0);
    expect(hints.stdout + hints.stderr).toContain("`renderInstructions`");

    const invalid = createOwnProject('{ host: { format: "prettier" } }');

    expect(run(invalid.root, "backlog", "list").status).not.toBe(0);
    expect(run(invalid.root, "backlog", "add", "--help").status).toBe(0);
  },
);

test("a project named by its directory runs on its own config, whichever that is", async () => {
  const own = createOwnProject("{ outputLimit: 11 }");

  const hosted = createTemporaryProject({
    "package.json": '{"type":"module"}',
    "engrenage.config.ts": "export default { agents: { outputLimit: 12 } };",
  });

  const host = createHost();

  const ownProject = await host.loadProject(join(own.root, ".ai"));

  const hostedProject = await host.loadProject(hosted.root);

  expect(await ownProject.loadOutputLimit()).toBe(11);
  expect(await hostedProject.loadOutputLimit()).toBe(12);
});

test("states planning's instructions, repositories and sheet from its options", async () => {
  const on = await createHost().loadProject(
    createOwnProject(
      '{ preferred: ["claude"], github: { planning: true, repository: "acme/site", repositories: { tools: "acme/tools" } } }',
    ).root,
  );

  const { instructions, renderer } = await on.loadInstructionInputs();

  expect(instructions).toBeDefined();

  const sheet = await renderer.render(
    "<!-- @planning-sheet -->\n<!-- @end -->",
    "note.md",
  );

  expect(sheet).toContain("acme/site");
  expect(sheet).toContain("acme/tools");

  const off = await createHost().loadProject(createOwnProject("{}").root);

  await expect(off.loadInstructionInputs()).resolves.toBeDefined();

  await expect(
    createHost().loadProject(createOwnProject('{ preferred: ["other"] }').root),
  ).rejects.toThrow("`preferred` in `.config/metalbrain.mjs` lists other");
});
