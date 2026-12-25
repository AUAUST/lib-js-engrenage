import { expect, test } from "vitest";

import { binaryTimeout } from "#tests/helpers/binaryTimeout.ts";
import { createHostedProject } from "#tests/helpers/createHostedProject.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { linkPackage } from "#tests/helpers/linkPackage.ts";
import { runExecutable } from "#tests/helpers/runExecutable.ts";
import { runGit } from "#tests/helpers/runGit.ts";

const rule = ".claude/rules/debt.md";
const generated = ".claude/rules/hosted.md";
const settings = ".claude/settings.json";
const reference = "<!-- @reference @auaust/engrenage/metalbrain/rules/debt.md -->";

test(
  "engrenage sync writes what metalbrain's own config states where the project has one",
  { timeout: binaryTimeout },
  () => {
    const project = createHostedProject({
      ".config/metalbrain.mjs": `export default {
  preferred: ["claude"],
  compass: "Test.",
  host: {
    listDeniedPermissions: () => ["Bash(denied *)"],
    listRuleGenerators: () => [
      {
        name: "hosted",
        generate: async () => [{ name: "hosted", text: "An example." }],
      },
    ],
  },
};
`,
      "package.json": '{"type":"module"}',
      "engrenage.config.ts": "export default {};",
      "AGENTS.md": "# Agents\n",
      [rule]: `${reference}\n<!-- @end -->\n`,
      "src/index.ts": "",
    });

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
      const {
        status,
        output,
      } = runExecutable(project.root, ["metalbrain", ...args]);

      expect(status, output).toBe(0);
      expect(project.read("AGENTS.md")).toBe(block);
    }

    const filled = runExecutable(project.root, ["engrenage", "sync", "blocks"]);

    expect(filled.status, filled.output).toBe(0);

    expect(project.read("AGENTS.md")).toBe(block.replace("kept", "filled"));

    project.write("AGENTS.md", `${block}\n<!-- @acne -->\n<!-- @end -->\n`);

    const misspelt = runExecutable(project.root, ["metalbrain", "sync"]);

    expect(misspelt.status).not.toBe(0);
    expect(misspelt.output).toContain("AGENTS.md: line 9: Unknown directive");
  },
);
