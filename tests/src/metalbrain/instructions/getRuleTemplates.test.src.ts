import { describe, expect, test } from "vitest";

import {
  loadFragmentRenderer,
  loadInstructionRegistry,
} from "#metalbrain/commands";
import { getRuleTemplates } from "#metalbrain/instructions/operations/getRuleTemplates.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { loadOwnSource } from "#tests/helpers/loadOwnSource.ts";

async function renderFixtureRule(options: string, directive: string) {
  const project = createTemporaryProject({
    ".config/metalbrain.mjs": [
      "export default {",
      `  ${options}`,
      '  extensions: ["@fixtures/filled-rules"],',
      '  host: { listFillers: () => ({ table: (...args) => `| ${args.join(" | ")} |` }) },',
      "};",
    ].join("\n"),
    "node_modules/@fixtures/filled-rules/package.json": JSON.stringify({
      name: "@fixtures/filled-rules",
      type: "module",
      exports: {
        "./agents": "./agents.js",
        "./metalbrain/rules/*.md": "./metalbrain/rules/*.md",
      },
    }),
    "node_modules/@fixtures/filled-rules/agents.js": 'export default { instructions: [{ kind: "rule", name: "filled-rule", category: "fixture", paths: ["fixture/**"] }] };',
    "node_modules/@fixtures/filled-rules/metalbrain/rules/filled-rule.md": [
      "---",
      "title: Filled rule",
      "description: A rule holding a filler directive.",
      "---",
      "",
      "# Filled rule",
      "",
      `<!-- ${directive} -->`,
      "<!-- @end -->",
      "",
    ].join("\n"),
  });

  const source = await loadOwnSource(project.root);

  const templates = await getRuleTemplates({
    renderer: await loadFragmentRenderer(source),
    instructions: await loadInstructionRegistry(source),
  });

  return templates.find(({ name }) => name === "filled-rule")?.content;
}

describe("getRuleTemplates", () => {
  test("writes the paths a package registers its rule with to the rule file's frontmatter", async () => {
    const content = await renderFixtureRule("", "@table a b");

    expect(content).toMatch(/^---\npaths:\n {2}- fixture\/\*\*\n---\n/u);
  });

  test("renders filler directives into the rule file it creates", async () => {
    const content = await renderFixtureRule("", "@table a b");

    expect(content).toContain("# Filled rule\n\n| a | b |\n");
    expect(content).not.toContain("@table");
  });

  test("states the configured word caps in the rule a sync renders", async () => {
    const content = await renderFixtureRule(
      "wordCaps: { compass: 80 },",
      "@word-caps compass context doneWhen",
    );

    expect(content).toContain(
      [
        "| Text | Word cap |",
        "| --- | --- |",
        "| Plan **Compass** | 80 |",
        "| Issue **Context** | 120 |",
        "| Issue **Done when** | 110 |",
      ].join("\n"),
    );
  });
});
