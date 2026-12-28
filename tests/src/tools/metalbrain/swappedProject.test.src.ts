import { appendFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { expect, test } from "vitest";

import { filter, map } from "@auaust/toolkit/array";
import { startsWith, trim } from "@auaust/toolkit/string";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { runSync } from "#project/sync";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createHostedProject } from "#tests/helpers/createHostedProject.ts";
import { createInitContext } from "#tests/helpers/createInitContext.ts";
import { installMetalbrain } from "#tests/helpers/installMetalbrain.ts";
import { linkPackage } from "#tests/helpers/linkPackage.ts";
import { measuredTimeout } from "#tests/helpers/measuredTimeout.ts";
import { recordMetalbrainCalls } from "#tests/helpers/recordMetalbrainCalls.ts";
import { runExecutable } from "#tests/helpers/runExecutable.ts";
import { runGit } from "#tests/helpers/runGit.ts";
import { syncLefthookConfig } from "#tools/lefthook";
import {
  createAgentSetupStep,
  fillReferenceBlock,
  listAgentReferenceFiles,
  listLocalFilePatterns,
  loadAgentRuntimes,
} from "#tools/metalbrain";
import { loadHostedProject } from "#tools/metalbrain/adapters/loadHostedProject.ts";
import {
  checkAgentFiles,
  createLintPlugin,
  reportSyncedAgentFiles,
  syncAgents,
} from "#tools/metalbrain/integration";
import { listPendingChanges } from "#workflows/gate/operations/listPendingChanges.ts";
import { listRelatedRecords } from "#workflows/gate/operations/listRelatedRecords.ts";
import { runMessageGate } from "#workflows/gate/operations/runMessageGate.ts";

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
  { timeout: measuredTimeout({ secondsAlone: 5.4 }) },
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

test("sync writes a part of the agent files only a later metalbrain has", async () => {
  const project = createProject();

  const entry = join(installMetalbrain(project.root), "dist/hosting/v1.mjs");

  renameSync(entry, join(dirname(entry), "release.mjs"));

  writeFileSync(
    entry,
    `import { openProject as open, syncProject as sync } from "./release.mjs";

export * from "./release.mjs";

const parts = ["generated-rules", "instructions", "references", "settings", "later"];

let filesystem;

export function openProject(root, host) {
  filesystem = host.filesystem;

  return open(root, host);
}

export async function syncProject(project, { parts: named = parts, except = [] } = {}) {
  const written = named.filter((part) => !except.includes(part));

  await sync(project, { parts: written.filter((part) => part !== "later") });

  if (written.includes("later")) {
    await filesystem.write(".claude/later.md", written.join());
  }
}
`,
  );

  const config = await loadConfig(project.root, {
    reporter: createTestReporter(),
  });

  expect(await runSync(config, { names: ["agents"] })).toEqual([]);

  await expect(
    config.context.filesystem.read(".claude/later.md"),
  ).resolves.toBe("generated-rules,instructions,later");
});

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
  { timeout: measuredTimeout({ secondsAlone: 2.3 }) },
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

    await checkAgentFiles(config);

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

    const tree = trim(runGit(project.root, "write-tree"));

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

    const context = await createInitContext(project.root);

    const setup = createAgentSetupStep();

    await setup.isMissing(context);

    await setup.plan(context);

    expect(
      filter([...calls], (call) => {
        return !startsWith(call, "hosting/v1");
      }),
    ).toEqual([]);

    expect([...calls]).toEqual(
      expect.arrayContaining(
        map(
          [
            "checkProject",
            "fillReference",
            "findRelatedRecords",
            "getContributionSlots",
            "installSetup",
            "listAgents",
            "listFiles",
            "listMissingSetup",
            "listReferenceFiles",
            "loadLintPlugin",
            "openProject",
            "reportProject",
            "syncProject",
          ],
          (name) => `hosting/v1:${name}`,
        ),
      ),
    );
  },
);

test("a half-done swap fails, naming what is left", async () => {
  const uninstalled = createProject();

  await expect(
    loadHostedProject(await loadConfig(uninstalled.root)),
  ).rejects.toThrow("is not installed: run `pnpm install`");

  const stated = createProject({
    ".config/engrenage.mjs": 'export default { agents: { preferred: ["claude"], compass: "Old." } };\n',
  });

  linkMetalbrain(stated);

  await expect(
    loadConfig(stated.root).then((config) => config.resolve("agents")),
  ).rejects.toThrow(/Unknown key "compass".*\.config\/metalbrain\.ts/u);

  const unconfigured = createProject();

  rmSync(unconfigured.resolve(".config/metalbrain.mjs"));

  linkMetalbrain(unconfigured);

  await expect(
    loadHostedProject(await loadConfig(unconfigured.root)),
  ).rejects.toThrow(
    "holds no .config/metalbrain.ts: create it, default-exporting `defineMetalbrainConfig.at(import.meta.url)()`",
  );
});

const cursorPackage = {
  "node_modules/@auaust/metalbrain/package.json": '{"name":"@auaust/metalbrain","type":"module","exports":{"./hosting/v1":"./host.js"}}',
  "node_modules/@auaust/metalbrain/host.js": `export const listAgents = () => [{ name: "cursor", shellVariable: "CURSOR_AGENT" }];
export const getContributionSlots = async () => ({ "agents.instructions": { version: "2.0" } });`,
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
    "agents.preferred lists cursr, which neither engrenage nor @auaust/metalbrain recognises; recognised agents: claude, cursor",
  );
});

test(
  "sync and the gate fail on a package declared but not installed",
  { timeout: measuredTimeout({ secondsAlone: 3 }) },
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
