import { describe, expect, test } from "vitest";

import { assemble } from "@auaust/toolkit/array";

import { loadConfig } from "#project/config/operations/loadConfig.ts";
import { fillEnvironmentMap } from "#project/structure/operations/fillEnvironmentMap.ts";
import { fillProjectMap } from "#project/structure/operations/fillProjectMap.ts";
import { generateProjectMapRules } from "#project/structure/operations/generateProjectMapRules.ts";
import { reportStructure } from "#project/structure/operations/reportStructure.ts";
import { runStructureCheck } from "#project/structure/operations/runStructureCheck.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

const enabled = 'reference: { structure: { purpose: "Outside platforms." } }';

async function loadProject(
  reference: string | undefined,
  files: Record<string, string>,
) {
  const options = assemble(
    ['tooling: { structure: { purpose: "The config." } }'],
    reference !== undefined && [reference],
  );

  const project = createTemporaryProject({
    "package.json": '{ "name": "project", "type": "module" }',
    "engrenage.config.ts": `export default { ${options.join(", ")} };\n`,
    ...files,
  });

  return loadConfig(project.root);
}

describe("reference environment", () => {
  test("walks Markdown-only domains with their purposes in its map", async () => {
    const config = await loadProject(enabled, {
      "reference/shopify/.domain.json": '{ "purpose": "The Shopify platform." }',
      "reference/shopify/themes.md": "# Themes\n",
      "reference/shopify/liquid.md": "# Liquid\n",
    });

    expect(await runStructureCheck(config)).toEqual({ ok: true, output: "" });

    const map = await fillEnvironmentMap(config, "reference");

    expect(map).toContain("reference/  [domains]");
    expect(map).toMatch(/shopify\/?\s+The Shopify platform\./u);

    expect(await fillProjectMap(config, ".claude/rules")).toContain(
      "| `reference` | Outside platforms. |",
    );

    const rules = await generateProjectMapRules(config, ".claude/rules");

    expect(rules).toContainEqual({
      name: "project-map/reference",
      paths: ["reference/**"],
      directives: ["environment-map reference"],
    });

    expect(rules.find(({ name }) => name === "project-map")?.paths).toContain(
      "reference/**",
    );
  });

  test("warns about a domain without purpose and passes", async () => {
    const config = await loadProject(enabled, {
      "reference/shopify/themes.md": "# Themes\n",
    });

    expect(await runStructureCheck(config)).toEqual({
      ok: true,
      output: "",
      warnings: "reference/shopify has no purpose: set one on its `domains` entry.",
    });
  });

  test("stays off unless configured, its directory existing", async () => {
    const config = await loadProject(undefined, {
      "reference/shopify/themes.md": "# Themes\n",
    });

    const { facts, diagnostics } = await reportStructure(config);

    expect(facts.structure.reference).toBeUndefined();
    expect(diagnostics).toEqual([]);

    expect(await fillProjectMap(config, ".claude/rules")).not.toContain(
      "reference",
    );

    const rules = await generateProjectMapRules(config, ".claude/rules");

    expect(rules.flatMap(({ paths = [] }) => paths)).not.toContain(
      "reference/**",
    );
  });
});
