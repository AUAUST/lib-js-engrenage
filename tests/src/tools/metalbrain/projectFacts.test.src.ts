import { describe, expect, test } from "vitest";

import {
  loadFragmentRenderer,
  loadInstructionRegistry,
} from "#metalbrain/commands";
import { getRuleTemplates } from "#metalbrain/instructions";
import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { createProjectSource } from "#tools/metalbrain/adapters/createProjectSource.ts";

async function renderRules(config: string) {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({
      type: "module",
      repository: "github:acme/tools",
    }),
    "engrenage.config.ts": `export default ${config};\n`,
  });

  const loaded = await loadConfig(project.root);

  const templates = await getRuleTemplates({
    renderer: await loadFragmentRenderer(createProjectSource(loaded)),
    instructions: await loadInstructionRegistry(createProjectSource(loaded)),
  });

  return new Map(templates.map((template) => [template.name, template]));
}

describe("rules taken from the project's config", () => {
  test("the git rule names the configured owners, or the repository's", async () => {
    const own = await renderRules("{}");

    const configured = await renderRules(
      '{ github: { owners: ["acme", "globex"] } }',
    );

    expect(own.get("git")?.body).toContain("in repositories acme owns");

    expect(configured.get("git")?.body).toContain(
      "in repositories acme or globex owns",
    );
  });

  test("a rule on code loads on the configured files, or the languages'", async () => {
    const languages = await renderRules("{}");

    const configured = await renderRules(
      '{ agents: { codeFiles: ["lib/**"] } }',
    );

    expect(languages.get("debt")?.paths).toContain("**/*.ts");
    expect(configured.get("debt")?.paths).toEqual(["lib/**"]);
  });
});
