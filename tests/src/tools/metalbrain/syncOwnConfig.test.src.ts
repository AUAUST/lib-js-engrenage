import { expect, test } from "vitest";

import { createHostedProject } from "#tests/helpers/createHostedProject.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
import { linkPackage } from "#tests/helpers/linkPackage.ts";
import { measuredTimeout } from "#tests/helpers/measuredTimeout.ts";
import { runExecutable } from "#tests/helpers/runExecutable.ts";

const rule = ".claude/rules/debt.md";
const generated = ".claude/rules/hosted.md";
const settings = ".claude/settings.json";
const reference = "<!-- @reference @auaust/metalbrain/rules/debt.md -->";

test("engrenage sync writes what metalbrain's own config states where the project has one", () => {
  const project = hostMetalbrain(
    createHostedProject({
      ".config/metalbrain.mjs": `export default {
  preferred: ["claude"],
  compass: "Test.",
  extensions: ["@fixtures/hosted"],
  claudePermissions: { deny: ["Bash(denied *)"] },
};
`,
      "node_modules/@fixtures/hosted/package.json": JSON.stringify({
        name: "@fixtures/hosted",
        version: "1.0.0",
        type: "module",
        exports: { "./agents/rules": "./rules.js" },
      }),
      "node_modules/@fixtures/hosted/rules.js": `export default {
  version: "1.0",
  entries: [
    { name: "hosted", load: async () => [{ name: "hosted", text: "An example." }] },
  ],
};
`,
      "package.json": '{"type":"module"}',
      "engrenage.config.ts": "export default {};",
      "AGENTS.md": "# Agents\n",
      [rule]: `${reference}\n<!-- @end -->\n`,
      "src/index.ts": "",
    }),
  );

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
});

test(
  "leaves the directives and line markers engrenage's extensions own to engrenage",
  { timeout: measuredTimeout({ secondsAlone: 5.3 }) },
  () => {
    const block = "<!-- @acme -->\n\nkept\n\n<!-- @end -->\n\n<!-- @todo later -->\n";

    const project = createHostedProject({
      "package.json": '{"type":"module","devDependencies":{"@auaust/metalbrain":"*"}}',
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
      "@auaust/metalbrain",
      project.resolve("node_modules/@auaust/metalbrain"),
    );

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
