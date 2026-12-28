import { expect, test } from "vitest";

import {
  installSetup,
  listGeneratedRules,
  listMissingSetup,
} from "@auaust/metalbrain/hosting/v1";
import { filter, find, map } from "@auaust/toolkit/array";

import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { linkSourcePackage } from "#tests/helpers/linkSourcePackage.ts";
import { openOwnProject } from "#tests/helpers/openOwnProject.ts";
import { agentContributions } from "#tools/metalbrain/agents/constants";

test("an installed engrenage, metalbrain running from elsewhere, contributes its instructions and rules", async () => {
  const installed = createTemporaryProject({
    ".config/metalbrain.mjs": 'export default { preferred: ["claude"], extensions: ["@auaust/engrenage"] };',
  });

  linkSourcePackage(installed.resolve("node_modules/@auaust/engrenage"));

  const { project } = await openOwnProject(installed.root);

  await installSetup(project, { part: "agents-file" });

  const rules = find(
    await listMissingSetup(project),
    ({ part }) => part === "rules",
  );

  const contributed = filter(
    agentContributions.instructions.entries,
    ({ kind }) => kind === "rule",
  );

  expect(map(rules?.choices ?? [], ({ name }) => name)).toEqual(
    expect.arrayContaining(map(contributed, ({ name }) => name)),
  );

  expect(await listGeneratedRules(project)).toContain(
    ".claude/rules/project-map.md",
  );
});

test("engrenage's `./agents` export holds its instructions as plain data", () => {
  expect(structuredClone(agentContributions)).toEqual(agentContributions);
});
