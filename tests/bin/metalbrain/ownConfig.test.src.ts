import { spawnSync } from "node:child_process";
import { join } from "node:path";

import { expect, test, vi } from "vitest";

import {
  createClaudeHost,
  createCommandHost,
  createConfigProvider,
} from "#metalbrain/commands";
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

function runShellGuard(cwd: string, command: string) {
  return spawnSync(
    process.execPath,
    [
      getExecutable("metalbrain"),
      "hook",
      "claude",
      "PreToolUse",
      "guardToolUse",
    ],
    {
      cwd,
      encoding: "utf-8",
      input: JSON.stringify({
        cwd,
        tool_name: "Bash",
        tool_input: { command },
      }),
    },
  );
}

function createOwnProject(options: string) {
  return createTemporaryProject({
    ".git/HEAD": "",
    ".config/metalbrain.mjs": `export default ${options};\n`,
    ".ai/backlog/.gitkeep": "",
  });
}

function createProvider() {
  return createConfigProvider({
    loadFallback() {
      return Promise.resolve(createSourceProvider({ checkStop: () => {} }));
    },
    getReporter: createTestReporter,
  });
}

function createHost() {
  return createCommandHost(createProvider(), createTestReporter);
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
    expect(debt.stdout + debt.stderr).not.toContain("engrenage config");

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

test("a project named by its directory reports where asked", async () => {
  const { root } = createOwnProject("{}");

  const provider = createProvider();

  await provider.load(root);

  const reporter = createTestReporter();
  const log = vi.spyOn(reporter, "log");

  const source = await provider.load(root, { reporter });

  await source.filesystem.write("note.md", "Note\n");

  await source.settleWrites();

  expect(log).toHaveBeenCalledOnce();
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

test("errors name the options where metalbrain's config states them", async () => {
  const project = await createHost().loadProject(createOwnProject("{}").root);

  const { repositoryOption } = await project.loadPlanning();

  const { lastingOption } = await project.loadCitations();

  expect(repositoryOption).toBe(
    "`github.repository` in `.config/metalbrain.mjs`",
  );

  expect(lastingOption).toBe("`citations.lasting` in `.config/metalbrain.mjs`");
});

test(
  "a shell command run in a dependency meets the project's guards, no other option computed",
  { timeout: binaryTimeout },
  () => {
    const { root } = createTemporaryProject({
      ".git/HEAD": "",
      ".config/metalbrain.mjs": `
        export default {
          outputLimit: () => { throw new Error("computed"); },
          github: () => { throw new Error("computed"); },
          host: { findGateBypass: () => "the project's guard" },
        };
      `,
      "node_modules/dependency/.config/metalbrain.mjs": "export default { host: {} };",
    });

    const denied = runShellGuard(
      join(root, "node_modules/dependency"),
      "git status",
    );

    expect(denied.status, denied.stderr).toBe(0);
    expect(denied.stdout).toContain('"permissionDecision":"deny"');
    expect(denied.stdout).toContain("the project's guard");

    const unguarded = runShellGuard(
      createOwnProject("{}").root,
      "git commit --no-verify -m x",
    );

    expect(unguarded.status, unguarded.stderr).toBe(0);
    expect(unguarded.stdout).toBe("");
  },
);

test(
  "a hook reports a config failing to load and lets its agent go on",
  { timeout: binaryTimeout },
  () => {
    const { root } = createTemporaryProject({
      ".git/HEAD": "",
      ".config/metalbrain.mjs": 'throw new Error("broken config");',
    });

    const result = runShellGuard(root, "ls");

    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout).toContain("systemMessage");
    expect(result.stdout).toContain("broken config");
    expect(result.stdout).not.toContain("permissionDecision");
  },
);

test("a hook's references resolve to the stated repository, at the config's root alone", async () => {
  const { root } = createOwnProject('{ github: { repository: "acme/site" } }');

  const host = createClaudeHost(createProvider());

  expect(await (await host.loadReferences(root)).repository()).toBe(
    "acme/site",
  );

  expect(
    await (await host.loadReferences(join(root, ".ai"))).repository(),
  ).toBeUndefined();
});
