import { describe, expect, test } from "vitest";

import { installSetup } from "@auaust/metalbrain/hosting/v1";

import { createHostedProject } from "#tests/helpers/createHostedProject.ts";
import { openOwnProject } from "#tests/helpers/openOwnProject.ts";

async function installRules(options: string) {
  const { root } = createHostedProject(
    {
      "package.json": JSON.stringify({
        type: "module",
        repository: "github:acme/tools",
      }),
      "engrenage.config.ts": "export default {};",
      "AGENTS.md": "# Agents\n",
    },
    options,
  );

  const { project, filesystem } = await openOwnProject(root, ["claude"]);

  await installSetup(project, { part: "rules", choices: ["git", "debt"] });

  return (name: string) => filesystem.read(`.claude/rules/${name}.md`);
}

describe("rules taken from the project's configs", () => {
  test("the git rule names the configured owners, or the repository's", async () => {
    const own = await installRules("{}");

    const configured = await installRules(
      '{ github: { owners: ["acme", "globex"] } }',
    );

    expect(await own("git")).toContain("in repositories acme owns");

    expect(await configured("git")).toContain(
      "in repositories acme or globex owns",
    );
  });

  test("a rule on code loads on the configured files, or the languages'", async () => {
    const languages = await installRules("{}");

    const configured = await installRules('{ codeFiles: ["lib/**"] }');

    expect(await languages("debt")).toMatch(/^paths:[^#]*\*\*\/\*\.ts/mu);
    expect(await configured("debt")).toContain("paths:\n  - lib/**\n---");
  });
});
