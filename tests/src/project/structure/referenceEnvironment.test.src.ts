import { describe, expect, test } from "vitest";

import { assemble, find, join } from "@auaust/toolkit/array";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { describeProjectDirectories } from "#project/structure/operations/describeProjectDirectories.ts";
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
    "engrenage.config.ts": `export default { ${join(options, ", ")} };\n`,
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

    const descriptions = await describeProjectDirectories(
      config,
      ".claude/rules",
    );

    const map = find(descriptions, ({ name }) => {
      return name === "project-map/reference";
    });

    expect(map?.paths).toEqual(["reference/**"]);
    expect(map?.text).toContain("reference/  [domains]");
    expect(map?.text).toMatch(/shopify\/?\s+The Shopify platform\./u);

    const overview = find(descriptions, ({ name }) => name === "project-map");

    expect(overview?.paths).toContain("reference/**");
    expect(overview?.text).toContain("| `reference` | Outside platforms. |");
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

    const descriptions = await describeProjectDirectories(
      config,
      ".claude/rules",
    );

    expect(JSON.stringify(descriptions)).not.toContain("reference");
  });
});
