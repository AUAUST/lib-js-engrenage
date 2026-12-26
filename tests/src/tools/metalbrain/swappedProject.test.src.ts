import { appendFileSync, rmSync } from "node:fs";
import { join } from "node:path";

import { expect, test } from "vitest";

import { listReferences } from "@auaust/metalbrain/instructions";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { binaryTimeout } from "#tests/helpers/binaryTimeout.ts";
import { createHostedProject } from "#tests/helpers/createHostedProject.ts";
import { installMetalbrain } from "#tests/helpers/installMetalbrain.ts";
import { linkPackage } from "#tests/helpers/linkPackage.ts";
import { recordMetalbrainCalls } from "#tests/helpers/recordMetalbrainCalls.ts";
import { runExecutable } from "#tests/helpers/runExecutable.ts";
import { runGit } from "#tests/helpers/runGit.ts";
import { syncLefthookConfig } from "#tools/lefthook";
import {
  createAgentRulesStep,
  createAgentsStep,
  createBacklogStep,
  createClaudeSettingsStep,
  fillReferenceBlock,
  listAgentReferenceFiles,
  listLocalFilePatterns,
  loadAgentRuntimes,
  loadSyncSource,
} from "#tools/metalbrain";
import {
  createAgentFileCheck,
  createLintPlugin,
  reportSyncedAgentFiles,
  syncAgents,
} from "#tools/metalbrain/integration";
import { listPendingChanges } from "#workflows/gate/operations/listPendingChanges.ts";
import { listRelatedRecords } from "#workflows/gate/operations/listRelatedRecords.ts";
import { runMessageGate } from "#workflows/gate/operations/runMessageGate.ts";
import { createStepContext } from "#workflows/init/adapters/createStepContext.ts";
import { createPrompter } from "#workflows/init/operations/createPrompter.ts";

const manifest = JSON.stringify({
  name: "@acme/fixture",
  type: "module",
  repository: "github:acme/fixture",
  devDependencies: { "@auaust/metalbrain": "*" },
});

const rule = ".claude/rules/debt.md";
const settings = ".claude/settings.json";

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

function linkMetalbrain({ resolve }: ReturnType<typeof createProject>) {
  linkPackage("@auaust/metalbrain", resolve("node_modules/@auaust/metalbrain"));
}

function run(root: string, ...command: Parameters<typeof runExecutable>[1]) {
  const { status, output } = runExecutable(root, command);

  expect(status, output).toBe(0);
}

test(
  "sync fills the agent files from the declared package and leaves them settled",
  { timeout: binaryTimeout * 3 },
  () => {
    const project = createProject({
      [rule]: "<!-- @reference @auaust/metalbrain/rules/debt.md -->\n<!-- @end -->\n",
      "CLAUDE.md": "@AGENTS.md\n",
    });

    const text = join(
      installMetalbrain(project.root),
      "data/metalbrain/rules/debt.md",
    );

    appendFileSync(text, "\nOnly the package's.\n");

    run(project.root, "engrenage", "sync", "--claude-settings");

    expect(project.read(rule)).toContain("Only the package's.");

    expect(project.read(settings)).toContain(
      "metalbrain hook claude PreToolUse",
    );

    run(project.root, "engrenage", "sync", "--check");
  },
);

test.each([
  {
    visibility: "public",
    declared: true,
    refused: true,
  },
  {
    visibility: "private",
    declared: true,
    refused: false,
  },
  {
    visibility: "public",
    declared: false,
    refused: false,
  },
])(
  "commit messages naming a private repository, package declared: $declared, in a $visibility one, are refused: $refused",
  { timeout: binaryTimeout },
  async ({ visibility, declared, refused }) => {
    const project = createProject({
      ".config/engrenage.mjs": `export default { github: { repositories: {
        fixture: { repository: "acme/fixture", visibility: "${visibility}" },
        secret: { repository: "acme/secret", visibility: "private" },
      } } };`,
      "COMMIT_EDITMSG": "fix: thing\n\nTowards secret.4\n",
      ...(!declared && {
        "package.json": manifest.replace("@auaust/metalbrain", "other"),
      }),
    });

    linkMetalbrain(project);

    const {
      failures,
    } = await runMessageGate(project.resolve("COMMIT_EDITMSG"), {
      audience: "agents",
      config: await loadConfig(project.root),
    });

    expect(project.read("COMMIT_EDITMSG")).toContain("Towards acme/secret#4");

    expect(failures).toEqual(
      refused
        ? [
            {
              step: "commit message",
              output: expect.stringMatching(
                /`acme\/secret#4`, not stated public, while acme\/fixture is/u,
              ),
            },
          ]
        : [],
    );
  },
);

test(
  "sync, the gate, the lint pack, Git hooks and init call the declared package",
  { timeout: binaryTimeout },
  async () => {
    const project = createProject({
      "CLAUDE.md": "@AGENTS.md\n",
      ".claude/rules/planning-sheet.md": "",
    });

    const calls = await recordMetalbrainCalls(installMetalbrain(project.root));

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
    ] as const) {
      const project = createProject(files);

      linkMetalbrain(project);

      const config = await loadConfig(project.root);

      const attempt = loadSyncSource(config);

      await expect(attempt).rejects.toThrow(message);
    }

    const unconfigured = createProject();

    rmSync(unconfigured.resolve(".config/metalbrain.mjs"));

    linkMetalbrain(unconfigured);

    await expect(
      loadSyncSource(await loadConfig(unconfigured.root)),
    ).rejects.toThrow(
      "holds no .config/metalbrain.ts: create it, default-exporting `defineMetalbrainConfig.at(import.meta.url)()`",
    );
  },
);

const cursorPackage = {
  "node_modules/@auaust/metalbrain/package.json": '{"name":"@auaust/metalbrain","type":"module","exports":{"./commands/constants":"./constants.js"}}',
  "node_modules/@auaust/metalbrain/constants.js": 'export const ownAgents = [{ name: "cursor", variables: { shell: "CURSOR_AGENT" } }];',
};

test("`agents.preferred` takes an agent the declared package alone states, and refuses one none does", async () => {
  async function loadPreferring(name: string) {
    const project = createProject({
      ".config/engrenage.mjs": `export default { agents: { preferred: ["${name}"] } };\n`,
      "lefthook.yml": "",
      ...cursorPackage,
    });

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
