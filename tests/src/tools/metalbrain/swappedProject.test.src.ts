import { globSync, rmSync } from "node:fs";

import { expect, test } from "vitest";

import { keys, record } from "@auaust/toolkit/object";

import { listReferences } from "#metalbrain/instructions";
import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { binaryTimeout } from "#tests/helpers/binaryTimeout.ts";
import { createHostedProject } from "#tests/helpers/createHostedProject.ts";
import { installMetalbrainStub } from "#tests/helpers/installMetalbrainStub.ts";
import { runExecutable } from "#tests/helpers/runExecutable.ts";
import { runGit } from "#tests/helpers/runGit.ts";
import { syncLefthookConfig } from "#tools/lefthook";
import {
  createAgentFileCheck,
  createAgentRulesStep,
  createAgentsStep,
  createBacklogStep,
  createClaudeSettingsStep,
  createLintPlugin,
  createReferenceContext,
  fillReferenceBlock,
  listAgentReferenceFiles,
  listLocalFilePatterns,
  loadAgentRuntimes,
  loadSyncSource,
  renameCopyReferences,
  reportSyncedAgentFiles,
  syncAgents,
} from "#tools/metalbrain";
import { listPendingChanges } from "#workflows/gate/operations/listPendingChanges.ts";
import { listRelatedRecords } from "#workflows/gate/operations/listRelatedRecords.ts";
import { createStepContext } from "#workflows/init/adapters/createStepContext.ts";
import { createPrompter } from "#workflows/init/operations/createPrompter.ts";

const manifest = JSON.stringify({
  name: "@acme/fixture",
  type: "module",
  repository: "github:acme/fixture",
  devDependencies: { "@auaust/metalbrain": "1.0.0" },
});

const rule = ".claude/rules/debt.md";
const settings = ".claude/settings.json";

const copyImports = `export * from "@auaust/engrenage/future/metalbrain/debt/constants";
export * from "@auaust/engrenage/metalbrain";
export * from "@auaust/engrenage/metalbrain/claude";
`;

const renamedImports = `export * from "@auaust/metalbrain/debt/constants";
export * from "@auaust/engrenage/metalbrain";
export * from "@auaust/engrenage/metalbrain/claude";
`;

const preferring = 'export default { agents: { preferred: ["claude"] } };\n';

function createProject(files: Readonly<Record<string, string>> = {}) {
  return createHostedProject({
    "package.json": manifest,
    ".gitignore": "node_modules\n",
    ".config/engrenage.mjs": preferring,
    "AGENTS.md": "# Fixture\n",
    ...files,
  });
}

test(
  "sync, the gate, the lint pack, Git hooks and init call the declared package",
  { timeout: binaryTimeout },
  async () => {
    const project = createProject({
      "CLAUDE.md": "@AGENTS.md\n",
      ".claude/rules/planning-sheet.md": "",
    });

    const calls = await installMetalbrainStub(project.root);

    const config = await loadConfig(project.root, {
      reporter: createTestReporter(),
    });

    await syncAgents(config);

    await createAgentFileCheck("records")(config, {});

    await reportSyncedAgentFiles({ config, targets: ["agents"] });

    await listAgentReferenceFiles(config);

    await fillReferenceBlock({
      args: ["@auaust/engrenage/metalbrain/sections/environment.md"],
      file: "AGENTS.md",
      config,
    });

    await listLocalFilePatterns(config);

    await createReferenceContext(project.root, () => config);

    await createLintPlugin(config);

    const [claude] = await loadAgentRuntimes(config);

    expect(claude?.name).toBe("claude");

    runGit(project.root, "add", "AGENTS.md");

    await listRelatedRecords(config, { subject: "feat: entry", body: [] });

    const tree = runGit(project.root, "write-tree").trim();

    const identity = {
      head: tree,
      committable: tree,
      checked: tree,
    };

    await listPendingChanges(
      config,
      [
        {
          mode: "worktree",
          identity,
          warnings: [],
        },
      ],
      identity,
      {
        files: [],
        removed: [],
      },
    );

    const context = await createStepContext({
      config: await loadConfig(project.root),
      prompter: createPrompter({ yes: true }),
    });

    for (const step of [
      createAgentsStep(),
      createAgentRulesStep(),
      createClaudeSettingsStep(),
      createBacklogStep(),
    ]) {
      await step.isMissing(context);

      await step.plan(context);
    }

    const { filesystem } = context;

    const references: string[] = [];

    for (const file of await filesystem.glob([
      "AGENTS.md",
      ".claude/**/*.md",
    ])) {
      references.push(...listReferences((await filesystem.read(file)) ?? ""));
    }

    expect(references).toEqual(
      expect.arrayContaining([
        "@auaust/metalbrain/sections/backlog.md",
        "@auaust/metalbrain/rules/backlog.md",
        "@auaust/metalbrain/skills/curation.md",
        "@auaust/metalbrain/shared/request-analysis.md",
        "@auaust/engrenage/metalbrain/sections/environment.md",
      ]),
    );

    expect(references.join("\n")).not.toContain(
      "@auaust/metalbrain/metalbrain/",
    );

    expect([...calls]).toEqual(
      expect.arrayContaining([
        "commands:loadHostedSource",
        "commands:writeAgentFiles",
        "commands:checkAgentFiles",
        "commands:createReferenceContext",
        "commands:isProjectFile",
        "commands:loadInstructionInputs",
        "commands/constants",
        "instructions:bindAgentFillers",
        "instructions:listReferenceFiles",
        "instructions:installAgentsFile",
        "instructions:addAgentRules",
        "runtimes:createReferenceFiller",
        "runtimes:addAgentSkills",
        "records:findSimilarRecords",
        "records:writeRecordIndex",
        "kinds",
        "kinds/constants",
        "lint",
        "planning",
      ]),
    );
  },
);

test(
  "a whole swap syncs the agent files, keeping records, committed state and Claude's hooks",
  { timeout: binaryTimeout * 8 },
  async () => {
    const project = createProject({
      "package.json": JSON.stringify({
        name: "@acme/fixture",
        type: "module",
        repository: "github:acme/fixture",
      }),
      [rule]: "<!-- @reference @auaust/engrenage/metalbrain/rules/debt.md -->\n<!-- @end -->\n",
      "AGENTS.md": "<!-- @reference @auaust/engrenage/metalbrain/sections/environment.md -->\n\n<!-- @end -->\n",
      "CLAUDE.md": "@AGENTS.md\n",
      "src/index.ts": copyImports,
    });

    const { root } = project;

    function run(...command: Parameters<typeof runExecutable>[1]) {
      const { status, output } = runExecutable(root, command);

      expect(status, output).toBe(0);
    }

    function readKept() {
      const files = [
        settings,
        ...globSync([".ai/**/*.yml", ".config/metalbrain/**/*.json"], {
          cwd: root,
        }),
      ];

      return record(
        files.map((file) => {
          return [file, project.read(file)];
        }),
      );
    }

    run("engrenage", "sync", "--claude-settings");

    run(
      "metalbrain",
      "friction",
      "add",
      "--subject",
      "a tool",
      "--tried",
      "ran it",
      "--stopped",
      "it failed",
    );

    run("engrenage", "sync");

    const kept = readKept();

    expect(keys(kept).toSorted()).toEqual([
      ".ai/friction.yml",
      settings,
      ".config/metalbrain/word-caps.json",
    ]);

    expect(kept[settings]).toContain("metalbrain hook claude PreToolUse");

    await installMetalbrainStub(root);

    const text = "node_modules/@auaust/metalbrain/texts/rules/debt.md";

    project.write(text, `${project.read(text)}\nOnly the package's.\n`);

    project.write("package.json", manifest);

    const refused = runExecutable(root, ["engrenage", "sync"]);

    expect(refused.status).toBe(1);
    expect(refused.output).toContain("run `engrenage metalbrain:rename`");

    run("engrenage", "metalbrain:rename");

    expect(project.read("src/index.ts")).toBe(renamedImports);

    expect(project.read("AGENTS.md")).toContain(
      "@auaust/engrenage/metalbrain/sections/environment.md",
    );

    const { output } = runExecutable(root, ["engrenage", "metalbrain:rename"]);

    expect(output).toContain("All good!");

    run("engrenage", "sync");

    expect(project.read(rule)).toContain("Only the package's.");

    run("engrenage", "sync", "--check");

    expect(readKept()).toEqual(kept);
  },
);

test(
  "a half-done swap fails, naming what is left",
  { timeout: binaryTimeout },
  async () => {
    const uninstalled = createProject();

    await expect(
      loadSyncSource(await loadConfig(uninstalled.root)),
    ).rejects.toThrow("is not installed: run `pnpm install`");

    for (const [files, message] of [
      [
        {
          ".config/engrenage.mjs": 'export default { agents: { preferred: ["claude"], compass: "Old." } };\n',
        },
        "`agents.compass`, now `compass`",
      ],
      [
        {
          "AGENTS.md": "<!-- @reference @auaust/engrenage/metalbrain/sections/environment.md -->\n\n<!-- @end -->\n\n<!-- @reference @auaust/engrenage/metalbrain/sections/backlog.md -->\n\n<!-- @end -->\n",
        },
        "to rename each: AGENTS.md: `@auaust/engrenage/metalbrain/sections/backlog.md`, now `@auaust/metalbrain/sections/backlog.md`",
      ],
    ] as const) {
      const project = createProject(files);

      await installMetalbrainStub(project.root);

      const config = await loadConfig(project.root);

      const attempt = loadSyncSource(config);

      await expect(attempt).rejects.toThrow(message);

      await expect(attempt).rejects.not.toThrow("sections/environment.md");
    }

    const unconfigured = createProject();

    rmSync(unconfigured.resolve(".config/metalbrain.mjs"));

    await installMetalbrainStub(unconfigured.root);

    await expect(
      loadSyncSource(await loadConfig(unconfigured.root)),
    ).rejects.toThrow(
      "holds no .config/metalbrain.ts: create it, default-exporting `defineMetalbrainConfig.at(import.meta.url)()`",
    );
  },
);

test("`agents.preferred` takes an agent the declared package alone states, and refuses one none does", async () => {
  async function loadPreferring(name: string) {
    const project = createProject({
      ".config/engrenage.mjs": `export default { agents: { preferred: ["${name}"] } };\n`,
      "lefthook.yml": "",
    });

    await installMetalbrainStub(project.root, [
      {
        name: "cursor",
        variables: { shell: "CURSOR_AGENT" },
      },
    ]);

    return { project, config: await loadConfig(project.root) };
  }

  const { project, config } = await loadPreferring("cursor");

  await syncLefthookConfig(config);

  await config.context.filesystem.flush();

  expect(project.read("lefthook.yml")).toContain('test -n "$CURSOR_AGENT"');

  const misspelt = await loadPreferring("cursr");

  await expect(misspelt.config.resolve("agents")).rejects.toThrow(
    "agents.preferred lists cursr, which no active agent runtime contributes; active runtimes: claude, cursor",
  );
});

test("renaming in engrenage's own project leaves the imports and paths of its copy", async () => {
  const paths = '{ "paths": { "@auaust/engrenage/future/metalbrain/debt": ["./src/debt.ts"] } }\n';

  const project = createProject({
    "package.json": manifest.replace("@acme/fixture", "@auaust/engrenage"),
    [rule]: "<!-- @reference @auaust/engrenage/metalbrain/rules/debt.md -->\n<!-- @end -->\n",
    "tests/copy.ts": copyImports,
    "tsconfig.json": paths,
  });

  await installMetalbrainStub(project.root);

  const config = await loadConfig(project.root);

  await renameCopyReferences(config);

  await config.context.filesystem.flush();

  expect(project.read("tests/copy.ts")).toBe(copyImports);
  expect(project.read("tsconfig.json")).toBe(paths);

  expect(project.read(rule)).toContain(
    "@reference @auaust/metalbrain/rules/debt.md",
  );
});

test("renaming fails in a project not declaring the package", async () => {
  const project = createProject({
    "package.json": '{"name":"@acme/fixture","type":"module"}',
  });

  await expect(
    renameCopyReferences(await loadConfig(project.root)),
  ).rejects.toThrow("does not declare @auaust/metalbrain");
});

test(
  "sync and the gate fail on a package declared but not installed",
  { timeout: binaryTimeout * 2 },
  () => {
    const project = createProject();

    for (const command of [
      ["sync", "--check"],
      ["gate", "--worktree"],
    ]) {
      const {
        status,
        output,
      } = runExecutable(project.root, ["engrenage", ...command]);

      expect(status).toBe(1);
      expect(output).toContain("is not installed: run `pnpm install`");
    }
  },
);

test("an inline extension stating agent instructions is refused, with or without the package", async () => {
  const inline = `export default { extensions: [{ name: "@acme/inline", root: new URL("..", import.meta.url), contributes: { "agents.instructions": [{ kind: "rule", name: "own", category: "coding-style" }] } }], agents: { preferred: ["claude"] } };\n`;

  const project = createProject({
    "package.json": '{"name":"@acme/fixture","type":"module"}',
    ".config/engrenage.mjs": inline,
  });

  await expect(loadSyncSource(await loadConfig(project.root))).rejects.toThrow(
    /engrenage\.mjs states the extension "@acme\/inline" inline .* exporting `\.\/agents`/u,
  );
});
