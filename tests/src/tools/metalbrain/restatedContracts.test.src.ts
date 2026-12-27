import { expect, test } from "vitest";

import {
  claudeFile as packagedClaudeFile,
  claudeSettingsFile as packagedClaudeSettingsFile,
} from "@auaust/metalbrain/claude/constants";
import {
  agentsFile as packagedAgentsFile,
  instructionEntry as packagedEntry,
  agentsPackageSource as packagedSource,
} from "@auaust/metalbrain/instructions/constants";

import {
  claudeFile,
  claudeSettingsFile,
} from "#tools/metalbrain/claude/constants";
import {
  agentsFile,
  agentsPackageSource,
  instructionEntry,
} from "#tools/metalbrain/constants";

test("packages state agent instructions to engrenage as they do to metalbrain", () => {
  expect(agentsPackageSource).toEqual(packagedSource);

  const shape = JSON.stringify(instructionEntry);

  expect(shape).toContain(JSON.stringify(packagedEntry));
  expect(shape).toContain('"invocation"');
});

test("engrenage and metalbrain name the same agent files", () => {
  expect([agentsFile, claudeFile, claudeSettingsFile]).toEqual([
    packagedAgentsFile,
    packagedClaudeFile,
    packagedClaudeSettingsFile,
  ]);
});
