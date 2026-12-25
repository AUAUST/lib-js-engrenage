import { existsSync } from "node:fs";

import { expect, test } from "vitest";

import { binaryTimeout } from "#tests/helpers/binaryTimeout.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { linkPackage } from "#tests/helpers/linkPackage.ts";
import { runExecutable } from "#tests/helpers/runExecutable.ts";
import { runGit } from "#tests/helpers/runGit.ts";

const rule = ".claude/rules/debt.md";
const generated = ".claude/rules/hosted.md";
const settings = ".claude/settings.json";
const reference = "<!-- @reference @auaust/engrenage/metalbrain/rules/debt.md -->";

function createProject(preferred: string, files: Record<string, string> = {}) {
  const project = createTemporaryProject({
    ".git/HEAD": "",
    "AGENTS.md": "# Agents\n",
    [rule]: `${reference}\n<!-- @end -->\n`,
    ".config/metalbrain.mjs": `export default {
  preferred: ${preferred},
  compass: "Test.",
  host: {
    listDeniedPermissions: () => ["Bash(denied *)"],
    listRuleGenerators: () => [
      {
        name: "hosted",
        generate: async () => [
          { name: "hosted", text: "Consider this (one, two, three) example." },
        ],
      },
    ],
  },
};
`,
    ...files,
  });

  linkPackage(
    "@auaust/engrenage",
    project.resolve("node_modules/@auaust/engrenage"),
  );

  return project;
}

function run(cwd: string, ...args: readonly string[]) {
  return runExecutable(cwd, ["metalbrain", ...args]);
}

test(
  "sync writes the agent files a project without engrenage calls for, once",
  { timeout: binaryTimeout },
  () => {
    const project = createProject('["claude"]');

    const check = run(project.root, "sync", "--check");

    expect(check.status, check.output).toBe(1);
    expect(check.output).toContain(`outdated: ${rule}`);
    expect(check.output).toContain(`outdated: ${generated}`);
    expect(existsSync(project.resolve(generated))).toBe(false);

    const written = run(project.root, "sync");

    expect(written.status, written.output).toBe(0);
    expect(written.output).toContain(`created: ${generated}`);
    expect(project.read(rule)).toContain(`${reference}\n\n# Debt markers`);
    expect(existsSync(project.resolve(settings))).toBe(false);

    expect(run(project.root, "sync", "--check").status).toBe(0);
    expect(run(project.root, "sync").output).not.toMatch(/created|synced/u);

    const created = run(project.root, "sync", "--settings");

    expect(created.status, created.output).toBe(0);

    expect(JSON.parse(project.read(settings))).toMatchObject({
      permissions: {
        deny: ["Bash(denied *)"],
      },
    });
  },
);

test(
  "sync runs every check on the staged files and fails on any violation, writing nothing with --check",
  { timeout: binaryTimeout },
  () => {
    const project = createProject('["claude"]', {
      "AGENTS.md": `# Agents\n\nSee \`.claude/rules/nowhere.md\`.\n\n| A |\n| - |\n| ${"word ".repeat(26)}|\n`,
    });

    for (const args of [["--check"], []]) {
      const { status, output } = run(project.root, "sync", ...args);

      expect(status, output).toBe(1);
      expect(output).toContain("failed: table-cells");
      expect(output).toContain("failed: citations");
      expect(existsSync(project.resolve(generated))).toBe(args.length === 0);
    }
  },
);

test(
  "sync writes nothing without a preferred agent",
  { timeout: binaryTimeout },
  () => {
    const project = createProject("[]");

    const { status, output } = run(project.root, "sync", "--settings");

    expect(status, output).toBe(0);
    expect(output).not.toMatch(/created|synced/u);
    expect(existsSync(project.resolve(settings))).toBe(false);
  },
);

test(
  "engrenage sync writes what metalbrain's own config states where the project has one",
  { timeout: binaryTimeout },
  () => {
    const project = createProject('["claude"]', {
      ".git/HEAD": "ref: refs/heads/main\n",
      "package.json": '{"type":"module"}',
      "engrenage.config.ts": "export default {};",
      "src/index.ts": "",
    });

    runGit(project.root, "init", "--quiet");

    const { status, output } = runExecutable(project.root, [
      "engrenage",
      "sync",
      "agents",
      "claude",
      "--claude-settings",
    ]);

    expect(status, output).toBe(0);
    expect(project.read(generated)).toContain("example.");
    expect(project.read(rule)).toContain(`${reference}\n\n# Debt markers`);
    expect(project.read(settings)).toContain("Bash(denied *)");
  },
);

test(
  "agents hints renders the agent files of a project without engrenage first",
  { timeout: binaryTimeout },
  () => {
    const project = createProject('["claude"]');

    const { status, output } = run(project.root, "agents", "hints", "--all");

    expect(status, output).toBe(0);
    expect(output).toMatch(/\.claude\/rules\/hosted\.md:\d+/u);
    expect(existsSync(project.resolve(generated))).toBe(true);
    expect(existsSync(project.resolve(settings))).toBe(false);
  },
);

test(
  "leaves the directives and line markers engrenage's extensions own to engrenage",
  { timeout: binaryTimeout },
  () => {
    const block = "<!-- @acme -->\n\nkept\n\n<!-- @end -->\n\n<!-- @todo later -->\n";

    const project = createTemporaryProject({
      "package.json": '{"type":"module"}',
      "engrenage.config.ts": `export default {
  agents: { preferred: ["claude"] },
  extensions: [
    {
      name: "acme",
      owns: {
        directives: {
          acme: { files: () => ["AGENTS.md"], load: () => () => "filled" },
        },
        markers: { todo: true },
      },
    },
  ],
};
`,
      "AGENTS.md": block,
      "src/index.ts": "",
    });

    linkPackage(
      "@auaust/engrenage",
      project.resolve("node_modules/@auaust/engrenage"),
    );

    runGit(project.root, "init", "--quiet");

    for (const args of [["agents", "hints", "--all"], ["sync"]]) {
      const { status, output } = run(project.root, ...args);

      expect(status, output).toBe(0);
      expect(project.read("AGENTS.md")).toBe(block);
    }

    const filled = runExecutable(project.root, ["engrenage", "sync", "blocks"]);

    expect(filled.status, filled.output).toBe(0);

    expect(project.read("AGENTS.md")).toBe(block.replace("kept", "filled"));

    project.write("AGENTS.md", `${block}\n<!-- @acne -->\n<!-- @end -->\n`);

    const misspelt = run(project.root, "sync");

    expect(misspelt.status).not.toBe(0);
    expect(misspelt.output).toContain("AGENTS.md: line 9: Unknown directive");
  },
);
