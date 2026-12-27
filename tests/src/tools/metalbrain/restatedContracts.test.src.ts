import { expect, test } from "vitest";

import {
  claudeFile as packagedClaudeFile,
  claudeSettingsFile as packagedClaudeSettingsFile,
} from "@auaust/metalbrain/claude/constants";
import {
  instructionSlot,
  agentsFile as packagedAgentsFile,
} from "@auaust/metalbrain/instructions/constants";
import metalbrain from "@auaust/metalbrain/package.json" with { type: "json" };

import { loadConfig } from "#project/config";
import {
  claudeFile,
  claudeSettingsFile,
} from "#tools/metalbrain/claude/constants";
import { agentsFile } from "#tools/metalbrain/constants";

test("engrenage offers the instruction slot metalbrain declares, as owned by it", async () => {
  const { registry } = (await loadConfig(import.meta.dirname)).context;

  expect(registry.get("slots", "agents.instructions")).toEqual({
    ...instructionSlot,
    package: { name: metalbrain.name, version: metalbrain.version },
  });
});

test("engrenage and metalbrain name the same agent files", () => {
  expect([agentsFile, claudeFile, claudeSettingsFile]).toEqual([
    packagedAgentsFile,
    packagedClaudeFile,
    packagedClaudeSettingsFile,
  ]);
});
