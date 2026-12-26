import { pathToFileURL } from "node:url";

import { expect, test } from "vitest";

import { loadInstructionRegistry } from "@auaust/metalbrain/commands";

import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { linkSourcePackage } from "#tests/helpers/linkSourcePackage.ts";
import { loadOwnSource } from "#tests/helpers/loadOwnSource.ts";
import { agentContributions } from "#tools/metalbrain/agents/constants";

test("an installed engrenage, metalbrain running from elsewhere, contributes its own instructions alone", async () => {
  const project = createTemporaryProject({
    ".config/metalbrain.mjs": 'export default { extensions: ["@auaust/engrenage"] };',
  });

  const installed = project.resolve("node_modules/@auaust/engrenage");

  linkSourcePackage(installed);

  const registry = await loadInstructionRegistry(
    await loadOwnSource(project.root),
  );

  const { href } = pathToFileURL(`${installed}/`);

  const contributed = registry.filter(({ origin }) => origin.href === href);

  expect(contributed.map(({ entry }) => entry.name)).toEqual(
    agentContributions.instructions.map((entry) => entry.name),
  );
});

test("engrenage's `./agents` export holds its instructions as plain data", () => {
  expect(structuredClone(agentContributions)).toEqual(agentContributions);
});
