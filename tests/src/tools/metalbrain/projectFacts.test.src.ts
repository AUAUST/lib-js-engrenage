import { describe, expect, test } from "vitest";

import { loadInstructionInputs } from "@auaust/metalbrain/commands";
import { getMissingRuleTemplates } from "@auaust/metalbrain/instructions";
import { map } from "@auaust/toolkit/array";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
import { loadProjectSource } from "#tools/metalbrain/adapters/loadProjectSource.ts";

async function renderRules(options: string) {
  const project = hostMetalbrain(
    createTemporaryProject({
      "package.json": JSON.stringify({
        type: "module",
        repository: "github:acme/tools",
      }),
      "engrenage.config.ts": "export default {};",
    }),
    options,
  );

  const loaded = await loadConfig(project.root);

  const {
    filesystem,
    renderer,
    instructions,
  } = await loadInstructionInputs(await loadProjectSource(loaded));

  const templates = await getMissingRuleTemplates({
    filesystem,
    renderer,
    instructions,
  });

  return new Map(
    map(templates, (template) => {
      return [template.name, template] as const;
    }),
  );
}

describe("rules taken from the project's configs", () => {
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

    const configured = await renderRules('{ codeFiles: ["lib/**"] }');

    expect(languages.get("debt")?.paths).toContain("**/*.ts");
    expect(configured.get("debt")?.paths).toEqual(["lib/**"]);
  });
});
