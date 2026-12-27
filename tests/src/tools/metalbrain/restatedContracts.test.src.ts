import { expect, test } from "vitest";

import {
  claudeFile as packagedClaudeFile,
  claudeSettingsFile as packagedClaudeSettingsFile,
} from "@auaust/metalbrain/claude/constants";
import {
  instructionSlot,
  agentsFile as packagedAgentsFile,
} from "@auaust/metalbrain/instructions/constants";

import { loadConfig } from "#project/config";
import {
  claudeFile,
  claudeSettingsFile,
} from "#tools/metalbrain/claude/constants";
import { agentsFile } from "#tools/metalbrain/constants";

test("engrenage offers the instruction slot metalbrain declares", async () => {
  const { registry } = (await loadConfig(import.meta.dirname)).context;

  expect(registry.get("slots", "agents.instructions")).toBe(instructionSlot);
});

test("engrenage and metalbrain name the same agent files", () => {
  expect([agentsFile, claudeFile, claudeSettingsFile]).toEqual([
    packagedAgentsFile,
    packagedClaudeFile,
    packagedClaudeSettingsFile,
  ]);
});
