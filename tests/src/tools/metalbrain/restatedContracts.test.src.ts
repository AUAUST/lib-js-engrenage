import { expect, test } from "vitest";

import {
  getContributionSlots,
  installSetup,
  listAgents,
  listMissingSetup,
} from "@auaust/metalbrain/hosting/v1";
import { includes, map } from "@auaust/toolkit/array";

import { loadConfig } from "#project/config";
import { createHostedProject } from "#tests/helpers/createHostedProject.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
import { openOwnProject } from "#tests/helpers/openOwnProject.ts";
import {
  claudeSettingsFile,
  settingsPart,
} from "#tools/metalbrain/claude/constants";
import {
  agentsFile,
  recognisedAgents,
  unreadInstructionSlot,
  unreadLogSlot,
  unreadSiteSlot,
} from "#tools/metalbrain/constants";

test("engrenage offers the slots metalbrain declares, as owned by it", async () => {
  const { registry } = (await loadConfig(import.meta.dirname)).context;

  const slots = await getContributionSlots();

  for (const name of [
    "agents.instructions",
    "agents.sites",
    "agents.logs",
  ] as const) {
    expect(registry.get("slots", name)).toEqual(slots[name]);

    expect(slots[name]).toMatchObject({
      package: { name: "@auaust/metalbrain" },
    });
  }
});

test("engrenage states its instructions, sites and logs in the version metalbrain reads", async () => {
  const slots = await getContributionSlots();

  expect(slots["agents.instructions"]).toMatchObject({
    version: unreadInstructionSlot.version,
    nameScope: unreadInstructionSlot.nameScope,
  });

  expect(slots["agents.sites"]).toMatchObject(unreadSiteSlot);

  expect(slots["agents.logs"]).toMatchObject(unreadLogSlot);
});

test("metalbrain has a runtime for each agent engrenage recognises itself", async () => {
  expect(await listAgents()).toEqual(
    expect.arrayContaining([...recognisedAgents]),
  );
});

test("engrenage and metalbrain name the same agent files and settings part", async () => {
  const { root } = hostMetalbrain(createHostedProject({}));

  const { project, filesystem } = await openOwnProject(root, ["claude"]);

  await installSetup(project, { part: "agents-file" });

  expect(await filesystem.exists(agentsFile)).toBe(true);

  const missing = await listMissingSetup(project);

  expect(
    includes(
      map(missing, ({ part }) => part),
      settingsPart,
    ),
  ).toBe(true);

  await installSetup(project, { part: settingsPart });

  expect(await filesystem.exists(claudeSettingsFile)).toBe(true);
});
