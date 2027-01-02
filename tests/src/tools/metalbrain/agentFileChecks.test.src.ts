import { mkdirSync, symlinkSync } from "node:fs";

import { expect, test } from "vitest";

import { from, join } from "@auaust/toolkit/array";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { runSync } from "#project/sync";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";

const rule = ".claude/rules/x.md";

const words = join(
  from({ length: 26 }, () => "word"),
  " ",
);

function renderPayload(fields: string) {
  return `export default { instructions: { version: "2.0", entries: [{ ${fields}, name: "guide", category: "fixture", title: "Guide", description: "Guides.", body: { text: "skills/guide" } }] } };`;
}

test.each([
  ["citations", rule, "# X\n\nBy §Gone.\n", `${rule}:3: "`],
  [
    "fragment-files",
    rule,
    "<!-- @reference ../../notes.md -->\n<!-- @end -->\n",
    ".ai/notes/plan.md",
  ],
  [
    "readings",
    "shared/agents.js",
    renderPayload('kind: "rule", readers: { "skills/gone": "always" }'),
    "skills/gone: a reader",
  ],
  [
    "records",
    ".ai/backlog/tools.yml",
    "purpose: Tools.\nentries:\n  - id: BL-3fa9\n    created: 2026-11-20T00:00:00Z\n    title: A claim\n",
    "expected an ID as <prefix>-xxxxxx",
  ],
  ["table-cells", rule, `| A |\n| - |\n| ${words} |\n`, "holds 26 words"],
  [
    "word-caps",
    ".config/metalbrain/word-caps.json",
    '{"main":1}',
    "main: 2 words, 1 over its word cap of 1",
  ],
])(
  "the agent files' check fails on what metalbrain's check of %s finds",
  async (check, file, content, message) => {
    const project = hostMetalbrain(
      createTemporaryProject({
        "package.json": '{"name":"project","type":"module"}',
        "engrenage.config.ts": `export default {
        agents: { preferred: ["claude"] },
        extensions: ["@fixtures/shared"],
      };`,
        "src/index.ts": "",
        "AGENTS.md": "one two\n",
        "notes.md": "Read `.ai/notes/plan.md` first.\n",
        "shared/package.json": JSON.stringify({
          name: "@fixtures/shared",
          type: "module",
          exports: {
            "./agents": "./agents.js",
            "./metalbrain/skills/*.md": "./metalbrain/skills/*.md",
          },
        }),
        "shared/agents.js": renderPayload('kind: "skill"'),
        "shared/metalbrain/skills/guide.md": "Guide.\n",
        [file]: content,
      }),
    );

    mkdirSync(project.resolve("node_modules/@fixtures"));

    symlinkSync(
      project.resolve("shared"),
      project.resolve("node_modules/@fixtures/shared"),
    );

    const config = await loadConfig(project.root, {
      reporter: createTestReporter(),
    });

    const [failure] = await runSync(config, { names: ["agent-files"] });

    expect(String(failure?.error)).toContain(`${check}: `);
    expect(String(failure?.error)).toContain(message);
  },
);
